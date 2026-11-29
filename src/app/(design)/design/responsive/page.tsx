import { PageHeader, Section, Table, Mono, Rule, Code } from "../_components/docs";

export const metadata = { title: "Responsive rules" };

export default function ResponsivePage() {
  return (
    <>
      <PageHeader
        title="Responsive rules"
        lead="The landing pages have two layouts, not five. Everything meaningful happens at 768px, sm and lg make small adjustments, and xl is rare."
      />

      <Section title="Breakpoints in real use">
        <Table
          head={["Prefix", "Width", "What it is for"]}
          rows={[
            [<Mono key="a">sm</Mono>, "640px", "Showing an icon, splitting a 1-col grid into 2, the gutter going from 16 to 24px"],
            [<Mono key="b">md</Mono>, "768px", "The real layout switch. Type scale, columns, hero. By far the most used."],
            [<Mono key="c">lg</Mono>, "1024px", "Third card column, wider padding"],
            [<Mono key="d">xl</Mono>, "1280px", "Rare: a few wide layouts on the security pages. The container stops growing at 1200px."],
          ]}
        />
        <div className="mt-6">
          <Rule>
            <strong>Design at 375 and 1440.</strong> Those are the two states worth mocking. If a design needs a third,
            it usually means the content is fighting the grid rather than the grid being wrong.
          </Rule>
        </div>
      </Section>

      <Section title="What changes at 768px">
        <Table
          head={["Thing", "Mobile", "Desktop"]}
          rows={[
            ["H1", "40px", "64px"],
            ["H2", "32px", "52px"],
            ["Section padding", "64px", "96px"],
            ["Hero height", "88svh", "100svh"],
            ["Hero overlay", "Darker (60/70/85%)", "Lighter (55/65/82%)"],
            ["Before/after", "One column, before on top", "Two columns, side by side"],
            ["Card grid", "1 column", "2–4 columns"],
          ]}
        />
      </Section>

      <Section title="Mobile-specific decisions" note="Places where the desktop design does not survive a translation.">
        <ul className="space-y-4 text-[15px] leading-[1.7] text-neutral-600">
          <li>
            <strong className="text-neutral-900">Before/after stacks.</strong> It is a plain CSS grid: one column
            below md, before on top, which is also the order the story reads in, and two columns from md up. The
            server and the browser render the same layout, so nothing shifts on load.
          </li>
          <li>
            <strong className="text-neutral-900">Carousel arrows move under the cards below 640px.</strong> The side
            arrows sit on the card edge, which a phone cannot spare. Below sm they hide, and a row of arrows with a
            counter or dots sits under the carousel instead. Swipe works through native scroll-snap.
          </li>
          <li>
            <strong className="text-neutral-900">The hero is 88svh on phones.</strong> The trust bar sits at the
            bottom of the hero, and at 100svh a tall phone shows a band of empty photo above it.
          </li>
        </ul>
      </Section>

      <Section title="Viewport height">
        <Code>{`min-h-[88svh] md:min-h-[100svh]   /* not min-h-screen */`}</Code>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          <Mono>100vh</Mono> on mobile includes the browser chrome, so a full-height hero measures taller than the
          screen and pushes its own trust bar out of view on load. <Mono>svh</Mono> measures the small viewport, what is
          actually visible.
        </p>
      </Section>
    </>
  );
}
