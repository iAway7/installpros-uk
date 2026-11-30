"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usageFor, HALF_LABEL } from "../_data/usage";
import { DensityToggle, DensityScope, useDensity } from "./density";

/**
 * The line under every page title that says which density the component ships
 * in and whether a live screen uses it. Foundation pages explain both
 * densities, so they get the switch instead.
 */
export function PageMeta() {
  const path = usePathname();
  const usage = usageFor(path);

  if (path?.startsWith("/design/foundations")) {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3 text-[14px] text-neutral-500">
        <span>Showing</span>
        <DensityToggle />
      </div>
    );
  }
  if (!usage) return null;

  return (
    <dl className="mt-6 grid max-w-2xl gap-x-6 gap-y-1 text-[14px] leading-[1.6] sm:grid-cols-[auto_1fr]">
      <dt className="text-neutral-400">Density</dt>
      <dd className="text-neutral-700">{HALF_LABEL[usage.half]}</dd>
      <dt className="text-neutral-400">In production</dt>
      <dd className="text-neutral-700">{usage.usedIn ?? "Built and documented, not used on a live screen yet."}</dd>
    </dl>
  );
}

/**
 * The box around a live preview. When the component ships in both densities
 * it renders the same preview twice, once per density, so the difference is
 * the only thing that changes.
 */
export function PreviewBoxes({ box, children }: { box: string; children: ReactNode }) {
  const { half } = useDensity();
  if (half !== "both") return <DensityScope className={box}>{children}</DensityScope>;
  return (
    <div className="grid min-w-0 gap-3">
      {(["product", "editorial"] as const).map((d) => (
        <div key={d} className="min-w-0">
          <div className="mb-2 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-400">
            {d === "product" ? "Product" : "Editorial"}
          </div>
          <DensityScope density={d} className={box}>
            {children}
          </DensityScope>
        </div>
      ))}
    </div>
  );
}
