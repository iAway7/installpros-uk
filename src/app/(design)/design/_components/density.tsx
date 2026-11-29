"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usageFor, type Half } from "../_data/usage";

/**
 * Which density a docs page shows. A component page shows the half its
 * component belongs to (see _data/usage.ts), so the dashboard's Table always
 * renders in Product and the landing pages' Note always in Editorial. Pages
 * that explain both halves, the foundations, offer a switch in their header.
 *
 * The switch choice is remembered per browser. Storage can throw (private
 * windows, blocked site data), so every read and write is guarded.
 */
export type Density = "product" | "editorial";

const KEY = "ds-density";

const DensityContext = createContext<{ density: Density; setDensity: (d: Density) => void; half: Half | null }>({
  density: "product",
  setDensity: () => {},
  half: null,
});

const HALF_TO_DENSITY: Record<Exclude<Half, "both">, Density> = { dashboard: "product", landing: "editorial" };

export function DensityProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Density>("product");
  const half = usageFor(usePathname())?.half ?? null;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "product" || saved === "editorial") setChosen(saved);
    } catch {}
  }, []);

  const setDensity = (d: Density) => {
    setChosen(d);
    try {
      localStorage.setItem(KEY, d);
    } catch {}
  };

  // A page tied to one half ignores the switch; "both" and untied pages follow it.
  const density = half && half !== "both" ? HALF_TO_DENSITY[half] : chosen;
  return <DensityContext.Provider value={{ density, setDensity, half }}>{children}</DensityContext.Provider>;
}

export const useDensity = () => useContext(DensityContext);

/** A wrapper that renders its children in the page's density, or in the one passed. */
export function DensityScope({ children, className = "", density: forced }: { children: ReactNode; className?: string; density?: Density }) {
  const { density } = useDensity();
  return <div className={`theme-${forced ?? density} ${className}`}>{children}</div>;
}

const OPTIONS: { value: Density; label: string }[] = [
  { value: "product", label: "Dashboard" },
  { value: "editorial", label: "Landing pages" },
];

/** Two-option segmented control for pages that explain both halves. A radio group, so arrow keys move between the two. */
export function DensityToggle({ className = "" }: { className?: string }) {
  const { density, setDensity } = useDensity();
  return (
    <div role="radiogroup" aria-label="Half shown on this page" className={`inline-flex rounded-lg bg-neutral-100 p-0.5 ${className}`}>
      {OPTIONS.map((o) => {
        const on = density === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => setDensity(o.value)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const next = OPTIONS.find((x) => x.value !== density)!;
                setDensity(next.value);
                (e.currentTarget.parentElement?.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null)?.focus();
              }
            }}
            data-value={o.value}
            className={`rounded-md px-3 py-1 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 ${
              on ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Shows its children only in one density. For sections that exist in one half
 * only, like the landing pages' display headlines.
 */
export function DensityOnly({ density: only, children }: { density: Density; children: ReactNode }) {
  const { density } = useDensity();
  return density === only ? <>{children}</> : null;
}
