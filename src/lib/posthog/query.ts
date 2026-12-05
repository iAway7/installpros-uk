/**
 * Server-side PostHog query client (HogQL over the /api/projects/:id/query
 * endpoint). Powers the in-dashboard Funnel page so the team doesn't have to
 * leave the dashboard for funnel/drop-off analysis.
 *
 * Env (server-only):
 *   POSTHOG_PERSONAL_API_KEY — personal API key with query:read scope
 *                              (PostHog → Settings → Personal API keys)
 *   POSTHOG_PROJECT_ID       — numeric project id (Settings → Project)
 *   NEXT_PUBLIC_POSTHOG_HOST — already set for tracking (eu.i.posthog.com)
 */

export interface HogQLResult {
  ok: boolean;
  configured: boolean;
  error?: string;
  results: unknown[][];
}

export function posthogConfigured(): boolean {
  return Boolean(process.env.POSTHOG_PERSONAL_API_KEY && process.env.POSTHOG_PROJECT_ID);
}

/** The API host differs from the ingest host: eu.i.posthog.com → eu.posthog.com */
function apiHost(): string {
  const h = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";
  return h.replace("://eu.i.", "://eu.").replace("://us.i.", "://us.");
}

export async function hogql(query: string): Promise<HogQLResult> {
  if (!posthogConfigured()) return { ok: false, configured: false, results: [] };
  try {
    const res = await fetch(`${apiHost()}/api/projects/${process.env.POSTHOG_PROJECT_ID}/query/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
      },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    if (!res.ok) {
      const text = await res.text();
      return { ok: false, configured: true, error: `${res.status}: ${text.slice(0, 200)}`, results: [] };
    }
    const json = (await res.json()) as { results?: unknown[][] };
    return { ok: true, configured: true, results: json.results ?? [] };
  } catch (e) {
    return { ok: false, configured: true, error: e instanceof Error ? e.message : "query_failed", results: [] };
  }
}

// ── Funnel definitions ────────────────────────────────────────────────────

/** Paths that are not "the landing page": the internal dashboard, auth, and
 *  the pages a visitor only reaches after submitting. Counting those would
 *  inflate the denominator with our own team and with already-converted leads. */
const NON_LANDING_PREFIXES = ["/dashboard", "/auth", "/thank-you", "/upload-property-images", "/design"] as const;

function landingWhere(): string {
  const excl = NON_LANDING_PREFIXES.map((p) => `NOT startsWith(properties.page_path, '${p}')`).join(" AND ");
  return `event = 'page_view' AND ${excl}`;
}

/** A form start, the same for the Funnel and Targets. quote_started is the
 *  first keystroke; some forms never send it (see fetchTargetCounts), and a
 *  postcode check means the visitor typed in the first field. */
const FORM_START = `event IN ('quote_started', 'coverage_checked')`;

/** Ordered funnel steps: a HogQL condition + label.
 *
 *  Until 18 November 2026 "Checked coverage" sat before "Started form" (the
 *  start fires first, on the first keystroke, so "% of prev" read over 100%),
 *  "Started form" counted quote_started alone (so the Starlink footer form,
 *  which never sends it, was missing and the page disagreed with Targets), and
 *  a last step counted WhatsApp clicks from anywhere, before any lead.
 *  Targets reports the WhatsApp clicks after a lead. */
export const FUNNEL_STEPS: Array<{ label: string; where: string }> = [
  { label: "Visited a landing", where: landingWhere() },
  { label: "Started form", where: FORM_START },
  { label: "Submitted form", where: `event = 'quote_submitted'` },
  { label: "Lead created", where: `event = 'lead_created'` },
];

export interface FunnelStepResult {
  label: string;
  users: number;
  /** Conversion from the previous step (1 for the first step). */
  stepConversion: number;
  /** Conversion from the first step. */
  totalConversion: number;
}

export interface SegmentFilter {
  device?: string; // mobile | tablet | desktop
  source?: string; // traffic_source
  /** Landing page path, e.g. "/install-quote". Required to read the A/B pair
   *  apart: without it the two variants are summed into one funnel and the
   *  experiment cannot be measured at all. */
  page?: string;
  /** The period, UTC ms, end exclusive (lib/dashboard/date-range.ts). */
  start: number;
  end: number;
  /** The period before it, for the drop flags. */
  prev: { start: number; end: number };
}

/** UTC ms as a HogQL DateTime. Ranges come in as instants, already on UK
 *  days, so every page counts the same hours. */
function at(ms: number): string {
  return `toDateTime('${new Date(ms).toISOString().slice(0, 19).replace("T", " ")}', 'UTC')`;
}

function between(w: { start: number; end: number }): string {
  return `timestamp >= ${at(w.start)} AND timestamp < ${at(w.end)}`;
}

/** The UK day of an event, and its UK hour for one-day charts. */
const UK_DAY = `toString(toDate(toTimeZone(timestamp, 'Europe/London')))`;
const UK_HOUR = `toHour(toTimeZone(timestamp, 'Europe/London'))`;

function bucketKey(day: unknown, hour: unknown, hourly: boolean): string {
  return hourly ? `${String(day)} ${String(Number(hour)).padStart(2, "0")}` : String(day);
}

/** Landing pages worth funnelling separately: the live quote page, plus each
 *  Ads segment landing. The old /starlink-installation is left out: it still
 *  answers but takes no Ads traffic, so it only lengthened the filter. */
export const FUNNEL_PAGES = [
  "/install-quote",
  "/commercial-starlink-installation",
  "/starlink-installation-for-vehicles",
  "/starlink-installation-for-static-caravans",
  "/starlink-installation-for-boats",
  "/ajax-security-installation",
  "/hikvision-cctv-installation",
] as const;

/** A landing page that changed slug still has every pageview before the rename
 *  filed under the old path. Each entry maps the CURRENT path to the ones it
 *  replaced, and every page filter below matches the whole set, so the
 *  visitor-to-lead series carries across the rename instead of restarting on
 *  the day of it — which is the one number this dashboard exists to show.
 *
 *  Keeping the old paths in FUNNEL_PAGES instead would not do this: the filter
 *  is an equality, so they would show up as two separate options, one holding
 *  the history and one holding everything since. */
const PAGE_ALIASES: Record<string, readonly string[]> = {
  "/starlink-installation-for-vehicles": ["/starlink-installation-for-cars"],
};

/** SQL for "this landing page", folding in any path it used to live at. */
function pageWhere(page: string): string {
  const paths = [page, ...(PAGE_ALIASES[page] ?? [])]
    .map((p) => `'${p.replace(/'/g, "")}'`)
    .join(", ");
  return `trim(TRAILING '/' FROM properties.page_path) IN (${paths})`;
}

