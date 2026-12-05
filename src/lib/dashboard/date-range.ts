import { LAUNCH_DATE } from "./targets";

/**
 * The dashboard's date range: one set of URL parameters, read the same way by
 * every page that has a date picker (Overview, Targets, Funnel, Landing pages).
 *
 *   ?range=7d                     a preset
 *   ?from=2026-11-01&to=2026-11-30  a custom range, both days inclusive
 *   &compare=off                  no comparison with the previous period
 *
 * Every day is a UK day. The leads are British and the team works on UK days;
 * the server runs in UTC, so a plain midnight would start "today" at 01:00 BST.
 *
 * A range that ends today ends now, not at midnight, and the period it is
 * compared with stops at the same hour: against whole days it read as a drop
 * every morning. The previous period is the same number of days immediately
 * before, which is what Stripe and Plausible call "previous period".
 *
 * Pure, so the server pages and the picker share it.
 */

export type PresetKey = "today" | "yesterday" | "7d" | "28d" | "90d" | "mtd" | "lastmonth" | "launch";

export const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "28d", label: "Last 28 days" },
  { key: "90d", label: "Last 90 days" },
  { key: "mtd", label: "Month to date" },
  { key: "lastmonth", label: "Last month" },
  { key: "launch", label: "Since launch" },
];

/** What a page shows with nothing in the URL. 28 days is GA4's and Plausible's
 *  default: four whole weeks, so both periods hold the same weekdays, and
 *  enough visitors for a rate to mean something. Targets opens on "launch". */
export const DEFAULT_PRESET: PresetKey = "28d";

/** The parameters that make up a range; the nav carries these between pages. */
export const DATE_PARAMS = ["range", "from", "to", "compare"] as const;

/** PostHog queries are capped at a year. */
const MAX_DAYS = 366;
/** Nothing was tracked before this. */
export const EARLIEST_DATE = "2026-06-01";

const DAY = 864e5;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface Period {
  /** First UK day, YYYY-MM-DD. */
  from: string;
  /** Last UK day, inclusive. */
  to: string;
  /** UTC ms of UK midnight at the start of `from`. */
  start: number;
  /** UTC ms, exclusive: now for a range that ends today, else the midnight after `to`. */
  end: number;
}

export interface DateRange extends Period {
  key: PresetKey | "custom";
  /** "Last 28 days", or the dates for a custom range. */
  label: string;
  /** UK days in the range, today counted as one. */
  days: number;
  /** One day: charts go by the hour. */
  hourly: boolean;
  compare: boolean;
  prev: Period;
}

export interface RangeParams {
  range?: string;
  from?: string;
  to?: string;
  compare?: string;
}

/** Reads a range from the URL; anything missing or malformed falls back to `fallback`. */
export function resolveRange(params: RangeParams, fallback: PresetKey = DEFAULT_PRESET, now = Date.now()): DateRange {
  const today = ukIsoDate(now);
  const compare = params.compare !== "off";

  let key: DateRange["key"] = fallback;
  let from: string;
  let to: string;

  const preset = PRESETS.find((p) => p.key === params.range)?.key;
  const customFrom = ISO_DATE.test(params.from ?? "") ? (params.from as string) : "";
  const customTo = ISO_DATE.test(params.to ?? "") ? (params.to as string) : "";

  if (!preset && customFrom) {
    key = "custom";
    to = customTo && customTo < today ? customTo : today;
    from = customFrom < EARLIEST_DATE ? EARLIEST_DATE : customFrom;
    if (from > to) from = to;
    if (dayDiff(from, to) >= MAX_DAYS) from = addDays(to, -(MAX_DAYS - 1));
  } else {
    key = preset ?? fallback;
    [from, to] = presetDays(key, today);
  }

  const days = dayDiff(from, to) + 1;
  const endsToday = to === today;
  const start = ukMidnight(from);
  const end = endsToday ? now : ukMidnight(addDays(to, 1));

  const prevFrom = addDays(from, -days);
  const prevTo = addDays(from, -1);
  const prevStart = ukMidnight(prevFrom);
  // Same hour, `days` days back: today so far against the same hours of that day.
  const prevEnd = endsToday ? ukMidnight(prevTo) + (now - ukMidnight(today)) : start;

  return {
    key,
    label: key === "custom" ? formatSpan(from, to) : (PRESETS.find((p) => p.key === key)?.label ?? ""),
    from,
    to,
    start,
    end,
    days,
    hourly: days === 1,
    compare,
    prev: { from: prevFrom, to: prevTo, start: prevStart, end: prevEnd },
  };
}

