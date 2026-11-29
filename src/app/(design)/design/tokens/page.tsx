import { PageHeader, Section, Table, Mono, Code, Rule } from "../_components/docs";
import { THEME_TOKENS } from "../_data/tokens";

export const metadata = { title: "Token architecture" };

export default function TokensPage() {
  return (
    <>
      <PageHeader
        title="Design tokens"
        lead="Foundations are the decisions. Tokens are how those decisions reach a component. This page is about the plumbing, where a token lives, what it is allowed to be named, and how a value gets from globals.css into a button."
      />

      <Section title="Three layers" note="All three live in globals.css. The two densities override what they need.">
        <Table
          head={["Layer", "Lives in", "Example", "Who may use it"]}
          rows={[
            ["Primitive", <Mono key="a">:root</Mono>, "--red-600 = #C70505", "Semantic tokens. Never a component."],
            [
              "Semantic",
              <span key="b">
                <Mono>:root</Mono>, overridden in <Mono>.theme-product</Mono> and <Mono>.theme-editorial</Mono>
              </span>,
              "--primary: brand red on the landing pages, near-black on the dashboard",
              "Components, via Tailwind classes.",
            ],
            [
              "Component",
              <span key="c">
                <Mono>:root</Mono>, overridden in <Mono>.theme-product</Mono>
              </span>,
              "--button-case: uppercase on the landing pages, as typed on the dashboard",
              "Whatever draws a button: the Button component and links styled as one.",
            ],
          ]}
        />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Primitives are the raw ramps (<Mono>--gray-*</Mono>, <Mono>--red-*</Mono>, <Mono>--zinc-*</Mono> and the
          rest). They carry no meaning, so semantic tokens alias them, as in <Mono>--primary: var(--red-600)</Mono>, and
          nothing outside globals.css reads them directly.
        </p>
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          The shadcn names (<Mono>--background</Mono>, <Mono>--primary</Mono>, <Mono>--border</Mono> and the rest) have
          a default in <Mono>:root</Mono> that a density can override. The system&apos;s own names, such as{" "}
          <Mono>--selection</Mono>, <Mono>--field</Mono> and <Mono>--error</Mono>, are declared in the two density
          blocks only. <Mono>--sidebar</Mono> exists only in <Mono>.theme-product</Mono>, and the hero overlays only in{" "}
          <Mono>.theme-editorial</Mono>.
        </p>
      </Section>

      <Section title="Format" note="HSL triplets without the wrapper, so Tailwind can apply opacity modifiers.">
        <Code>{`/* globals.css */
:root {
  --red-600: 0 95.1% 40%;       /* NOT hsl(0 95.1% 40%) */
  --primary: var(--red-600);
}

/* tailwind.config.ts */
primary: "hsl(var(--primary))"

/* component */
className="bg-primary/10"   /* the /10 only works because of the format */`}</Code>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          A hex value in the variable would read better in DevTools but would break every <Mono>/40</Mono> and{" "}
          <Mono>/25</Mono> in the codebase. The card backgrounds, the icon chips and the button borders all depend on it.
        </p>
      </Section>

      <Section title="Naming" note="shadcn convention, kept on purpose.">
        <Rule>
          <Mono>--primary</Mono> is the <strong>brand colour</strong>, not the primary text colour: red on the landing
          pages, near-black on the dashboard. This is the opposite of what some design systems mean by the word, and it
          is the single most common mistake when copying tokens in from elsewhere. Text is <Mono>--foreground</Mono>{" "}
          and <Mono>--muted-foreground</Mono>.
        </Rule>
      </Section>

      <Section title="Generated, not typed" note="This site reads the theme rather than describing it.">
        <Code>{`npm run tokens   # node scripts/extract-tokens.mjs`}</Code>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Reads <Mono>:root</Mono>, <Mono>.theme-product</Mono> and <Mono>.theme-editorial</Mono>, resolves each token
          to hex in both densities and writes <Mono>_data/tokens.ts</Mono>. Every build runs it first. There are
          currently <strong>{THEME_TOKENS.length} semantic tokens</strong>. Of those,{" "}
          {THEME_TOKENS.filter((t) => t.productHex).length} are colours on the dashboard and{" "}
          {THEME_TOKENS.filter((t) => t.hex).length} on the landing pages.
        </p>
      </Section>

      <Section title="Adding a token">
        <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-[1.7] text-neutral-600">
          <li>
            Declare it in globals.css, pointing at a primitive, with a comment saying what it is for. Put it in{" "}
            <Mono>:root</Mono> when both halves share the value, and in <Mono>.theme-product</Mono> (dashboard) or{" "}
            <Mono>.theme-editorial</Mono> (landing pages) where a half needs its own.
          </li>
          <li>Register it in <Mono>tailwind.config.ts</Mono> under <Mono>colors</Mono> so a utility class exists.</li>
          <li>Run the extractor so this site picks it up.</li>
          <li>
            Add the matching variable to the Figma file of each half that uses it: the dashboard file, the landing-page
            file, or both when the token exists in both densities. Name it in Figma&apos;s group syntax (
            <Mono>brand/hover</Mono> for <Mono>--brand-hover</Mono>) and set its code syntax to{" "}
            <Mono>var(--your-token)</Mono>.
          </li>
        </ol>
        <div className="mt-6">
          <Rule>
            If you find yourself adding a token for one component, you probably want a hardcoded value in that component
            instead, and if you want a hardcoded value, you probably want a token. The test: would a second component
            ever reasonably use it?
          </Rule>
        </div>
      </Section>
    </>
  );
}
