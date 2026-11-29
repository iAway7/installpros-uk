import { PageHeader, Section, Preview, Code, Mono, Rule } from "../../_components/docs";

export const metadata = { title: "Elevation & borders" };

const LAYERS = [
  {
    name: "Resting",
    token: "shadow-sm",
    role: "cards, the selected tab",
    note: "One hairline. Not really an elevation step: it keeps a white surface from disappearing into a white page.",
    cls: "shadow-sm",
  },
  {
    name: "Raised",
    token: "shadow-raised",
    role: "sticky header, carousel arrows",
    note: "Sits on the page and moves over it as you scroll.",
    cls: "shadow-raised",
  },
  {
    name: "Popover",
    token: "shadow-popover",
    role: "dropdowns, menus, combobox",
    note: "The layer that matters. Nothing dims behind these, so the shadow is the only thing separating them from the page underneath.",
    cls: "shadow-popover",
  },
  {
    name: "Overlay",
    token: "shadow-overlay",
    role: "modal, slide-over panel, command palette, mobile nav",
    note: "Cast onto a 40% black scrim, so on screen the scrim does most of the separating and the shadow barely shows.",
    cls: "shadow-overlay",
  },
];

export default function ElevationPage() {
  return (
    <>
      <PageHeader
        title="Elevation & borders"
        lead="Two ways a surface separates from what is behind it: three shadows named by job, and borders that are 1.5px on a text field and 1px everywhere else."
      />

      <Section title="The layers" note="Three named shadows. Resting is Tailwind's own shadow-sm, not a token.">
        <div className="space-y-8">
          {LAYERS.map((l) => (
            <div key={l.name}>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-[15px] font-medium text-neutral-900">{l.name}</span>
                <Mono>{l.token}</Mono>
                <span className="text-[13px] text-neutral-500">{l.role}</span>
              </div>
              <div className="mt-3 rounded-xl bg-neutral-50 p-8">
                <div className={`h-16 w-full max-w-sm rounded-xl border border-neutral-200 bg-white ${l.cls}`} />
              </div>
              <p className="mt-3 max-w-2xl text-[14px] leading-[1.6] text-neutral-500">{l.note}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Why they have names">
        <Rule>
          A shadow is picked by its job, not by eye. A new dropdown takes <Mono>shadow-popover</Mono>,
          so the select, the menu and the combobox, which do the same job, cast the same shadow.
        </Rule>
        <Rule>
          Elevation is not a ladder to climb. Three named layers is the whole set, and a fourth would
          mean the hierarchy is being drawn with shadows instead of layout. If something needs to sit
          above an overlay, that is usually a sign it should replace it.
        </Rule>
      </Section>

      <Section title="Border widths" note="Two widths. 1.5px marks a text field. Everything else, selectable controls included, is 1px.">
        <Preview>
          <div className="flex flex-wrap items-center gap-6">
            <div className="rounded-lg border-[length:var(--border-field)] border-field bg-white px-5 py-3 text-body text-foreground">
              Text field · 1.5px
            </div>
            <div className="rounded-lg border-[length:var(--border-control)] border-border bg-white px-5 py-3 text-body text-foreground">
              Selectable · 1px
            </div>
            <div className="rounded-lg border border-border bg-white px-5 py-3 text-body text-foreground">
              Card · 1px
            </div>
          </div>
        </Preview>
        <Code>{`border-[length:var(--border-field)]     /* text fields */
border-[length:var(--border-control)]   /* radio, checkbox, choicebox */
border                                  /* cards, panels, rules */`}</Code>
        <Rule>
          The arbitrary-value syntax is ugly and deliberate. The natural names (
          <Mono>border-field</Mono>, <Mono>border-input</Mono>) are already colour tokens.
          Registering them as widths too would make Tailwind emit two different rules under one class
          name, and <Mono>border-field</Mono> would mean a colour and a thickness at the same time.
        </Rule>
        <Rule>
          Both widths are shared across the two densities. Product could thin its fields if it ever
          wanted to, but there is no reason to yet, and a difference with no reason is drift.
        </Rule>
      </Section>
    </>
  );
}
