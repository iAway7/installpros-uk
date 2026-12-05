import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/system/card";
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/system/table";
import { type Lead, realLeads } from "@/lib/dashboard/leads";
import { normalisePagePath } from "@/lib/dashboard/landings";
import { EmptyState } from "@/components/system/empty-state";
import { PageHeader } from "@/components/system/page-header";
import { DateRangePicker } from "@/components/system/date-range-picker";
import { OverviewTrend, type OverviewMetric } from "@/components/dashboard/overview-trend";
import { fetchOverviewCounts, posthogConfigured, type OverviewCounts } from "@/lib/posthog/query";
import { bucketKeys, bucketOf, bucketStart, resolveRange, type RangeParams } from "@/lib/dashboard/date-range";

export const dynamic = "force-dynamic";

type Row = Pick<Lead, "id" | "created_at" | "landing_page" | "is_test">;

export default async function OverviewPage({ searchParams }: { searchParams: RangeParams }) {
  const range = resolveRange(searchParams);
  const now = Date.now();
  const supabase = createClient();
  const [{ data, error }, ph] = await Promise.all([
    fetchAll<Row>(() =>
      supabase
        .from("leads")
        .select("id, created_at, landing_page, is_test")
        .order("created_at", { ascending: false }),
    ),
    posthogConfigured() ? fetchOverviewCounts(range) : Promise.resolve<OverviewCounts | null>(null),
  ]);

  // Test submissions are flagged, not deleted; they never count here.
  const leads = realLeads((data as Row[] | null) ?? []);
  const ts = (l: Row) => new Date(l.created_at).getTime();
  const inCur = (l: Row) => ts(l) >= range.start && ts(l) < range.end;
  const inPrev = (l: Row) => ts(l) >= range.prev.start && ts(l) < range.prev.end;
  const cur = leads.filter(inCur);
  const prev = leads.filter(inPrev);

  // Visitor to lead, the Targets way: leads PostHog also saw, over the
  // visitors PostHog saw, so both sides are the same people (those who
  // accepted analytics cookies). Dividing every database lead by PostHog's
  // visitors read high, because PostHog misses about 1 in 4 leads.
  const posthogOk = Boolean(ph?.ok);
  const seen = new Set(ph?.seenLeadIds ?? []);
  const seenCur = cur.filter((l) => seen.has(l.id));
  const seenPrev = prev.filter((l) => seen.has(l.id));
  const rate = posthogOk && ph!.visitors ? (seenCur.length / ph!.visitors) * 100 : null;
  const prevRate = posthogOk && ph!.prevVisitors ? (seenPrev.length / ph!.prevVisitors) * 100 : null;

  // Chart buckets: UK days, or hours for a one-day range. Buckets that have
  // not happened yet stay empty instead of reading as zero.
  const keys = bucketKeys(range, range.hourly);
  const prevKeys = bucketKeys(range.prev, range.hourly);
  const countBy = (rows: Row[]) => {
    const m = new Map<string, number>();
    for (const l of rows) m.set(bucketOf(ts(l), range.hourly), (m.get(bucketOf(ts(l), range.hourly)) ?? 0) + 1);
    return m;
  };
  const series = (ks: string[], until: number, value: (k: string) => number | null) =>
    ks.map((k) => (bucketStart(k) >= until ? null : value(k)));
  const leadsBy = countBy(cur);
  const prevLeadsBy = countBy(prev);
  const seenBy = countBy([...seenCur, ...seenPrev]);
  const visitorsBy = ph?.visitorsByBucket ?? {};
  const rateAt = (k: string) => {
    const v = visitorsBy[k] ?? 0;
    return v ? Math.round(((seenBy.get(k) ?? 0) / v) * 1000) / 10 : null;
  };

  const metrics: OverviewMetric[] = [
    {
      key: "leads",
      label: "Leads",
      value: cur.length.toLocaleString("en-GB"),
      delta: range.compare ? change(cur.length, prev.length) : undefined,
      current: series(keys, now, (k) => leadsBy.get(k) ?? 0),
      previous: range.compare ? series(prevKeys, range.prev.end, (k) => prevLeadsBy.get(k) ?? 0) : null,
    },
    {
      key: "visitors",
      label: "Visitors",
      value: posthogOk ? ph!.visitors.toLocaleString("en-GB") : "—",
      delta: range.compare && posthogOk ? change(ph!.visitors, ph!.prevVisitors) : undefined,
      info: "People who viewed a landing page and accepted analytics cookies. PostHog cannot see the rest.",
      current: posthogOk ? series(keys, now, (k) => visitorsBy[k] ?? 0) : [],
      previous: range.compare && posthogOk ? series(prevKeys, range.prev.end, (k) => visitorsBy[k] ?? 0) : null,
    },
    {
      key: "rate",
      label: "Visitor → lead",
      value: rate == null ? "—" : `${rate.toFixed(1)}%`,
      delta: range.compare && rate != null && prevRate != null ? points(rate, prevRate) : undefined,
      info: "Leads over visitors, counting only people PostHog saw on both sides, as on Targets.",
      unit: "%",
      current: posthogOk ? series(keys, now, rateAt) : [],
      previous: range.compare && posthogOk ? series(prevKeys, range.prev.end, rateAt) : null,
    },
  ];

  // One row per landing with a lead in the period (or the one before), busiest
  // first. "Last lead" is all time: it answers whether a page is still sending
  // leads, which a total led by /install-quote can hide.
  const byPage = new Map<string, { cur: number; prev: number; lastAt: number }>();
  for (const l of leads) {
    const page = normalisePagePath(l.landing_page);
    const r = byPage.get(page) ?? { cur: 0, prev: 0, lastAt: 0 };
    if (inCur(l)) r.cur++;
    if (inPrev(l)) r.prev++;
    r.lastAt = Math.max(r.lastAt, ts(l));
    byPage.set(page, r);
  }
  const pages = Array.from(byPage.entries())
    .filter(([, r]) => r.cur > 0 || (range.compare && r.prev > 0))
    .sort((x, y) => y[1].cur - x[1].cur || y[1].prev - x[1].prev);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Overview"
        description="Your lead pipeline at a glance."
        actions={<DateRangePicker range={range} />}
      />

      {error ? (
        <Card>
          <CardContent className="text-body-sm text-destructive">
            Couldn&apos;t load data ({error.message}). Check the Supabase connection.
          </CardContent>
        </Card>
      ) : leads.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title="No leads yet"
          description="As soon as someone completes the form on your landing page, they'll show up here."
        />
      ) : (
        <>
          <OverviewTrend metrics={metrics} buckets={keys} prevBuckets={prevKeys} hourly={range.hourly} />
          {ph && !ph.ok && (
            <p className="text-label text-muted-foreground">Visitors are unavailable right now: PostHog did not answer.</p>
          )}

          <Card>
            <CardHeader><CardTitle>Leads by landing page</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              {pages.length === 0 ? (
                <EmptyState variant="inline" description="No leads in this period." />
              ) : (
                <Table density="compact">
                  <TableHead>
                    <TableRow>
                      <TableHeaderCell>Landing page</TableHeaderCell>
                      <TableHeaderCell numeric>Leads</TableHeaderCell>
                      {range.compare && <TableHeaderCell numeric>Previous period</TableHeaderCell>}
                      {range.compare && <TableHeaderCell numeric>Change</TableHeaderCell>}
                      <TableHeaderCell numeric>Last lead</TableHeaderCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pages.map(([page, r]) => (
                      <TableRow key={page}>
                        <TableCell className="font-mono">{page}</TableCell>
                        <TableCell numeric className="font-semibold">{r.cur}</TableCell>
                        {range.compare && <TableCell numeric className="text-muted-foreground">{r.prev}</TableCell>}
                        {range.compare && (
                          <TableCell
                            numeric
                            className={r.cur > r.prev ? "text-success" : r.cur < r.prev ? "text-error" : "text-muted-foreground"}
                          >
                            {r.cur === r.prev ? "0" : `${r.cur > r.prev ? "+" : "−"}${Math.abs(r.cur - r.prev)}`}
                          </TableCell>
                        )}
                        <TableCell numeric className="whitespace-nowrap text-muted-foreground">{timeAgo(now - r.lastAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

/** "+12%" against the previous period; nothing when there was nothing before. */
function change(now: number, before: number): OverviewMetric["delta"] {
  if (!before) return undefined;
  const p = Math.round(((now - before) / before) * 100);
  return { text: `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)}%`, direction: p > 0 ? "up" : p < 0 ? "down" : "flat" };
}

/** A rate moves in percentage points, not percent: 8% to 10% is +2 pts. */
function points(now: number, before: number): OverviewMetric["delta"] {
  const d = Math.round((now - before) * 10) / 10;
  return { text: `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(1)} pts`, direction: d > 0 ? "up" : d < 0 ? "down" : "flat" };
}

/** "12 min ago", "5 h ago", "3 days ago". */
function timeAgo(ms: number): string {
  const min = Math.max(0, Math.round(ms / 60000));
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}
