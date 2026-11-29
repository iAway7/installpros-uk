"use client";

import { TrendChart, type TrendPoint } from "@/components/system/chart";

// A client file because tooltipValue is a function, and a server page cannot
// pass a function to a client component.
export function RateChartDemo({ data }: { data: TrendPoint[] }) {
  return (
    <TrendChart
      data={data}
      series={[{ key: "pct", name: "Conversion", kind: "line", dots: true }]}
      unit="%"
      tooltipValue={(v, _k, row) => `${v}%  (${row.leads} leads / ${row.visitors} visitors)`}
    />
  );
}
