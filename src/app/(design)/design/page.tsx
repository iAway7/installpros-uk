import Link from "next/link";
import { PageHeader, Rule } from "./_components/docs";
import { SCALES, THEME_TOKENS } from "./_data/tokens";

export default function DesignHome() {
  // Counted from the generated token data, so the numbers follow globals.css.
  const colorTokens = THEME_TOKENS.filter((t) => t.hex || t.productHex).length;
  const landingColors = THEME_TOKENS.filter((t) => t.hex).length;
  const typeSteps = SCALES.find((s) => s.family === "Type scale")?.rows.length ?? 0;

  return (
    <>
      <PageHeader
        title="InstallPros Design System"
        lead="The system behind get.installpros.co.uk: the landing pages and quote forms, and the internal lead dashboard. Every preview here imports the real component and renders it with the real tokens. Some components are built but not yet used on a live screen."
      />

      <section className="mb-16 grid gap-4 sm:grid-cols-3">
        {[
          { n: "2", l: "densities, Product and Editorial" },
          { n: String(colorTokens), l: `colour tokens, ${landingColors} of them on the landing pages` },
          { n: String(typeSteps), l: "type sizes, each with a value per density" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-neutral-200 p-6">
            <div className="text-[34px] font-normal leading-none tracking-[-0.03em]">{s.n}</div>
            <div className="mt-2 text-[14px] text-neutral-500">{s.l}</div>
          </div>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em]">How it fits together</h2>
        <div className="mt-6 space-y-4">
          <Rule>
            <strong>One component library in code.</strong> It lives in <code>components/system</code>. The dashboard
            is built on it. The landing pages share its tokens and render its button and input.
          </Rule>
          <Rule>
            <strong>Two densities.</strong> Product (<code>.theme-product</code>) is the dashboard: 14px body text,
            44px controls. Editorial (<code>.theme-editorial</code>) is the landing pages: 16px body text, 48px
            controls. A component takes its sizes from the density around it, so there is one copy of each.
          </Rule>
          <Rule>
            <strong>Two Figma files, one per half.</strong> The dashboard file holds Product, the landing-page file
            holds Editorial.
          </Rule>
          <Rule>
            <strong>Each component page says where it belongs.</strong> It shows the half the component is part of and
            whether a live screen uses it yet.
          </Rule>
        </div>
      </section>

      <section>
        <h2 className="text-[22px] font-semibold tracking-[-0.02em]">How this is organised</h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Foundations and tokens are the decisions. Components are built from them. The rest is the set of rules that
          keeps both halves consistent.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { href: "/design/foundations/color", t: "Foundations", d: "Colour, type, density, spacing, motion and elevation." },
            { href: "/design/tokens", t: "Design tokens", d: "How a value travels from globals.css into a component." },
            { href: "/design/primitives/button", t: "Components", d: "Button, input, table and the rest, each previewed live." },
            { href: "/design/layout", t: "Layout system", d: "The landing-page container and the dashboard frame." },
            { href: "/design/responsive", t: "Responsive rules", d: "Two layouts on the landing pages, switching at 768px." },
            { href: "/design/accessibility", t: "Accessibility", d: "WCAG 2.1 AA, what is covered and what is not." },
            { href: "/design/conventions/naming", t: "Naming", d: "Token, type style and variant names, in code and in Figma." },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group rounded-xl border border-neutral-200 p-6 transition-colors hover:border-neutral-400"
            >
              <div className="text-[16px] font-semibold">{c.t}</div>
              <div className="mt-1.5 text-[14px] leading-[1.55] text-neutral-500">{c.d}</div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
