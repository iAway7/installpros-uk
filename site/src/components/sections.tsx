import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Star } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { WhatsAppIcon } from "./ui/whatsapp-icon";
import { UkMap } from "./uk-map";
import { SITE } from "@/lib/site";
import type { Review } from "@/lib/content";
import { cn } from "@/lib/utils";

/* Shared pieces --------------------------------------------------------- */

export function QuoteButton({ href, label, className }: { href: string; label: string; className?: string }) {
  const external = href.startsWith("http");
  const cls = cn(
    "inline-flex h-control items-center justify-center gap-2 rounded-lg bg-primary px-[18px] text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid",
    className,
  );
  return external ? (
    <a href={href} className={cls}>
      {label} <ArrowRight className="h-4 w-4" />
    </a>
  ) : (
    <Link href={href} className={cls}>
      {label} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export function WhatsAppButton({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <a
      href={SITE.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-control items-center justify-center gap-2 rounded-lg border px-[18px] text-button font-bold uppercase tracking-[-0.2px] transition-colors duration-quick focus-ring-solid",
        tone === "dark" ? "border-white/25 text-white hover:bg-white/10" : "border-border bg-white text-foreground hover:bg-secondary",
        className,
      )}
    >
      <WhatsAppIcon className="h-4 w-4 text-whatsapp" /> WhatsApp us
    </a>
  );
}

function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("eyebrow mb-4", className)}>{children}</p>;
}

/* Hero ------------------------------------------------------------------- */

export function Hero({
  eyebrow,
  title,
  note,
  image,
  quote,
  quoteLabel,
}: {
  eyebrow?: string;
  title: string;
  note?: string;
  image: string;
  quote: string;
  quoteLabel: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#0b0b0c] text-white">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
      <div className="hero-overlay absolute inset-0 -z-10" />
      <div className="container mx-auto flex min-h-[560px] flex-col justify-end pb-14 pt-28 md:min-h-[640px] md:pb-20">
        {eyebrow && <p className="mb-5 text-label font-semibold uppercase tracking-[0.24em] text-white/70">{eyebrow}</p>}
        <h1 className="h1-hero max-w-4xl animate-slide-up text-balance">{title}</h1>
        {note && <p className="mt-6 max-w-xl text-lead text-white/80">{note}</p>}
        <div className="mt-9 flex flex-wrap gap-3">
          <QuoteButton href={quote} label={quoteLabel} />
          <WhatsAppButton tone="dark" />
        </div>
      </div>
    </section>
  );
}

/* Reviews ---------------------------------------------------------------- */

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("h-4 w-4", i < n ? "fill-gold text-gold" : "text-border")} />
      ))}
    </span>
  );
}

