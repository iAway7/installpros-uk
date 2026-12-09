import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { UkMap } from "@/components/uk-map";
import { ClosingCta, Disclaimer } from "@/components/sections";
import { getPage } from "@/lib/content";
import { NATIONS, REGIONS } from "@/lib/locations";
import { QUOTE, withSrc } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Starlink Installation Locations | Install Pros®" },
  description: "Starlink installation across the UK. Find your city or area in England, Scotland, Wales and Northern Ireland.",
  alternates: { canonical: "/locations/" },
};

export default function LocationsPage() {
  // A place without its page would be a dead link: stop the build instead.
  for (const p of NATIONS.flatMap((n) => n.places)) {
    if (!getPage(p.slug)) throw new Error(`/locations/ links ${p.slug}, which has no page in content/pages`);
  }
  const quote = withSrc(QUOTE.residential, "locations");

  return (
    <>
      <section className="pt-10 md:pt-14">
        <div className="container mx-auto">
          <p className="eyebrow">Locations</p>
          <h1 className="h1-post mt-4 max-w-3xl text-balance">Areas we cover</h1>
          <p className="mt-5 max-w-2xl text-lead text-muted-foreground">We install across England, Scotland, Wales and Northern Ireland.</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container mx-auto">
          <h2 className="h2-form">Starlink installation by city and area</h2>
          <div className="mt-8 space-y-10">
            {NATIONS.map((n) => (
              <div key={n.name}>
                <h3 className="text-title !font-semibold text-foreground">{n.name}</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {n.places.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/${p.slug}/`}
                        className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-border bg-background px-5 py-4 transition-colors duration-quick hover:border-field-hover hover:bg-secondary/60 focus-ring-solid"
                      >
                        <span className="min-w-0">
                          <span className="block text-caption text-muted-foreground">Starlink installation</span>
                          <span className="block text-body font-semibold text-foreground">{p.name}</span>
                        </span>
                        <ArrowRight
                          className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-quick group-hover:translate-x-1 group-hover:text-foreground"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-[#0b0b0c] py-16 text-white md:py-24">
        <div className="container mx-auto grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow mb-4 !text-[#ff6a5f]">UK-wide</p>
            <h2 className="h2-section text-balance">Availability</h2>
            <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {REGIONS.map((r) => (
                <li key={r} className="flex items-start gap-3 text-body text-white/85">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-success-bright" aria-hidden />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <UkMap className="mx-auto w-full max-w-[420px]" />
        </div>
      </section>

      <ClosingCta
        title="Ready to get started?"
        text="Tell us about your property and we'll come back to you with a quote."
        quote={quote}
        quoteLabel="Get a quote"
      />
      <Disclaimer />
    </>
  );
}