function segmentWhere(f: SegmentFilter): string {
  return [between(f), ...filterParts(f)].join(" AND ");
}

/** Device, source and page, shared by the current and the previous period.
 *  Sessions from local development, Vercel previews and Tag Assistant are
 *  never real traffic and are left out of every count. The source filter is
 *  the one Targets uses, so "organic" means every search engine here too. */
function filterParts(f: SegmentFilter): string[] {
  const parts = [`NOT match(coalesce(toString(properties.traffic_source), ''), '${DEV_SOURCE_PATTERN}')`];
  if (f.device) parts.push(`properties.device_type = '${f.device.replace(/'/g, "")}'`);
  if (f.source) parts.push(sourceCondition(f.source));
  if (f.page) parts.push(pageWhere(f.page));
  return parts;
}

/** Unique people per funnel step (single HogQL round-trip). People, not
 *  distinct_ids, as on Targets: submitting the form gives a visitor a new
 *  distinct_id, which made one person two visitors. */
export async function fetchFunnel(f: SegmentFilter): Promise<{ steps: FunnelStepResult[]; ok: boolean; configured: boolean; error?: string }> {
  const where = segmentWhere(f);
  const selects = FUNNEL_STEPS.map(
    (s, i) => `count(DISTINCT if(${s.where}, person_id, NULL)) AS step_${i}`,
  ).join(", ");
  const r = await hogql(`SELECT ${selects} FROM events WHERE ${where}`);
  if (!r.ok || !r.results.length) return { steps: [], ok: r.ok, configured: r.configured, error: r.error };

  const row = r.results[0] as number[];
  const first = Number(row[0]) || 0;
  const steps: FunnelStepResult[] = FUNNEL_STEPS.map((s, i) => {
    const users = Number(row[i]) || 0;
    const prev = i === 0 ? users : Number(row[i - 1]) || 0;
    return {
      label: s.label,
      users,
      stepConversion: i === 0 ? 1 : prev ? users / prev : 0,
      totalConversion: first ? users / first : 0,
    };
  });
  return { steps, ok: true, configured: true };
}

