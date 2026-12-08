import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getPage, getReviews } from "@/lib/content";
import { QUOTE, withSrc } from "@/lib/site";
import { CardGrid, ClosingCta, Coverage, Faq, Hero, ReviewsBand } from "@/components/sections";
import { ScrollReveal } from "@/components/scroll-reveal";

/**
 * The WordPress home (page 14, "All-in-One Installation Services"), rebuilt.
 * Same message and order: Starlink first, then the other services, how it
 * works, where we work, questions. Copy comes from content/pages/home.json
 * where it was kept as written; the service lists below are the ones on the
 * old page, minus "the best prices" (a claim we cannot show).
 */

const SERVICES = [
  {
    title: "Satellite broadband",
    href: "/satellite-broadband/",
    image: "/media/install-roof-profile-1280.webp",
    points: ["Fast internet anywhere in the country", "Speeds between 100 and 450 Mbps", "Supplied and installed within 7 days*", "Aftercare and support"],
  },
  {
    title: "Whole home networking",
    href: "/home-network-installation/",
    image: "/media/wifi-access-point.webp",
    points: ["Whole home Wi-Fi", "Mesh systems and Wi-Fi boosters", "Home network cabling", "Networks ready for smart home kit"],
  },
  {
    title: "Smart security systems",
    href: "/security-systems/",
    image: "/media/ajax-home-outside-1600.webp",
    points: ["Video doorbells", "Indoor and outdoor cameras with remote access", "Smart locks with keyless entry", "Alarms with real-time alerts"],
  },
  {
    title: "Smart home upgrades",
    href: "/home-automation-installers/",
    image: "/media/managed-hero-2000.webp",
    points: ["Smart home installation", "Smart lighting", "Whole-home audio", "Automated blinds and shades"],
  },
];

const SEGMENTS = [
  { title: "Residential", href: "/residential-starlink-installation/", image: "/media/hero-uk-residential.webp" },
  { title: "Commercial", href: "/commercial-starlink-installation/", image: "/media/hero-commercial-rooftop.webp" },
  { title: "Marine", href: "/starlink-installation-for-boats/", image: "/media/hero-marine-aerial.webp" },
  { title: "Vehicles", href: "/starlink-installation-for-cars/", image: "/media/hero-vehicle-coastal-1440.webp" },
];

export default function HomePage() {
  const page = getPage("home");
  const reviews = getReviews();
  const hero = page?.sections.find((s) => s.kind === "hero");
  const faq = page?.sections.find((s) => s.kind === "faq");
  const steps = page?.sections.find((s) => s.kind === "cards");
  const quote = withSrc(QUOTE.residential, "home");

  return (
    <>
      <ScrollReveal />
      <Hero
        eyebrow={hero?.kind === "hero" ? hero.eyebrow : undefined}
        title={hero?.kind === "hero" ? hero.title : "Nationwide Starlink Installers & Network Specialists"}
        note={hero?.kind === "hero" ? hero.note : undefined}
        image="/media/hero-uk-residential.webp"
        quote={quote}
        quoteLabel="Get a quote"
      />

      {/* Proof strip: the one figure the old page stated */}
      <section className="border-b border-border">
        <div className="container mx-auto grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
          {[
            ["3,000+", "Starlink installations"],
            ["7 days", "Supplied and installed, typically"],
            ["Same day", "Quote after a survey"],
            ["UK-wide", "Homes and businesses nationwide"],
          ].map(([big, small]) => (
            <div key={small} className="pr-4">
              <p className="stat-xl text-foreground">{big}</p>
              <p className="mt-2 text-body-sm text-muted-foreground">{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Starlink by situation */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow mb-4">Starlink installation</p>
              <h2 className="h2-section text-balance">Your complete Starlink solution</h2>
              <p className="mt-5 text-lead text-muted-foreground">Expert installation for homes, businesses, boats and vehicles.</p>
            </div>
            <Link href="/install-quote/" className="inline-flex items-center gap-1 text-body-sm font-semibold hover:text-brand-deep">
              How Starlink installation works <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEGMENTS.map((s, i) => (
              <Link
                key={s.title}
                href={s.href}
                data-reveal
                style={{ transitionDelay: `${i * 70}ms` }}
                className="group relative isolate flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-[#0b0b0c] p-6 text-white"
              >
                <Image src={s.image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-panel ease-ds group-hover:scale-[1.04]" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="flex w-full items-center justify-between text-title font-semibold">
                  {s.title} <ArrowRight className="h-5 w-5 transition-transform duration-quick group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Everything else we fit */}
      <section className="bg-secondary py-16 md:py-24">
        <div className="container mx-auto">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow mb-4">Our services</p>
            <h2 className="h2-section text-balance">Future-proofing every home</h2>
            <p className="mt-5 text-lead text-muted-foreground">Comfort, security and efficiency, professionally installed.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {SERVICES.map((s) => (
              <Link key={s.title} href={s.href} data-reveal className="group grid overflow-hidden rounded-2xl border border-border bg-white sm:grid-cols-[2fr_3fr]">
                <div className="relative aspect-[16/10] sm:aspect-auto">
                  <Image src={s.image} alt="" fill sizes="(min-width: 768px) 20vw, 100vw" className="object-cover" />
                </div>
                <div className="p-7">
                  <h3 className="flex items-center justify-between text-title font-semibold">
                    {s.title} <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform duration-quick group-hover:translate-x-1 group-hover:text-brand-deep" />
                  </h3>
                  <ul className="mt-5 space-y-2.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2.5 text-body-sm text-muted-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-caption text-muted-foreground">*Typical lead time once the quote is accepted.</p>
        </div>
      </section>

      <ReviewsBand title="See how we've made a difference" reviews={reviews} />

      {steps?.kind === "cards" && (
        <CardGrid eyebrow="How it works" title="Three steps to your installation" subtitle={steps.subtitle} items={steps.items} />
      )}

      <Coverage
        title="Your trusted installation pros across the UK"
        text="UK-wide installation services, connecting homes and businesses across the United Kingdom with reliable internet."
        quote={quote}
        quoteLabel="Get a quote"
      />

      {faq?.kind === "faq" && <Faq items={faq.items} />}

      <ClosingCta title="Ready to set up your installation?" text="Get in touch for a free consultation with our team." quote={quote} quoteLabel="Get a quote" />
    </>
  );
}
