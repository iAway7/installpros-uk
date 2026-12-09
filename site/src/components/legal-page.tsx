import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { LegalDoc } from "@/lib/legal";
import { cn } from "@/lib/utils";
import { Toc } from "./blog";

/** The certification terms ask engineers to sign the SLA, before and after the text. */
function SlaBanner({ href, label, title, text, className }: { href: string; label: string; title: string; text: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-5 rounded-3xl border border-border bg-secondary p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8", className)}>
      <div className="max-w-xl">
        <p className="text-title font-semibold text-foreground">{title}</p>
        <p className="mt-1.5 text-body text-muted-foreground">{text}</p>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-control shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-[18px] text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid"
      >
        {label} <ArrowUpRight className="h-4 w-4" aria-hidden />
        <span className="sr-only">(opens DocuSign in a new tab)</span>
      </a>
    </div>
  );
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  const hasToc = doc.toc.length >= 3;
  const [before, after] = doc.cta?.banners ?? [];
  return (
    <article>
      <header className="pt-10 md:pt-14">
        <div className="container mx-auto">
          <p className="eyebrow">Legal</p>
          <h1 className="h1-post mt-4 max-w-4xl text-balance">{doc.title}</h1>
          {doc.intro && <p className="mt-5 max-w-2xl text-lead text-muted-foreground">{doc.intro}</p>}
          {doc.meta.length > 0 && (
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-body-sm">
              {doc.meta.map((m) => (
                <div key={m.label}>
                  <dt className="text-muted-foreground">{m.label}</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {doc.cta && before && <SlaBanner href={doc.cta.href} label={doc.cta.label} {...before} className="mt-8 md:mt-10" />}
        </div>
      </header>
      <div className="container mx-auto py-10 md:py-14">
        <div className={cn("grid gap-10", hasToc && "lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16")}>
          <div className="min-w-0">
            {hasToc && (
              <details className="group mb-8 rounded-2xl border border-border px-5 lg:hidden">
                <summary className="flex h-control cursor-pointer list-none items-center justify-between text-body font-semibold [&::-webkit-details-marker]:hidden">
                  On this page
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-quick group-open:rotate-180" aria-hidden />
                </summary>
                <div className="pb-5">
                  <Toc items={doc.toc} />
                </div>
              </details>
            )}
            <div className="post-body legal-body" dangerouslySetInnerHTML={{ __html: doc.html }} />
            {doc.cta && after && <SlaBanner href={doc.cta.href} label={doc.cta.label} {...after} className="mt-12 max-w-[68ch]" />}
          </div>
          {hasToc && (
            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto border-l border-border pl-6">
                <p className="mb-4 text-label font-semibold uppercase tracking-[0.12em] text-foreground">On this page</p>
                <Toc items={doc.toc} />
              </nav>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
}