/** Per-question form funnel. Each row is a `form_step_viewed` step_name,
 *  bracketed by quote_started (touched the first field) and quote_submitted,
 *  so the drop-off between "Started form" and "Submitted form" in the main
 *  funnel is broken down question by question. Every live landing fixes the
 *  service up front (skipServiceStep), so there is no service question row. */
export const FORM_QUESTION_STEPS: Array<{ label: string; where: string }> = [
  { label: "Started form (postcode)", where: FORM_START },
  { label: "Reached: name", where: `event = 'form_step_viewed' AND properties.step_name = 'name'` },
  { label: "Reached: phone", where: `event = 'form_step_viewed' AND properties.step_name = 'phone'` },
  { label: "Reached: email", where: `event = 'form_step_viewed' AND properties.step_name = 'email'` },
  { label: "Submitted form", where: `event = 'quote_submitted'` },
];

/** Unique users per form question (single HogQL round-trip). */
export async function fetchFormQuestionFunnel(f: SegmentFilter): Promise<{ steps: FunnelStepResult[]; ok: boolean; error?: string }> {
  const where = segmentWhere(f);
  const selects = FORM_QUESTION_STEPS.map(
    (s, i) => `count(DISTINCT if(${s.where}, person_id, NULL)) AS step_${i}`,
  ).join(", ");
  const r = await hogql(`SELECT ${selects} FROM events WHERE ${where}`);
  if (!r.ok || !r.results.length) return { steps: [], ok: r.ok, error: r.error };

  const row = (r.results[0] as number[]).map((n) => Number(n) || 0);
  const first = row[0] ?? 0;
  const steps: FunnelStepResult[] = FORM_QUESTION_STEPS.map((s, i) => {
    const users = row[i] ?? 0;
    const prev = i === 0 ? users : row[i - 1] ?? 0;
    return {
      label: s.label,
      users,
      stepConversion: i === 0 ? 1 : prev ? users / prev : 0,
      totalConversion: first ? users / first : 0,
    };
  });
  return { steps, ok: true };
}

/** Same funnel for the preceding period, to flag >20% step drops. A period
 *  that ends now is compared with one that stops at the same hour (see
 *  date-range.ts): against the whole of yesterday, "today" read as a drop on
 *  every step until late evening. */
export async function fetchFunnelPrevious(f: SegmentFilter): Promise<number[]> {
  const parts = [between(f.prev), ...filterParts(f)];
  const selects = FUNNEL_STEPS.map(
    (s, i) => `count(DISTINCT if(${s.where}, person_id, NULL)) AS step_${i}`,
  ).join(", ");
  const r = await hogql(`SELECT ${selects} FROM events WHERE ${parts.join(" AND ")}`);
  if (!r.ok || !r.results.length) return [];
  return (r.results[0] as number[]).map((n) => Number(n) || 0);
}

/** Visitors and form submits per UK day, or per hour for a one-day range,
 *  for the trend under the funnel. `day` is the bucket key date-range.ts uses. */
export async function fetchDailyRates(f: SegmentFilter, hourly = false): Promise<Array<{ day: string; visitors: number; submits: number }>> {
  const where = segmentWhere(f);
  const r = await hogql(
    `SELECT ${UK_DAY} AS day, ${hourly ? UK_HOUR : "0"} AS hour,
            count(DISTINCT if(${landingWhere()}, person_id, NULL)) AS visitors,
            count(DISTINCT if(event = 'quote_submitted', person_id, NULL)) AS submits
     FROM events WHERE ${where}
     GROUP BY day, hour ORDER BY day, hour`,
  );
  if (!r.ok) return [];
  return (r.results as [string, number, number, number][]).map(([day, hour, visitors, submits]) => ({
    day: bucketKey(day, hour, hourly),
    visitors: Number(visitors) || 0,
    submits: Number(submits) || 0,
  }));
}