function presetDays(key: PresetKey, today: string): [string, string] {
  const [y, m] = today.split("-").map(Number);
  switch (key) {
    case "today":
      return [today, today];
    case "yesterday":
      return [addDays(today, -1), addDays(today, -1)];
    case "7d":
      return [addDays(today, -6), today];
    case "28d":
      return [addDays(today, -27), today];
    case "90d":
      return [addDays(today, -89), today];
    case "mtd":
      return [`${today.slice(0, 7)}-01`, today];
    case "lastmonth": {
      const first = isoOf(Date.UTC(y, m - 2, 1));
      return [first, isoOf(Date.UTC(y, m - 1, 0))];
    }
    case "launch":
      return [LAUNCH_DATE, today];
  }
}

/** The query string for a range, merged into `base` (other filters kept). */
export function rangeSearch(
  base: URLSearchParams,
  next: { key: PresetKey } | { from: string; to: string } | { compare: boolean },
): string {
  const p = new URLSearchParams(base.toString());
  if ("key" in next) {
    p.set("range", next.key);
    p.delete("from");
    p.delete("to");
  } else if ("from" in next) {
    p.delete("range");
    p.set("from", next.from);
    p.set("to", next.to);
  } else if (next.compare) {
    p.delete("compare");
  } else {
    p.set("compare", "off");
  }
  return p.toString();
}

// ── Buckets for the charts ────────────────────────────────────────────────

/** Bucket keys for a period: UK dates, or "YYYY-MM-DD HH" for a one-day range. */
export function bucketKeys(p: Period, hourly: boolean): string[] {
  if (hourly) return Array.from({ length: 24 }, (_, h) => `${p.from} ${String(h).padStart(2, "0")}`);
  const n = dayDiff(p.from, p.to) + 1;
  return Array.from({ length: n }, (_, i) => addDays(p.from, i));
}

/** The bucket a timestamp falls in. */
export function bucketOf(ms: number, hourly: boolean): string {
  const p = ukParts(ms);
  const date = `${p.y}-${pad(p.m)}-${pad(p.d)}`;
  return hourly ? `${date} ${pad(p.h)}` : date;
}

/** The UTC ms a bucket starts at, so a chart can leave the future empty. */
export function bucketStart(key: string): number {
  const [date, hour] = key.split(" ");
  return ukMidnight(date) + (hour ? Number(hour) * 36e5 : 0);
}

// ── Formatting ────────────────────────────────────────────────────────────

const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "8 Nov – 5 Dec", with the year only when it is not this year's or the two differ. */
export function formatSpan(from: string, to: string, now = Date.now()): string {
  const year = ukIsoDate(now).slice(0, 4);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  const fmt = (d: string, withYear: boolean) => (withYear ? LONG : SHORT).format(new Date(`${d}T00:00:00Z`));
  if (from === to) return fmt(from, from.slice(0, 4) !== year);
  const showYear = !sameYear || to.slice(0, 4) !== year;
  return `${fmt(from, !sameYear)} – ${fmt(to, showYear)}`;
}

// ── UK calendar arithmetic ────────────────────────────────────────────────

const UK = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function ukParts(ms: number) {
  const p = Object.fromEntries(UK.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, s: +p.second };
}

/** Milliseconds UK wall-clock time is ahead of UTC at `ms` (0 in GMT, 1h in BST). */
function ukOffset(ms: number): number {
  const p = ukParts(ms);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(ms / 1000) * 1000;
}

/** UTC ms of UK midnight at the start of a YYYY-MM-DD. */
export function ukMidnight(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d);
  // The offset at that midnight, not now: a clock change inside a range moves it by an hour.
  return wall - ukOffset(wall - ukOffset(wall));
}

/** The UK date at `ms`, YYYY-MM-DD. */
export function ukIsoDate(ms: number): string {
  const p = ukParts(ms);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

function isoOf(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number): string {
  return isoOf(Date.parse(`${iso}T00:00:00Z`) + n * DAY);
}

function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}
