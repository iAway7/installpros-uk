"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Check, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Calendar } from "./calendar";
import { Switch } from "./switch";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import {
  EARLIEST_DATE,
  PRESETS,
  formatSpan,
  rangeSearch,
  ukIsoDate,
  type DateRange,
  type PresetKey,
} from "@/lib/dashboard/date-range";

/**
 * The page's date range, top right: a button that says the range, and a
 * popover with the presets on the left, a calendar for any other span on the
 * right, and the comparison underneath. The layout Stripe, Plausible and
 * Vercel use for the same control.
 *
 * It writes to the URL (lib/dashboard/date-range.ts has the parameters), so a
 * view is a link and the server page re-renders. A preset applies on click; a
 * custom span needs both ends, then Apply.
 */

const local = (iso: string) => new Date(`${iso}T00:00:00`);
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function DateRangePicker({
  range,
  presets,
  compare = true,
}: {
  range: DateRange;
  /** Which presets to offer, in PRESETS order. Defaults to all of them. */
  presets?: PresetKey[];
  /** Offer "Compare with previous period". Off where a page has nothing to compare. */
  compare?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null });

  const go = (next: Parameters<typeof rangeSearch>[1]) => {
    const qs = rangeSearch(new URLSearchParams(params.toString()), next);
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  };

  const onOpenChange = (o: boolean) => {
    if (o) setDraft({ from: local(range.from), to: local(range.to) });
    setOpen(o);
  };

  // First click starts a span, the second closes it; clicking before the
  // start swaps the ends rather than refusing.
  const pick = (d: Date) => {
    if (!draft.from || draft.to) return setDraft({ from: d, to: null });
    setDraft(d < draft.from ? { from: d, to: draft.from } : { from: draft.from, to: d });
  };

  const offered = PRESETS.filter((p) => !presets || presets.includes(p.key));
  const today = ukIsoDate(Date.now());
  const draftText = draft.from
    ? draft.to
      ? formatSpan(toIso(draft.from), toIso(draft.to))
      : `${formatSpan(toIso(draft.from), toIso(draft.from))} – pick the last day`
    : "Pick the first day";

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-busy={pending}
          aria-label={`Date range: ${range.label}`}
          className={cn(
            "flex h-control-sm items-center gap-2 rounded-md border-[length:var(--border-field)] border-field bg-background px-3 text-body-sm text-foreground transition-colors duration-quick hover:border-field-hover focus-visible:border-selection-border focus-ring",
            pending && "opacity-60",
          )}
        >
          <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="font-medium">{range.label}</span>
          {range.key !== "custom" && (
            <span className="hidden text-muted-foreground sm:inline">{formatSpan(range.from, range.to)}</span>
          )}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" collisionPadding={16} className="w-auto max-w-[calc(100vw-2rem)] p-0">
        <div className="flex flex-col sm:flex-row">
          <ul className="grid grid-cols-2 gap-0.5 border-b border-border p-2 sm:w-44 sm:grid-cols-1 sm:content-start sm:border-b-0 sm:border-r">
            {offered.map((p) => {
              const active = p.key === range.key;
              return (
                <li key={p.key}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setOpen(false);
                      if (!active) go({ key: p.key });
                    }}
                    className={cn(
                      "flex h-control-sm w-full items-center justify-between gap-2 rounded-md px-2.5 text-left text-body-sm transition-colors duration-quick focus-ring",
                      active ? "bg-foreground/[0.07] font-medium text-foreground" : "text-foreground hover:bg-secondary",
                    )}
                  >
                    {p.label}
                    {active && <Check className="h-4 w-4 shrink-0" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="p-2">
            <Calendar
              value={draft.to ?? draft.from}
              range={draft}
              onChange={pick}
              minDate={local(EARLIEST_DATE)}
              maxDate={local(today)}
              className="w-[296px] border-0 p-2"
            />
            <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-2">
              <span className="text-label text-muted-foreground" aria-live="polite">{draftText}</span>
              <Button
                size="sm"
                disabled={!draft.from || !draft.to}
                onClick={() => {
                  if (!draft.from || !draft.to) return;
                  setOpen(false);
                  go({ from: toIso(draft.from), to: toIso(draft.to) });
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>

        {compare && (
          <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-border px-4 py-3 text-body-sm">
            <span>
              Compare with previous period
              <span className="block text-label text-muted-foreground">{formatSpan(range.prev.from, range.prev.to)}</span>
            </span>
            <Switch
              checked={range.compare}
              onCheckedChange={(on) => go({ compare: on })}
              aria-label="Compare with previous period"
            />
          </label>
        )}
      </PopoverContent>
    </Popover>
  );
}