/** Distinct traffic sources seen recently (for the filter dropdown). */
/** Sources that only appear while developing or testing tags: local dev,
 *  Vercel previews and Google Tag Assistant. Never real traffic. */
const DEV_SOURCE = /^(localhost(:\d+)?|vercel\.com|tagassistant\.google\.com)$|\.vercel\.app$/;
/** The same, as an RE2 pattern for HogQL ([.] because HogQL strings reject \.). */
const DEV_SOURCE_PATTERN = "^(localhost(:[0-9]+)?|vercel[.]com|tagassistant[.]google[.]com)$|[.]vercel[.]app$";

/** RE2 pattern (HogQL `match`) for search-engine referrers, i.e. organic
 *  search. Paid Google traffic is recorded as plain "google" (gclid or
 *  utm_source), so it never matches this. */
export const ORGANIC_SOURCE_PATTERN = "^(www[.])?(google|bing|duckduckgo|yahoo|ecosia|yandex)[.][a-z.]+$"; // [.] not \. — HogQL strings reject that escape
/** Virtual source value meaning "every organic search referrer". */
export const ORGANIC_SOURCE = "organic";
export function isOrganicSource(s: string | null | undefined): boolean {
  return Boolean(s) && new RegExp(ORGANIC_SOURCE_PATTERN).test(s as string);
}

function sourceCondition(source: string): string {
  if (source === ORGANIC_SOURCE) return `match(properties.traffic_source, '${ORGANIC_SOURCE_PATTERN}')`;
  return `properties.traffic_source = '${source.replace(/'/g, "")}'`;
}

export async function fetchSources(days: number): Promise<string[]> {
  const r = await hogql(
    `SELECT properties.traffic_source AS s, count() FROM events
     WHERE timestamp >= now() - interval ${Math.max(1, Math.min(365, days))} day AND notEmpty(properties.traffic_source)
     GROUP BY s ORDER BY count() DESC LIMIT 20`,
  );
  if (!r.ok) return [];
  return (r.results as [string, number][]).map(([s]) => String(s)).filter((s) => s && !DEV_SOURCE.test(s));
}

// ── Landing-page conversion (visitor → lead) ──────────────────────────────


export interface VisitorCounts {
  ok: boolean;
  configured: boolean;
  error?: string;
  /** Unique visitors in the last `days` days. */
  current: number;
  /** Unique visitors in the `days` days before that. */
  previous: number;
  /** Unique visitors per ISO week (Monday start, UTC), oldest → newest. `week` is YYYY-MM-DD. */
  weekly: Array<{ week: string; visitors: number }>;
}

/**
 * Unique landing-page visitors for the conversion-rate maths: a current vs
 * previous window, plus a weekly series. Two HogQL round-trips run in parallel.
 * Only counts people who accepted analytics cookies (PostHog never sees the
 * rest), so the resulting rate reads slightly high; it is consistent over
 * time, which is what matters for a before/after comparison.
 */
export async function fetchVisitorCounts(days: number, weeks: number): Promise<VisitorCounts> {
  const d = Math.max(1, Math.min(365, days));
  const w = Math.max(1, Math.min(52, weeks));
  const where = landingWhere();
  const [win, wk] = await Promise.all([
    hogql(
      `SELECT count(DISTINCT if(timestamp >= now() - interval ${d} day, distinct_id, NULL)) AS current,
              count(DISTINCT if(timestamp <  now() - interval ${d} day, distinct_id, NULL)) AS previous
       FROM events WHERE ${where} AND timestamp >= now() - interval ${d * 2} day`,
    ),
    hogql(
      `SELECT toMonday(timestamp) AS week, count(DISTINCT distinct_id) AS visitors
       FROM events WHERE ${where} AND timestamp >= toMonday(now() - interval ${w - 1} week)
       GROUP BY week ORDER BY week`,
    ),
  ]);
  if (!win.ok || !wk.ok) {
    return { ok: false, configured: win.configured && wk.configured, error: win.error ?? wk.error, current: 0, previous: 0, weekly: [] };
  }
  const row = (win.results[0] as number[] | undefined) ?? [0, 0];
  return {
    ok: true,
    configured: true,
    current: Number(row[0]) || 0,
    previous: Number(row[1]) || 0,
    weekly: (wk.results as [string, number][]).map(([week, visitors]) => ({
      week: String(week).slice(0, 10),
      visitors: Number(visitors) || 0,
    })),
  };
}