export function ReviewsBand({ title, reviews }: { title: string; reviews: Review[] }) {
  const picks = reviews.filter((r) => r.text.length > 90).slice(0, 3);
  if (!picks.length) return null;
  return (
    <section className="border-b border-border bg-secondary py-16 md:py-24">
      <div className="container mx-auto">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Eyebrow>Reviews</Eyebrow>
            <h2 className="h2-section max-w-2xl text-balance">{title}</h2>
          </div>
          <Link href="/customer-reviews/" className="inline-flex items-center gap-1 text-body-sm font-semibold text-foreground hover:text-brand-deep">
            All reviews <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {picks.map((r) => (
            <figure key={r.id} className="flex flex-col rounded-2xl border border-border bg-white p-7">
              <Stars n={r.stars} />
              <blockquote className="mt-5 line-clamp-6 flex-1 text-body leading-relaxed text-foreground">{r.text}</blockquote>
              <figcaption className="mt-6 flex items-center justify-between text-body-sm">
                <span className="font-semibold">{r.consumer_name}</span>
                <a href={r.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                  Trustpilot <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Cards ------------------------------------------------------------------ */

export function CardGrid({
  eyebrow,
  title,
  subtitle,
  items,
  tone = "white",
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  items: { title: string; text: string }[];
  tone?: "white" | "grey";
}) {
  const cols = items.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <section className={cn("py-16 md:py-24", tone === "grey" && "bg-secondary")}>
      <div className="container mx-auto">
        {(title || eyebrow) && (
          <div className="mb-12 max-w-3xl">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && <h2 className="h2-section text-balance">{title}</h2>}
            {subtitle && <p className="mt-5 text-lead text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className={cn("grid gap-4", cols)}>
          {items.map((it, i) => (
            <div key={it.title + i} data-reveal style={{ transitionDelay: `${i * 70}ms` }} className="rounded-2xl border border-border bg-white p-7 md:p-8">
              <span className="text-label font-semibold tabular-nums text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-title font-semibold tracking-[-0.01em]">{it.title}</h3>
              <p className="mt-3 text-body leading-relaxed text-muted-foreground">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Prose ------------------------------------------------------------------ */

export function Prose({ title, subtitle, paragraphs, list }: { title?: string; subtitle?: string; paragraphs: string[]; list?: string[] }) {
  if (!title && !paragraphs.length) return null;
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>{title && <h2 className="h2-section text-balance">{title}</h2>}</div>
        <div className="max-w-2xl">
          {subtitle && <p className="mb-5 text-title font-semibold">{subtitle}</p>}
          {paragraphs.map((p, i) => (
            <p key={i} className="mb-5 whitespace-pre-line text-lead leading-relaxed text-muted-foreground last:mb-0">
              {p}
            </p>
          ))}
          {!!list?.length && (
            <ul className="mt-6 space-y-3">
              {list.map((l) => (
                <li key={l} className="flex gap-3 text-body text-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-success" /> {l}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/* Spotlight -------------------------------------------------------------- */

export function Spotlight({
  eyebrow,
  title,
  text,
  image,
  quote,
  quoteLabel,
  flip,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  image: string;
  quote: string;
  quoteLabel: string;
  flip?: boolean;
}) {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-secondary md:grid-cols-2 md:gap-0">
          <div className={cn("relative aspect-[4/3] md:aspect-auto md:h-full md:min-h-[460px]", flip && "md:order-2")}>
            <Image src={image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="px-6 pb-10 md:px-14 md:py-16">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 className="h2-section text-balance">{title}</h2>
            {text && <p className="mt-5 text-lead leading-relaxed text-muted-foreground">{text}</p>}
            <QuoteButton href={quote} label={quoteLabel} className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* Coverage --------------------------------------------------------------- */

export function Coverage({ title, text, quote, quoteLabel }: { title: string; text?: string; quote: string; quoteLabel: string }) {
  return (
    <section className="overflow-hidden bg-[#0b0b0c] py-16 text-white md:py-24">
      <div className="container mx-auto grid items-center gap-12 md:grid-cols-2">
        <div>
          <Eyebrow className="text-brand-soft">UK-wide</Eyebrow>
          <h2 className="h2-section text-balance">{title}</h2>
          {text && <p className="mt-5 max-w-lg text-lead leading-relaxed text-white/70">{text}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <QuoteButton href={quote} label={quoteLabel} />
            <Link href="/locations/" className="inline-flex h-control items-center rounded-lg border border-white/25 px-[18px] text-button font-bold uppercase text-white hover:bg-white/10">
              Areas we cover
            </Link>
          </div>
        </div>
        <UkMap className="mx-auto w-full max-w-[420px]" />
      </div>
    </section>
  );
}

/* FAQ -------------------------------------------------------------------- */

export function Faq({ title, items }: { title?: string; items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  return (
    <section id="faq" className="scroll-mt-24 py-16 md:py-24">
      <div className="container mx-auto grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <Eyebrow>Questions</Eyebrow>
          <h2 className="h2-section">{title || "FAQs"}</h2>
          <p className="mt-5 max-w-sm text-body text-muted-foreground">
            Anything else? Call {SITE.phone} or message us on WhatsApp.
          </p>
        </div>
        <Accordion type="single" collapsible className="w-full border-t border-border">
          {items.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent className="whitespace-pre-line pb-6">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* Closing CTA ------------------------------------------------------------ */

export function ClosingCta({ title, text, quote, quoteLabel }: { title: string; text?: string; quote: string; quoteLabel: string }) {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-white md:px-16 md:py-20">
          <h2 className="h2-section mx-auto max-w-3xl text-balance">{title}</h2>
          {text && <p className="mx-auto mt-5 max-w-xl text-lead text-white/85">{text}</p>}
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <QuoteButton href={quote} label={quoteLabel} className="bg-white text-primary hover:bg-white/90" />
            <a href={SITE.phoneHref} className="inline-flex h-control items-center rounded-lg border border-white/40 px-[18px] text-button font-bold uppercase text-white hover:bg-white/10">
              Call {SITE.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Disclaimer() {
  return (
    <div className="container mx-auto pb-10">
      <p className="text-center text-caption text-muted-foreground">{SITE.disclaimer}</p>
    </div>
  );
}
