import { PageHeader, Section, Table, Mono, Rule, Code } from "../_components/docs";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <>
      <PageHeader
        title="Accessibility"
        lead="Target is WCAG 2.1 AA. This page records what the system guarantees, and, just as usefully, what it currently does not."
      />

      <Section title="Contrast" note="Landing-page values, measured against the surface each colour actually sits on.">
        <Table
          head={["Pair", "Ratio", "Verdict"]}
          rows={[
            ["--foreground #171717 on white", "17.9:1", "✅ AAA"],
            ["--muted-foreground #666666 on white", "5.7:1", "✅ AA"],
            ["--primary #C70505 on white, and white on it", "6.1:1", "✅ AA"],
            ["--error #DC2828 on white", "4.8:1", "✅ AA"],
            ["--success #157F3C on white", "5.1:1", "✅ AA"],
            ["--brand-soft #FF5C5C on white", "3.0:1", "❌ decorative only, never text"],
          ]}
        />
        <div className="mt-6">
          <Rule>
            <Mono>--brand-soft</Mono> exists for borders and glows. It fails badly as text on light, which is exactly
            why it is named &quot;soft&quot; and not &quot;light&quot;, a name should make the wrong use feel wrong.
          </Rule>
        </div>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          On the dashboard the text neutrals are zinc: <Mono>--muted-foreground</Mono> #71717B is 4.8:1 on white.
        </p>
      </Section>

      <Section title="Focus" note="Two shared utilities, so the indicator is the same shape on every control.">
        <Code>{`.focus-ring        /* soft: fields, calendar cells, tabs */
.focus-ring-solid  /* solid, offset: buttons, cards, small boxes */`}</Code>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          A keyboard user needs the focus indicator to look the same everywhere, or the pattern stops
          being recognisable. So it lives in two utilities in globals.css, not in each component.
        </p>
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          <Mono>.focus-ring</Mono> is a soft ring at 15% for controls that already have their own
          border. <Mono>.focus-ring-solid</Mono> is the full colour with a 2px offset, for controls
          that sit on something, like a filled button, a card or a 20px checkbox, where a soft ring is
          too faint to find. Where the real input is visually hidden, as in the selection cards, the
          card mirrors its focus with <Mono>peer-focus-visible</Mono>.
        </p>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Both draw in <Mono>--selection</Mono> (#171717 on the landing pages, #18181B on the
          dashboard), not brand red. A red ring on a red button is invisible.{" "}
          <Mono>focus-visible</Mono> rather than <Mono>focus</Mono>, so mouse users do not see a ring
          they did not ask for.
        </p>
      </Section>

      <Section title="Forms">
        <ul className="space-y-3 text-[15px] leading-[1.7] text-neutral-600">
          <li>
            <strong className="text-neutral-900">Error is never colour alone.</strong>{" "}
            <Mono>state=&quot;error&quot;</Mono> sets <Mono>aria-invalid</Mono>, the message carries{" "}
            <Mono>role=&quot;alert&quot;</Mono>, and the field points at it with <Mono>aria-describedby</Mono>.
          </li>
          <li>
            <strong className="text-neutral-900">The consent box is never pre-ticked and never blocks.</strong> It is
            an optional marketing opt-in: the form submits whether it is ticked or not, and the choice is recorded with
            the lead.
          </li>
          <li>
            <strong className="text-neutral-900">Selection cards are a native radio group.</strong> Each card wraps a
            real <Mono>&lt;input type=&quot;radio&quot;&gt;</Mono> that shares the question&apos;s name, because every
            question is pick one: arrow keys move between the options, and only one can be checked.
          </li>
        </ul>
      </Section>

      <Section title="Touch targets" note="Landing-page sizes. On the dashboard the default button is 44px and the large input 48px.">
        <Table
          head={["Control", "Height", "Verdict"]}
          rows={[
            ["Button (default)", "48px", "✅"],
            ["Input (lg)", "56px", "✅"],
            ["Consent checkbox", "20px box, 44px+ label row", "✅ via the label"],
            ["Button (sm)", "36px", "⚠️ desktop only"],
          ]}
        />
      </Section>

      <Section title="Motion">
        <p className="max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          <Mono>prefers-reduced-motion: reduce</Mono> collapses every animation and transition to 0.01ms globally and
          disables smooth scrolling. The counting stats and the live speed meters check it individually and render their
          final value straight away.
        </p>
      </Section>

      <Section title="Known gaps" note="Recorded rather than quietly ignored.">
        <ul className="space-y-3 text-[15px] leading-[1.7] text-neutral-600">
          <li>
            On the dashboard charts, <Mono>--chart-1</Mono> (#8EC5FF) is 1.8:1 on white, under the 3:1 a graphic
            needs. It only carries the context series, which always has a legend entry and its values in the tooltip.
          </li>
          <li>
            Trust-bar microcopy runs to 8.5px (&quot;As featured in&quot;). It is decorative, but it is genuinely small.
          </li>
        </ul>
      </Section>
    </>
  );
}
