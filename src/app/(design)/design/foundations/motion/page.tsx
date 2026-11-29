import { PageHeader, Section, Table, Mono, Code, Rule } from "../../_components/docs";

export const metadata = { title: "Motion" };

export default function MotionPage() {
  return (
    <>
      <PageHeader
        title="Motion"
        lead="One easing curve for movement and three named durations. Motion here is meant to be felt rather than watched: every value is slow enough to read as deliberate and short enough to stay out of the way."
      />

      <Section
        title="The curve"
        note="One custom curve, for anything that moves or resizes. Colour fades do not use it."
      >
        <Code>{`/* .theme-editorial only */
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);

/* Moves or resizes: Tailwind ease-ds */
<div className="transition-all duration-card ease-ds" />

/* Colour only: Tailwind's default curve, no ease-ds */
<a className="transition-colors duration-quick" />`}</Code>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          It front-loads most of the movement and settles gently. The plain CSS <Mono>ease-out</Mono> is
          flatter and makes the same duration feel sluggish. A 200ms colour fade barely shows a curve, so
          colour transitions go without one.
        </p>
        <Rule>
          <Mono>--ease-out</Mono> is defined in <Mono>.theme-editorial</Mono> and nowhere else. In the
          dashboard <Mono>ease-ds</Mono> has no value to read, so those transitions run on the
          browser&apos;s default, <Mono>ease</Mono>.
        </Rule>
      </Section>

      <Section title="Durations" note="Three tokens, the same in both densities.">
        <Table
          head={["Token", "Tailwind", "Value", "Applies to"]}
          rows={[
            [<Mono key="a">--motion-quick</Mono>, <Mono key="a2">duration-quick</Mono>, "200ms", "Colour and small state changes: hovers, links, focus, buttons, fields"],
            [<Mono key="b">--motion-card</Mono>, <Mono key="b2">duration-card</Mono>, "450ms", "Card lift, and the header solidifying on scroll"],
            [<Mono key="c">--motion-panel</Mono>, <Mono key="c2">duration-panel</Mono>, "550ms", "The plus on an FAQ row turning"],
          ]}
        />
        <Rule>
          The FAQ accordion opens and closes over 0.55s on <Mono>--ease-out</Mono> in Editorial. That is
          written in <Mono>globals.css</Mono> as a number, not read from <Mono>--motion-panel</Mono>. In
          Product the accordion runs Tailwind&apos;s own 0.2s <Mono>ease-out</Mono>.
        </Rule>
      </Section>

      <Section title="Entrances" note="Editorial only. These are classes and attributes, not tokens.">
        <Table
          head={["What", "Where", "Timing"]}
          rows={[
            [<Mono key="a">animate-slide-up</Mono>, "Hero badge, headline, copy and form. Rises 30px without fading, so the headline still counts as painted for LCP", "0.95s, --ease-out"],
            [<Mono key="b">animate-fade-in-up</Mono>, "Coverage map and availability sections. Fades and rises 30px", "0.95s, --ease-out"],
            [<Mono key="c">slideIn* / slideOut*</Mono>, "Lead form steps sliding 20px in and out", "0.3s, plain ease-out"],
            [<Mono key="d">data-reveal</Mono>, "Blocks that fade and rise 18px as they scroll into view, on the 4G/5G, digital landline and managed pages", "Opacity 0.6s, movement 0.7s, --ease-out"],
          ]}
        />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          <Mono>data-reveal</Mono> needs <Mono>&lt;ScrollReveal /&gt;</Mono> on the page. Blocks are only
          hidden once that script has run and only for people who have not asked for reduced motion, so
          nothing is stuck invisible. Stagger a row with an inline <Mono>transitionDelay</Mono>.
        </p>
      </Section>

      <Section title="Card hover" note="Hover the card. Feature, sector and equipment cards on the landing pages lift like this.">
        <div className="theme-editorial">
          <div className="w-[300px] rounded-xl border border-border bg-secondary/40 p-6 transition-all duration-card ease-ds hover:-translate-y-[5px] hover:border-brand-soft/35">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/[0.06] text-brand-icon">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="8" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </div>
            <h3 className="mt-4 text-lead font-semibold text-foreground">Optimal Signal Placement</h3>
            <p className="mt-2 text-body-sm leading-[1.4] text-muted-foreground">
              Obstruction scanning finds the perfect line of sight before we drill.
            </p>
          </div>
        </div>
        <Code>{`className="transition-all duration-card ease-ds
           hover:-translate-y-[5px] hover:border-brand-soft/35"`}</Code>
      </Section>

      <Section title="Reduced motion">
        <p className="max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          <Mono>prefers-reduced-motion: reduce</Mono> is honoured globally: animations and transitions
          collapse to 0.01ms, and smooth scrolling turns off. The scroll reveal and the hero marquee do not
          run at all. The counting stat numbers check it too and show their final value at once, and the
          before/after meters stay still.
        </p>
      </Section>
    </>
  );
}
