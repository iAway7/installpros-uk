"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Card } from "@/components/system/card";
import { TrendChart, type TrendPoint } from "@/components/system/chart";
import { InfoTip } from "@/components/system/info-tip";
import { cn } from "@/lib/utils";

export interface OverviewMetric {
  key: string;
  label: string;
  /** Already formatted: "47", "1,204", "8.1%". "—" when there is no figure. */
  value: string;
  /** "+12%" or "−1.2 pts"; absent with comparison off or nothing to compare with. */
  delta?: { text: string; direction: "up" | "down" | "flat" };
  info?: string;
  /** "%" for a rate: drawn as a line, values shown with one decimal. */
  unit?: "%";
  /** One value per bucket, null where the bucket has not happened yet. */
  current: (number | null)[];
  /** The same for the previous period, bucket for bucket; null with comparison off. */
  previous: (number | null)[] | null;
}

const DAY_TICK = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const DAY_FULL = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const asDate = (key: string) => new Date(`${key.slice(0, 10)}T00:00:00Z`);
const hourOf = (key: string) => `${key.slice(11, 13)}:00`;

/**
 * The top of the Overview: three figures for the period, then a chart of
 * whichever one is selected. Clicking a figure charts it, the way Plausible,
 * Vercel Analytics and PostHog's web analytics lay out the same thing. The
 * previous period sits under the line, dashed, when comparison is on.
 */
export function OverviewTrend({
  metrics,
  buckets,
  prevBuckets,
  hourly,
}: {
  metrics: OverviewMetric[];
  /** Bucket keys (lib/dashboard/date-range.ts): UK dates, or "date HH" when hourly. */
  buckets: string[];
  prevBuckets: string[];
  hourly: boolean;
}) {
  const [selected, setSelected] = useState(metrics[0]?.key);
  const m = metrics.find((x) => x.key === selected) ?? metrics[0];
  if (!m) return null;

  const rows: TrendPoint[] = buckets.map((key, i) => ({
    date: key,
    prevDate: prevBuckets[i] ?? null,
    cur: m.current[i] ?? null,
    prev: m.previous?.[i] ?? null,
  }));
  const tick = (key: string) => (hourly ? hourOf(key) : DAY_TICK.format(asDate(key)));
  const when = (key: string) => (hourly ? `${DAY_FULL.format(asDate(key))}, ${hourOf(key)}` : DAY_FULL.format(asDate(key)));
  const fmt = (v: number | null) => (v == null ? "—" : m.unit === "%" ? `${v.toFixed(1)}%` : v.toLocaleString("en-GB"));

  return (
    <Card className="overflow-hidden">
      <div role="tablist" aria-label="Metric to chart" className="grid grid-cols-3 border-b border-border">
        {metrics.map((x) => {
          const active = x.key === m.key;
          const Arrow = x.delta?.direction === "up" ? TrendingUp : x.delta?.direction === "down" ? TrendingDown : Minus;
          return (
            <div
              key={x.key}
              className={cn(
                "relative min-w-0 border-border transition-colors duration-quick [&:not(:first-child)]:border-l",
                !active && "hover:bg-secondary/40",
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="overview-chart"
                onClick={() => setSelected(x.key)}
                className="block h-full w-full px-3 py-3 text-left focus-ring-solid sm:px-5 sm:py-4"
              >
                <span className={cn("block text-body-sm text-muted-foreground", x.info && "pr-5")}>{x.label}</span>
                <span className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">{x.value}</span>
                  {x.delta && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-body-sm font-medium tabular-nums",
                        x.delta.direction === "up" ? "text-success" : x.delta.direction === "down" ? "text-error" : "text-muted-foreground",
                      )}
                    >
                      <Arrow aria-hidden className="size-3.5" />
                      {x.delta.text}
                    </span>
                  )}
                </span>
              </button>
              {/* Outside the button: a tip inside a tab would be a button in a button. */}
              {x.info && <InfoTip text={x.info} align="end" className="absolute right-2 top-3 sm:right-3 sm:top-3.5" />}
              {active && <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />}
            </div>
          );
        })}
      </div>

      <div id="overview-chart" role="tabpanel" aria-label={m.label} className="p-5">
        <TrendChart
          data={rows}
          height={220}
          unit={m.unit}
          series={[
            { key: "cur", name: m.label, kind: m.unit === "%" ? "line" : "area" },
            ...(m.previous ? [{ key: "prev", name: "Previous period", dashed: true }] : []),
          ]}
          axisLabel={(row) => tick(row.date)}
          tooltipLabel={(row) => when(row.date)}
          tooltipValue={(v, key, row) =>
            key === "prev" && row.prevDate ? `${fmt(v)} (${when(String(row.prevDate))})` : fmt(v)
          }
        />
      </div>
    </Card>
  );
}
