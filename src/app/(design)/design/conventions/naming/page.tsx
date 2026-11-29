import { PageHeader, Section, Table, Mono, Rule } from "../../_components/docs";

export const metadata = { title: "Naming" };

export default function NamingPage() {
  return (
    <>
      <PageHeader
        title="Naming convention"
        lead="Names are the cheapest documentation there is. Code and both Figma files use the same words for the same things, each in its own syntax."
      />

      <Section title="Tokens" note="Named by role. Code uses --kebab-case, Figma groups with a slash.">
        <Table
          head={["Pattern", "Example", "Note"]}
          rows={[
            ["Primitive", <Mono key="a">--red-600</Mono>, "Ramp position. Never referenced by a component."],
            ["Semantic colour", <Mono key="b">--brand-hover</Mono>, "What it does, not what it looks like."],
            ["Figma semantic", <Mono key="c">brand/hover</Mono>, "Same concept, Figma's grouping syntax."],
            ["Spacing (Figma only)", <Mono key="d">space/24</Mono>, "Named by px. Code uses Tailwind's own spacing scale."],
            ["Radius", <Mono key="e">radius/xl</Mono>, "Tailwind's steps. In code they all derive from one --radius."],
          ]}
        />
        <div className="mt-6">
          <Rule>
            Name by role, not appearance. <Mono>--brand-hover</Mono> survives the brand turning blue;{" "}
            <Mono>--dark-red</Mono> does not. The one exception is the primitive ramp, whose whole job is to describe
            appearance.
          </Rule>
        </div>
      </Section>

      <Section title="Type styles" note="Grouped by job in Figma. Each group maps to one kind of class in code.">
        <Table
          head={["Figma group", "Examples", "In code"]}
          rows={[
            [
              <Mono key="a">Scale/*</Mono>,
              "Scale/Body, Scale/Caption, Scale/Lead",
              <span key="a2">
                <Mono>text-body</Mono>, <Mono>text-caption</Mono>, <Mono>text-lead</Mono>. One set of names, a value per
                density.
              </span>,
            ],
            [
              <Mono key="b">Display/*</Mono>,
              "Display/H1 Hero, Display/H2 Section, Display/H2 Form, Display/Eyebrow",
              <span key="b2">
                <Mono>.h1-hero</Mono>, <Mono>.h2-section</Mono>, <Mono>.h2-form</Mono>, <Mono>.eyebrow</Mono>. Landing
                pages only.
              </span>,
            ],
            [
              <Mono key="c">Button/Label</Mono>,
              "Button/Label",
              <span key="c2">
                <Mono>text-button</Mono>. Uppercase on the landing pages, as typed on the dashboard.
              </span>,
            ],
          ]}
        />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          There are two H2 styles, and they do different jobs. <Mono>.h2-section</Mono> heads a page section: 32px,
          52px from 768px, weight 600. <Mono>.h2-form</Mono> heads a quote form step: 24px, 32px from 768px, weight 700.
        </p>
      </Section>

      <Section title="Components">
        <Table
          head={["Thing", "Convention", "Example"]}
          rows={[
            ["Component", "PascalCase", <Mono key="a">Button</Mono>],
            ["File", "kebab-case", <Mono key="b">button.tsx</Mono>],
            ["Section component", "PascalCase + Section", <Mono key="c">CoverageSection</Mono>],
            ["Figma variant", "Property=Value", <Mono key="d">Variant=Primary, Size=default</Mono>],
            ["Boolean prop", "no is/has prefix", <Mono key="e">selected</Mono>, ],
          ]}
        />
      </Section>

      <Section title="Variant vocabulary" note="The Button's axes, in code and in Figma.">
        <Table
          head={["Axis", "Code", "Figma"]}
          rows={[
            [
              "Variant",
              "default · secondary · outline · ghost · link",
              "Primary · Secondary · Outline · Ghost · Link",
            ],
            ["Size", "default · sm · lg · icon · icon-sm · inline", "sm · default · lg · inline"],
            ["State", "Not a prop: hover and focus come from CSS, disabled from the attribute", "Default · Hover · Disabled"],
          ]}
        />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Code&apos;s <Mono>default</Mono> variant is Figma&apos;s Primary. <Mono>icon</Mono> and <Mono>icon-sm</Mono>{" "}
          are code-only sizes, for square icon buttons.
        </p>
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Some components also take a <Mono>tone</Mono> prop, <Mono>light</Mono> or <Mono>dark</Mono>. It does not
          mean the component is dark, it means the surface underneath is. <Mono>tone=&quot;dark&quot;</Mono> gives you
          a white checkbox.
        </p>
      </Section>
    </>
  );
}
