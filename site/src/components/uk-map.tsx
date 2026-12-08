import { ukMap, UK_MAP_VIEWBOX } from "@/lib/uk-map";

/** The 232 UK areas, drawn flat. Decorative: the text beside it says the same. */
export function UkMap({ className }: { className?: string }) {
  return (
    <svg viewBox={UK_MAP_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      {Object.entries(ukMap).map(([id, r]) => (
        <path key={id} d={r.dimensions} className="fill-white/[0.14] stroke-[#0b0b0c] [stroke-width:1.2]" />
      ))}
    </svg>
  );
}