// ── Overview ──────────────────────────────────────────────────────────────

export interface OverviewCounts {
  ok: boolean;
  configured: boolean;
  error?: string;
  /** Unique landing visitors over the period and over the one before it. */
  visitors: number;
  prevVisitors: number;
  /** Unique landing visitors per bucket key (date-range.ts), both periods. */
  visitorsByBucket: Record<string, number>;
  /** Every lead_id PostHog saw a lead_created for, in either period. The page
   *  keeps the database leads in here for the rate, as Targets does. */
  seenLeadIds: string[];
}

/**
 * The Overview's visitors, the same people the Funnel's first step counts:
 * a page view on a landing, dev and preview traffic left out. Two round-trips
 * in parallel: the totals (with the lead ids) and the per-bucket counts. A
 * visitor who came on three days is one visitor in the total and one on each
 * of those days, so the buckets add up to more than the total, as in any
 * analytics tool.
 */
export async function fetchOverviewCounts(r: {
  start: number;
  end: number;
  prev: { start: number; end: number };
  hourly: boolean;
}): Promise<OverviewCounts> {
  const landing = landingWhere();
  const real = `NOT match(coalesce(toString(properties.traffic_source), ''), '${DEV_SOURCE_PATTERN}')`;
  const windows = `((${between(r)}) OR (${between(r.prev)}))`;
  // Lead ids from a little before the previous period: a lead created just
  // after midnight can carry an event stamped a moment earlier.
  const ids = `timestamp >= ${at(r.prev.start - 36e5)} AND timestamp < ${at(r.end)}`;
  const [totals, buckets] = await Promise.all([
    hogql(
      `SELECT count(DISTINCT if(${landing} AND ${between(r)}, person_id, NULL)) AS visitors,
              count(DISTINCT if(${landing} AND ${between(r.prev)}, person_id, NULL)) AS prev_visitors,
              groupUniqArrayIf(toString(properties.lead_id), event = 'lead_created' AND ${ids}) AS lead_ids
       FROM events
       WHERE ${real} AND (${windows} OR (event = 'lead_created' AND ${ids}))`,
    ),
    hogql(
      `SELECT ${UK_DAY} AS day, ${r.hourly ? UK_HOUR : "0"} AS hour, count(DISTINCT person_id) AS visitors
       FROM events
       WHERE ${landing} AND ${real} AND ${windows}
       GROUP BY day, hour`,
    ),
  ]);
  const failed = !totals.ok ? totals : !buckets.ok ? buckets : null;
  if (failed) {
    return { ok: false, configured: failed.configured, error: failed.error, visitors: 0, prevVisitors: 0, visitorsByBucket: {}, seenLeadIds: [] };
  }
  const [visitors, prevVisitors, leadIds] = (totals.results[0] ?? [0, 0, []]) as [number, number, (string | null)[]];
  return {
    ok: true,
    configured: true,
    visitors: Number(visitors) || 0,
    prevVisitors: Number(prevVisitors) || 0,
    visitorsByBucket: Object.fromEntries(
      (buckets.results as [string, number, number][]).map(([day, hour, n]) => [bucketKey(day, hour, r.hourly), Number(n) || 0]),
    ),
    seenLeadIds: (leadIds ?? []).filter((id): id is string => Boolean(id)),
  };
}

// ── Targets page ──────────────────────────────────────────────────────────

