import Link from "next/link";
import { Filter, AlertTriangle, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/system/card";
import { TrendChart } from "@/components/system/chart";
import { SelectFilter } from "@/components/system/filters";
import {
  fetchDailyRates,
  fetchFormQuestionFunnel,
  fetchFunnel,
  fetchFunnelPrevious,
  fetchSources,
  posthogConfigured,
  FUNNEL_PAGES,
  type FunnelStepResult,
} from "@/lib/posthog/query";
import { EmptyState } from "@/components/system/empty-state";
import { PageHeader } from "@/components/system/page-header";
import { DateRangePicker } from "@/components/system/date-range-picker";
import { resolveRange, type DateRange, type RangeParams } from "@/lib/dashboard/date-range";

export const dynamic = "force-dynamic";

const DEVICES = ["mobile", "tablet", "desktop"];

interface SearchParams extends RangeParams {
  device?: string;
  source?: string;
  page?: string;
}

export default async function FunnelPage({ searchParams }: { searchParams: SearchParams }) {
  const range = resolveRange(searchParams);
  const device = DEVICES.includes(searchParams.device ?? "") ? searchParams.device : undefined;
  const source = searchParams.source?.slice(0, 60) || undefined;
  // Without this the A/B pair is summed into one funnel and the experiment
  // cannot be read at all.
  const page = (FUNNEL_PAGES as readonly string[]).includes(searchParams.page ?? "")
    ? searchParams.page
    : undefined;
  const filter = { start: range.start, end: range.end, prev: range.prev, device, source, page };

  if (!posthogConfigured()) {
    return (
      <Shell range={range} device={device} source={source} page={page} sources={[]}>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <Filter className="h-9 w-9 text-muted-foreground" />
            <h3 className="text-body font-semibold">Connect PostHog queries</h3>
            <p className="max-w-md text-body-sm text-muted-foreground">
              Add <code className="rounded bg-secondary px-1">POSTHOG_PERSONAL_API_KEY</code> and{" "}
              <code className="rounded bg-secondary px-1">POSTHOG_PROJECT_ID</code> to your env to see the funnel here.
              Create the key in PostHog → Settings → Personal API keys (query read scope).
            </p>
          </CardContent>
        </Card>
      </Shell>
    );
  }

  const [funnel, prev, questions, daily, sources] = await Promise.all([
    fetchFunnel(filter),
    fetchFunnelPrevious(filter),
    fetchFormQuestionFunnel(filter),
    fetchDailyRates(filter, range.hourly),
    fetchSources(range.days),
  ]);

  if (!funnel.ok) {
    return (
      <Shell range={range} device={device} source={source} page={page} sources={sources}>
        <Card>
          <CardContent className="text-body-sm text-destructive">
            Couldn&apos;t query PostHog{funnel.error ? `: ${funnel.error}` : ""}. Check the API key, project id and host.
          </CardContent>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell range={range} device={device} source={source} page={page} sources={sources}>
      {/* Funnel bars */}
      <Card>
        <CardHeader><CardTitle>Funnel: {range.key === "custom" ? range.label : range.label.toLowerCase()}{page ? ` · ${page}` : ""}{device ? ` · ${device}` : ""}{source ? ` · ${source}` : ""}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {funnel.steps.every((s) => s.users === 0) ? (
            <p className="py-6 text-center text-body-sm text-muted-foreground">
              No events in this period{device || source ? " for this segment" : ""}. Events flow in once the site has traffic.
            </p>
          ) : (
            <FunnelBars steps={funnel.steps} prev={range.compare ? prev : []} />
          )}
        </CardContent>
      </Card>

      {/* Per-question drop-off: breaks down "Started form" → "Submitted form" */}
      <Card>
        <CardHeader><CardTitle>Drop-off by question</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-body-sm text-muted-foreground">
            Which question people leave on. A row is counted when the visitor reaches that step in either the hero or the footer form.
          </p>
          {!questions.ok ? (
            <p className="py-6 text-center text-body-sm text-destructive">
              Couldn&apos;t load per-question data{questions.error ? `: ${questions.error}` : ""}.
            </p>
          ) : questions.steps.every((s) => s.users === 0) ? (
            <EmptyState variant="inline" description="No form starts in this period." />
          ) : (
            <FunnelBars steps={questions.steps} />
          )}
        </CardContent>
      </Card>

      {/* Submit-rate trend */}
      <Card>
        <CardHeader><CardTitle>Visitors vs form submits ({range.hourly ? "hourly" : "daily"})</CardTitle></CardHeader>
        <CardContent>
          {daily.length === 0 ? (
            <EmptyState variant="inline" description="No data in this period." />
          ) : (
            <TrendChart
              data={daily.map((d) => ({ date: d.day, visitors: d.visitors, submits: d.submits }))}
              axisLabel={range.hourly ? (row) => `${row.date.slice(11, 13)}:00` : undefined}
              series={[
                { key: "submits", name: "Form submits" },
                { key: "visitors", name: "Visitors", rightAxis: true },
              ]}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-sm text-muted-foreground">
            Need session replays or a breakdown by device per question? That still lives in PostHog.
          </p>
          <a
            href={process.env.NEXT_PUBLIC_POSTHOG_HOST?.replace("://eu.i.", "://eu.") || "https://eu.posthog.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-body-sm font-semibold hover:bg-secondary"
          >
            Open PostHog <ExternalLink className="h-4 w-4" />
          </a>
        </CardContent>
      </Card>
    </Shell>
  );
}

/** Horizontal bars, one per step. `prev` (previous period counts, same order)
 *  flags steps that fell by more than 20%; omit it for funnels without one. */
function FunnelBars({ steps, prev = [] }: { steps: FunnelStepResult[]; prev?: number[] }) {
  const maxUsers = Math.max(...steps.map((s) => s.users), 1);
  return (
    <>
      {steps.map((s, i) => {
        const prevUsers = prev[i] ?? null;
        const dropped = prevUsers !== null && prevUsers > 0 && s.users < prevUsers * 0.8;
        return (
          <div key={s.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-body-sm">
              <span className="flex items-center gap-2 font-medium">
                {s.label}
                {dropped && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-label font-medium text-error">
                    <AlertTriangle className="h-3 w-3" />
                    −{Math.round((1 - s.users / (prevUsers as number)) * 100)}% vs prev. period
                  </span>
                )}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {s.users.toLocaleString("en-GB")}
                {i > 0 && <span className="ml-2 text-label">({Math.round(s.stepConversion * 100)}% of prev · {Math.round(s.totalConversion * 100)}% total)</span>}
              </span>
            </div>
            <div className="h-6 overflow-hidden rounded-md bg-secondary">
              <div
                className={`h-full rounded-md ${dropped ? "bg-destructive/60" : "bg-primary"}`}
                style={{ width: `${(s.users / maxUsers) * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Page chrome + filter bar (GET form → server component refetch). */
function Shell({
  range, device, source, page, sources, children,
}: {
  range: DateRange; device?: string; source?: string; page?: string; sources: string[]; children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Funnel"
        description="Where visitors drop off on the way to becoming leads."
        actions={<DateRangePicker range={range} />}
      />

      <div className="flex flex-wrap items-end gap-3">
        <SelectFilter
          name="device"
          label="Device"
          value={device ?? ""}
          options={[["", "All devices"], ...DEVICES.map((d): [string, string] => [d, d[0].toUpperCase() + d.slice(1)])]}
        />
        <SelectFilter
          name="source"
          label="Traffic source"
          value={source ?? ""}
          options={[["", "All sources"], ...sources.map((s): [string, string] => [s, s])]}
        />
        <SelectFilter
          name="page"
          label="Landing page"
          value={page ?? ""}
          options={[["", "All landing pages"], ...FUNNEL_PAGES.map((p): [string, string] => [p, p])]}
        />
        {(device || source || page) && (
          <Link href={clearHref(range)} className="pb-2 text-body-sm text-muted-foreground hover:text-foreground hover:underline">
            Clear
          </Link>
        )}
      </div>

      {children}
    </div>
  );
}



/** "Clear" drops the segment filters, not the dates. */
function clearHref(range: DateRange): string {
  const p = new URLSearchParams();
  if (range.key === "custom") {
    p.set("from", range.from);
    p.set("to", range.to);
  } else {
    p.set("range", range.key);
  }
  if (!range.compare) p.set("compare", "off");
  return `/dashboard/funnel?${p.toString()}`;
}
