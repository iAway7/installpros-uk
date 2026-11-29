import { PageHeader, Section, Table, Mono, Rule } from "../../_components/docs";
import { DensityScope } from "../../_components/density";

export const metadata = { title: "Spacing & radius" };

/**
 * The radius scale, as tailwind.config.ts defines it. Every key except full
 * is calc(var(--radius) ± n), so the px columns are --radius worked through:
 * 12px in Editorial (:root and .theme-editorial), 10px in Product
 * (.theme-product). full is Tailwind's own 9999px and does not move.
 */
const RADII = [
  { cls: "rounded-xs", formula: "--radius - 8px", editorial: 4, product: 2, use: "Small hit areas inside a field, the checkbox square" },
  { cls: "rounded-sm", formula: "--radius - 4px", editorial: 8, product: 6, use: "Focus outline on inline links and inline buttons" },
  { cls: "rounded-md", formula: "--radius - 2px", editorial: 10, product: 8, use: "Small and icon buttons, small input, textarea, select options" },
  { cls: "rounded-lg", formula: "--radius", editorial: 12, product: 10, use: "Button, Input, Select, FormOption, Choicebox, menus. The base radius" },
  { cls: "rounded-xl", formula: "--radius + 4px", editorial: 16, product: 14, use: "Card with 24px padding, the top of the mobile sheet" },
  { cls: "rounded-2xl", formula: "--radius + 12px", editorial: 24, product: 22, use: "Cards with 32px padding, such as the review card" },
  { cls: "rounded-3xl", formula: "--radius + 28px", editorial: 40, product: 38, use: "Full-width CTA panel" },
  { cls: "rounded-full", formula: "9999px", editorial: 9999, product: 9999, use: "Pills, avatars, radios, switches" },
];

export default function SpacingPage() {
  return (
    <>
      <PageHeader
        title="Spacing & radius"
        lead="The vertical rhythm is one pair of values repeated down the page. Control heights are a four-step ladder, and every radius derives from one number."
      />

      <Section
        title="Vertical rhythm"
        note="Eight of the eleven sections on /install-quote use the same section padding. Anything new should too. The page gutter steps up at 640px, the section padding at 768px."
      >
        <Table
          head={["Context", "Mobile", "Desktop", "Class"]}
          rows={[
            ["Section padding", "64px", "96px", <Mono key="a">py-16 md:py-24</Mono>],
            ["Container content width, at most", "1152px", "1152px", <Mono key="b">container</Mono>],
            ["Container side padding", "16px", "24px", <Mono key="c">container</Mono>],
            ["Grid gap between cards", "16px", "16px", <Mono key="d">gap-4</Mono>],
            ["Card padding", "24px", "24px", <Mono key="e">p-6</Mono>],
            ["Lead form width", "448px", "448px", <Mono key="f">max-w-md</Mono>],
          ]}
        />
      </Section>

      <Section
        title="Control heights"
        note="Four steps, each a token that resolves per density. The same Button is 48px on a landing page and 44px in the dashboard."
      >
        <Table
          head={["Class", "Editorial", "Product", "Used for"]}
          rows={[
            [<Mono key="a">h-control-sm</Mono>, "36px", "36px", "Small button and small input. Below the 44px touch minimum, so only the dashboard uses it"],
            [<Mono key="b">h-control-aux</Mono>, "40px", "40px", "Icon button, copy button, pagination, calendar days, modal action buttons"],
            [<Mono key="c">h-control</Mono>, "48px", "44px", "Default Button, Input and Select"],
            [<Mono key="d">h-control-lg</Mono>, "56px", "48px", "Large Button and Input. The lead form fields use it, so the field is the biggest thing on the step"],
          ]}
        />
        <Rule>
          Product stops at 44px for the default control: on touch, text in a field cannot go below 16px
          without iOS zooming the page, and 16px inside a 40px box is too tight. Square controls take the
          same ladder on the other axis with <Mono>w-control-*</Mono>.
        </Rule>
      </Section>

      <Section title="Radius" note="Shown in the density picked at the top of the page. The table gives both.">
        <DensityScope className="mb-6 flex flex-wrap gap-5">
          {RADII.filter((r) => r.editorial < 100).map((r) => (
            <div key={r.cls} className="w-[128px]">
              <div className={`h-20 border border-neutral-300 bg-neutral-100 ${r.cls}`} />
              <div className="mt-2 font-mono text-[12px] text-neutral-900">{r.cls}</div>
            </div>
          ))}
        </DensityScope>
        <Table
          head={["Class", "Derived from", "Editorial", "Product", "Where it is used"]}
          rows={RADII.map((r) => [
            <Mono key={r.cls}>{r.cls}</Mono>,
            r.formula,
            `${r.editorial}px`,
            `${r.product}px`,
            r.use,
          ])}
        />
        <div className="mt-6">
          <Rule>
            <strong>One number moves the whole scale.</strong> Every step is <Mono>--radius</Mono> plus or
            minus a fixed amount, so cards, fields and buttons in the dashboard are all 2px tighter than
            on the landing pages. A radius written by hand, like <Mono>rounded-[22px]</Mono>, is outside the
            scale and does not follow the density.
          </Rule>
        </div>
      </Section>
    </>
  );
}
