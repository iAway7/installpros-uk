import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { Card, CardContent } from "@/components/system/card";
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/system/table";
import { aggregateLandings, totals, type LandingLeadRow } from "@/lib/dashboard/landings";
import { Stat } from "@/components/system/stat";
import { EmptyState } from "@/components/system/empty-state";
import { PageHeader } from "@/components/system/page-header";
import { DateRangePicker } from "@/components/system/date-range-picker";
import { resolveRange, type RangeParams } from "@/lib/dashboard/date-range";

export const dynamic = "force-dynamic";

export default async function LandingsPage({
  searchParams,
}: {
  searchParams: RangeParams;
}) {
  const range = resolveRange(searchParams);

  const supabase = createClient();
  const query = () =>
    supabase
      .from("leads")
      .select("landing_page, lead_score, gclid, traffic_source, device_type, created_at")
      .eq("is_test", false)
      .gte("created_at", new Date(range.start).toISOString())
      .lt("created_at", new Date(range.end).toISOString())
      .order("created_at", { ascending: false });

  const { data } = await fetchAll(query);
  const rows = (data as unknown as LandingLeadRow[] | null) ?? [];
  const stats = aggregateLandings(rows);
  const sum = totals(stats);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Landing pages"
        description="Leads by the page they arrived on. This is the number to hold against Google Ads."
        actions={<DateRangePicker range={range} compare={false} />}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Leads" value={sum.leads} />
        <Stat label="From Google Ads" value={sum.paidLeads} hint="carries a gclid" />
        <Stat label="Qualified (8+)" value={sum.qualified} />
      </div>

      {stats.length === 0 ? (
        <EmptyState title="No leads in this range yet" description="Widen the date range, or check back once traffic has come in." />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <Table density="default">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Landing page</TableHeaderCell>
                  <TableHeaderCell numeric>Leads</TableHeaderCell>
                  <TableHeaderCell numeric>Google Ads</TableHeaderCell>
                  <TableHeaderCell numeric>Qualified 8+</TableHeaderCell>
                  <TableHeaderCell numeric>Avg score</TableHeaderCell>
                  <TableHeaderCell numeric>Mobile</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.map((s) => (
                  <TableRow key={s.page}>
                    <TableCell className="font-mono">{s.page}</TableCell>
                    <TableCell numeric className="font-semibold">{s.leads}</TableCell>
                    <TableCell numeric>{s.paidLeads}</TableCell>
                    <TableCell numeric>
                      {s.qualified}
                      <span className="ml-1 text-muted-foreground">
                        ({s.leads ? Math.round((s.qualified / s.leads) * 100) : 0}%)
                      </span>
                    </TableCell>
                    <TableCell numeric>{s.avgScore ?? "—"}</TableCell>
                    <TableCell numeric>{s.mobileShare != null ? `${s.mobileShare}%` : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-2 p-5 text-body-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Reading this against Google Ads</p>
          <p>
            <span className="font-medium text-foreground">Google Ads</span> counts a lead per{" "}
            <span className="font-mono text-label">gclid</span>, so that column is the one to compare with the
            conversions Google reports for the same date range and the same landing page. A gap of a few
            percent is normal, because attribution windows differ. A gap of 30%+ means one of the two is broken.
          </p>
          <p>
            These are lead <em>counts</em>, not conversion rates: we don&apos;t count visitors server-side, so a
            rate needs the clicks figure from Google. The visitor to lead rate for each landing is on the
            Targets page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