export interface TargetCounts {
  ok: boolean;
  configured: boolean;
  error?: string;
  /** Unique visitors and form starts per device_type (mobile/tablet/desktop). */
  byDevice: Array<{ device: string; visitors: number; starts: number }>;
  /** Unique people who tapped WhatsApp on the thank-you page, i.e. after
   *  submitting. Reported beside the funnel, never added to it. */
  whatsappAfterLead: number;
  /** Every lead_id PostHog recorded a lead_created for in the date range, on
   *  any page and from any source. The targets page keeps the database leads
   *  whose id is in here, so all three counts come from the same people. */
  seenLeadIds: string[];
}

/** Visitors and form starts over a date range, for one landing and one
 *  traffic source, split by device, plus the lead ids PostHog saw. `until` is
 *  inclusive and optional: without it the range runs to now. The page filter
 *  applies to the landing events; the thank-you WhatsApp click happens on a
 *  different path, so it is tied back to the landing through the lead_id it
 *  carries, matched against lead_created events under the same filters. The
 *  source filter applies to everything except the lead ids, which the page
 *  matches against leads it has already filtered by landing and source.
 *
 *  People are counted by person_id, not distinct_id. Submitting the form
 *  identifies the visitor, which gives them a new distinct_id, so anyone who
 *  went back to the landing from the thank-you page was two visitors. The
 *  person_id joins the two.
 *
 *  A form start is quote_started or coverage_checked. quote_started is the
 *  first keystroke in a form, but the bottom forms on the Ajax and Hikvision
 *  pages only sent it from 9 November 2026, and the Starlink bottom form and
 *  the weather hero never have. A postcode check means the visitor typed in
 *  the first field, so it counts as a start where the keystroke went
 *  unreported. Someone who typed half a postcode in one of those forms and
 *  left is still missed, so the count is a floor. */
export async function fetchTargetCounts(f: { since: string; until?: string; page?: string; source?: string }): Promise<TargetCounts> {
  const since = f.since.replace(/[^0-9-]/g, "");
  const until = (f.until ?? "").replace(/[^0-9-]/g, "");
  const onPage = f.page ? ` AND ${pageWhere(f.page)}` : "";
  const dates = [`toDate(timestamp) >= '${since}'`];
  if (until) dates.push(`toDate(timestamp) <= '${until}'`);
  const where = [...dates];
  if (f.source) where.push(sourceCondition(f.source));
  const [r, seen] = await Promise.all([
    hogql(
      `SELECT properties.device_type AS device,
              count(DISTINCT if(event = 'page_view'${onPage}, person_id, NULL)) AS visitors,
              count(DISTINCT if(${FORM_START}${onPage}, person_id, NULL)) AS starts,
              count(DISTINCT if(event = 'whatsapp_clicked' AND startsWith(properties.page_path, '/thank-you')
                   AND toString(properties.lead_id) IN (
                     SELECT toString(properties.lead_id) FROM events
                     WHERE event = 'lead_created' AND ${where.join(" AND ")}${onPage}
                   ), person_id, NULL)) AS wa
       FROM events WHERE ${where.join(" AND ")}
       GROUP BY device`,
    ),
    // HogQL returns 100 rows unless told otherwise.
    hogql(
      `SELECT DISTINCT toString(properties.lead_id) FROM events
       WHERE event = 'lead_created' AND ${dates.join(" AND ")}
       LIMIT 50000`,
    ),
  ]);
  const failed = !r.ok ? r : !seen.ok ? seen : null;
  if (failed) return { ok: false, configured: failed.configured, error: failed.error, byDevice: [], whatsappAfterLead: 0, seenLeadIds: [] };
  const rows = r.results as [string | null, number, number, number][];
  return {
    ok: true,
    configured: true,
    byDevice: rows
      .filter(([d]) => d)
      .map(([device, visitors, starts]) => ({ device: String(device), visitors: Number(visitors) || 0, starts: Number(starts) || 0 })),
    whatsappAfterLead: rows.reduce((n, [, , , wa]) => n + (Number(wa) || 0), 0),
    seenLeadIds: (seen.results as [string | null][]).map(([id]) => id).filter((id): id is string => Boolean(id)),
  };
}
