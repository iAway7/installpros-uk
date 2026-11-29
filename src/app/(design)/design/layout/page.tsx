import { PageHeader, Section, Table, Mono, Code, Rule } from "../_components/docs";

export const metadata = { title: "Layout system" };

export default function LayoutPage() {
  return (
    <>
      <PageHeader
        title="Layout system"
        lead="The landing pages use one container width, one vertical rhythm and a few grid patterns. The dashboard has its own frame, at the end of this page."
      />

      <Section title="The container">
        <Code>{`<section className="w-full bg-background py-16 md:py-24">
  <div className="container mx-auto">
    {/* content */}
  </div>
</section>`}</Code>
        <div className="mt-4">
          <Table
            head={["Property", "Value", "Why"]}
            rows={[
              ["Box width", "1200px", "The cap, set in tailwind.config.ts"],
              ["Content width", "1152px", "The 1200px cap minus two 24px gutters"],
              ["Side padding", "16px → 24px", "16 on phones, 24 from sm (640px) up"],
              ["Section padding", "64px → 96px", "py-16 md:py-24"],
            ]}
          />
        </div>
        <div className="mt-6">
          <Rule>
            Bare <Mono>container</Mono> is the rule. Do not add <Mono>max-w-6xl</Mono> to it: that caps the box at
            1152px and leaves 1104px of content, 48px narrower than the hero. Do not add <Mono>px-*</Mono> either, it
            stacks on the gutter instead of replacing it. The FAQ sections are the one deliberate exception:{" "}
            <Mono>container max-w-4xl</Mono> keeps the questions in one column, an 896px box.
          </Rule>
        </div>
      </Section>

      <Section title="Grids" note="The patterns most sections use.">
        <Table
          head={["Pattern", "Code", "Gap", "Used by"]}
          rows={[
            ["Auto-fit cards", <Mono key="a">repeat(auto-fit, minmax(258px, 1fr))</Mono>, "16px", "Feature grid"],
            ["Auto-fit figures", <Mono key="b">repeat(auto-fit, minmax(230px, 1fr))</Mono>, "40px", "Track record stats"],
            ["Fixed columns", <Mono key="c">sm:grid-cols-2 lg:grid-cols-4</Mono>, "20px", "Equipment cards"],
            ["Split", <Mono key="d">md:grid-cols-2</Mono>, "48px → 64px", "Coverage map"],
          ]}
        />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          There is no single gap. Card grids mostly sit between 12 and 24px apart, text blocks and split layouts
          between 32 and 64px. Prefer auto-fit, it degrades on its own without a breakpoint for every count.
        </p>
      </Section>

      <Section title="Section anatomy" note="The order most content sections on the landing pages follow.">
        <Code>{`Eyebrow      12px uppercase, brand red
H2           the claim, 32 → 52px
Lead         one sentence, muted, max ~2 columns wide
Content      cards / grid / media
CTA          optional, centred, primary + outline pair`}</Code>
      </Section>

      <Section title="Stacking and z-index">
        <Table
          head={["Layer", "z-index", "Notes"]}
          rows={[
            ["Header", "50", "Fixed. Hero content adds pt-28 md:pt-36 to clear it."],
            ["Hero content", "20", "Above the photo, its overlay and the trust bar."],
            ["Hero trust bar", "10", "At the foot of the hero, under the hero content."],
            [
              "Autocomplete dropdown",
              "30",
              "Inside the hero content, so it ranks within that layer: above the trust bar, below the header.",
            ],
            ["Skip link (focused)", "100", "Must beat everything."],
          ]}
        />
      </Section>

      <Section title="The dashboard" note="A different frame: a sidebar and a capped content column, not the landing container.">
        <Table
          head={["Property", "Value", "Notes"]}
          rows={[
            ["Sidebar", "240px", "From md (768px) up. Below that the nav opens from the top bar."],
            ["Top bar", "64px", "h-16"],
            ["Content padding", "16px → 32px", "p-4 md:p-8"],
            ["Content width", "1152px", <span key="a"><Mono>max-w-6xl</Mono>, centred. Overview, Leads, Map, Targets, Funnel.</span>],
            ["Settings width", "896px", <span key="b"><Mono>max-w-4xl</Mono>, centred. A single column of forms.</span>],
          ]}
        />
      </Section>
    </>
  );
}
