import { PageHeader, Section, Mono, Rule } from "../../_components/docs";
import { TypeScale } from "./type-scale";
import { DensityOnly } from "../../_components/density";

export const metadata = { title: "Typography" };

interface Spec {
  name: string;
  role: string;
  size: string;
  weight: string;
  line: string;
  track: string;
  className: string;
  upper?: boolean;
}

/**
 * The ramp. Sizes are written mobile → desktop where they change at 768px;
 * Stat is fluid instead. Rows that have a class of their own in globals.css
 * (.stat-xl, .h1-hero, .h2-section, .h2-form, .eyebrow) render the sample
 * with it, so those specimens are the real thing. The chip numbers are
 * worked out from the same CSS by hand.
 */
const RAMP: Spec[] = [
  { name: "Stat", role: "big stat numbers, .stat-xl, fluid: clamp(36px, 4.2vw, 48px)", size: "36 → 48", weight: "ExtraLight 200", line: "36 → 48", track: "-1.4 → -1.9", className: "stat-xl" },
  { name: "H1", role: "hero headline, .h1-hero", size: "40 → 64", weight: "SemiBold 600", line: "42 → 67", track: "-1.2 → -1.9", className: "h1-hero" },
  { name: "H2", role: "section headings and the CTA heading, .h2-section", size: "32 → 52", weight: "SemiBold 600", line: "34 → 55", track: "-1.1 → -1.8", className: "h2-section" },
  { name: "H3", role: "form-step questions, .h2-form", size: "24 → 32", weight: "Bold 700", line: "26 → 35", track: "-0.7 → -1.0", className: "h2-form" },
  { name: "H4", role: "feature card titles, text-lead font-semibold", size: "18", weight: "SemiBold 600", line: "27", track: "0", className: "text-lead font-semibold" },
  { name: "H4 bold", role: "equipment card titles, text-lg font-bold leading-tight", size: "18", weight: "Bold 700", line: "22.5", track: "0", className: "text-lg font-bold leading-tight" },
  { name: "Body-L", role: "section lead copy", size: "16 → 18", weight: "Regular 400", line: "26 → 29", track: "0", className: "text-[16px] md:text-[18px] leading-[26px] md:leading-[29px]" },
  { name: "Body", role: "default paragraphs", size: "16", weight: "Regular 400", line: "24", track: "0", className: "text-[16px] leading-[24px]" },
  { name: "Body-S", role: "card copy", size: "14", weight: "Regular 400", line: "22", track: "0", className: "text-[14px] leading-[22px]" },
  { name: "Caption", role: "stat labels, legal, microcopy", size: "13", weight: "Regular 400", line: "19.5", track: "0", className: "text-[13px] leading-[19.5px]" },
  { name: "Input", role: "lead form fields", size: "16 → 22", weight: "Regular 400", line: "24 → 33", track: "0", className: "text-[16px] md:text-[22px] leading-[24px] md:leading-[33px]" },
  { name: "Eyebrow", role: "section label, brand red, .eyebrow", size: "12", weight: "SemiBold 600", line: "18", track: "+2.9", className: "eyebrow leading-[18px]", upper: true },
  { name: "Button", role: "the one button label", size: "12", weight: "Bold 700", line: "16", track: "-0.2", className: "text-[12px] font-bold uppercase leading-[16px] tracking-[-0.2px]", upper: true },
];

const SAMPLE = "The quick brown fox jumps over the lazy dog.";

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-1.5 text-[12px]">
      <span className="text-neutral-500">{label}:</span>
      <span className="font-medium text-neutral-900">{value}</span>
    </span>
  );
}

export default function TypographyPage() {
  return (
    <>
      <PageHeader
        title="Typography"
        lead="Two typefaces, one scale. Product (the dashboard) is set in Geist, Editorial (the marketing pages) in Be Vietnam Pro. Every size in the type scale comes from a token, so the switch at the top of the page changes both the face and the numbers."
      />

      <Section
        title="Type scale"
        note="Ten sizes, named by job rather than by number. Product runs each one a step smaller than Editorial, except the size inside form fields."
      >
        <TypeScale />
        <Rule>
          Text inside a form field stays at 16px on touch screens in both densities. Below 16px, iPhones
          zoom the page when the field is tapped. With a mouse, Product fields drop to 14px like the rest
          of the dashboard.
        </Rule>
      </Section>

      <DensityOnly density="editorial">
      <Section
        title="Marketing display sizes"
        note="Editorial only. The large headlines on the landing pages are set one by one, not from the scale: a 64px headline is a decision for one element, not a size anyone else should reach for."
      >
        <Rule>
          H1 to H3 have one class each: <Mono>.h1-hero</Mono>, <Mono>.h2-section</Mono> and{" "}
          <Mono>.h2-form</Mono>. H4 has two: feature cards use <Mono>text-lead font-semibold</Mono>, and
          equipment cards and most cards on the security, CCTV, VoIP, managed and connectivity pages use{" "}
          <Mono>text-lg font-bold leading-tight</Mono>. If a design needs a fifth level, the answer is
          usually a different component, not a new style.
        </Rule>
      </Section>

      <div className="theme-editorial space-y-14">
        {RAMP.map((s) => (
          <div key={s.name}>
            <div className="text-[13px] text-neutral-500">
              {s.name}, {s.role}
            </div>
            <div className={`mt-4 text-neutral-900 ${s.className}`}>{SAMPLE}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Chip label="Weight" value={s.weight} />
              <Chip label="Font size" value={s.size + "px"} />
              <Chip label="Line height" value={s.line + "px"} />
              <Chip label="Letter-spacing" value={s.track + "px"} />
              {s.upper && <Chip label="Case" value="UPPERCASE" />}
            </div>
          </div>
        ))}
      </div>

      <Section title="Weights" note="Four weights, each with a job. Plus one special case.">
        <ul className="space-y-2 text-[15px] leading-[1.7] text-neutral-600">
          <li><Mono>400 Regular</Mono>: everything you read. All body sizes, captions, inputs.</li>
          <li><Mono>500 Medium</Mono>: FAQ questions and short labels in small text.</li>
          <li><Mono>600 SemiBold</Mono>: titles. H1, H2, feature card titles and the eyebrow.</li>
          <li><Mono>700 Bold</Mono>: the button label, the form-step question (H3) and the bold card titles.</li>
          <li><Mono>200 ExtraLight</Mono>: Stat only. Big numbers need the thin stroke to stop looking like a shout.</li>
        </ul>
      </Section>
      </DensityOnly>

      <DensityOnly density="product">
        <Section title="Weights" note="Three weights. The dashboard never shouts: no uppercase buttons, no thin display numbers.">
          <ul className="space-y-2 text-[15px] leading-[1.7] text-neutral-600">
            <li><Mono>400 Regular</Mono>: everything you read, table cells and menu items included.</li>
            <li><Mono>500 Medium</Mono>: table headers, the selected tab, the word in a status pill.</li>
            <li><Mono>600 SemiBold</Mono>: page titles, card titles, form labels, the number on a Stat, and button labels.</li>
          </ul>
        </Section>
      </DensityOnly>
    </>
  );
}
