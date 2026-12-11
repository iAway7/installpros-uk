"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { InstallProsLogo } from "./ui/installpros-logo";
import { notePath } from "@/lib/previous-path";
import { DEFAULT_QUOTE, NAV, SITE, TOP_LINKS, withSrc, type HeaderQuoteGroup } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Sticky white bar with dropdown menus on desktop and a full-screen sheet on
 * phones: the pattern Stripe, Vercel and most service sites use. The menus
 * open on click (and close on Escape, outside click or navigation) so they
 * work the same with a mouse, a keyboard and a touch screen.
 */
export function SiteHeader({ quotes }: { quotes: HeaderQuoteGroup[] }) {
  const pathname = usePathname();
  const quote = quoteFor(pathname, quotes);
  const [open, setOpen] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(null);
    setSheet(false);
    notePath(pathname);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setSheet(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // The sheet only shows below xl, so the page is only locked below xl: if
  // the window grows past it with the sheet open, the page scrolls again.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("max-xl:overflow-hidden", sheet);
    return () => root.classList.remove("max-xl:overflow-hidden");
  }, [sheet]);

  // A link to the page you are on changes no address, so the effect above
  // never runs for it: close the menus on the click itself.
  const closeOnSamePage = (e: React.MouseEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest("a");
    if (link && link.origin === window.location.origin && link.pathname === window.location.pathname) {
      setOpen(null);
      setSheet(false);
    }
  };

  return (
    // Solid white, no backdrop-filter: a backdrop-filter makes the header the
    // containing block for position:fixed, which collapsed the phone menu sheet.
    <header onClick={closeOnSamePage} className="sticky top-0 z-50 border-b border-border bg-white">
      <div ref={navRef} className="container mx-auto flex h-[72px] items-center gap-6">
        <Link href="/" className="flex min-h-[48px] shrink-0 items-center" aria-label="Install Pros, home">
          <InstallProsLogo className="h-auto w-32 text-black md:w-36" />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 xl:flex">
          {NAV.map((group, i) => (
            <div key={group.label} className="relative">
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                className={cn(
                  "flex h-10 items-center gap-1 rounded-md px-3 text-body-sm font-medium text-foreground/80 transition-colors duration-quick hover:bg-secondary hover:text-foreground focus-ring",
                  open === i && "bg-secondary text-foreground",
                )}
              >
                {group.label}
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-quick", open === i && "rotate-180")} />
              </button>
              {open === i && (
                <div className="absolute left-0 top-full z-50 mt-2 w-max max-w-[min(760px,calc(100vw-48px))] rounded-2xl border border-border bg-white p-6 shadow-popover animate-fade-up">
                  <div className="grid grid-cols-3 gap-8">
                    {group.columns.map((col) => (
                      <div key={col.title} className="min-w-[180px]">
                        <p className="mb-3 text-label font-semibold uppercase tracking-[0.12em] text-muted-foreground">{col.title}</p>
                        <ul className="space-y-1">
                          {col.links.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                className="-mx-2 block rounded-md px-2 py-1.5 text-body-sm text-foreground transition-colors duration-quick hover:bg-secondary hover:text-brand-deep focus-ring"
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          {TOP_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex h-10 items-center rounded-md px-3 text-body-sm font-medium text-foreground/80 transition-colors duration-quick hover:bg-secondary hover:text-foreground focus-ring"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:gap-4">
          <a
            href={SITE.phoneHref}
            className="hidden min-h-[48px] items-center gap-2 text-body-sm font-semibold text-foreground transition-colors duration-quick hover:text-brand-deep sm:flex"
          >
            <Phone className="h-4 w-4" />
            <span className="whitespace-nowrap">{SITE.phone}</span>
          </a>
          {quote && (
            <QuoteLink
              href={quote.header}
              className="hidden h-control-sm items-center whitespace-nowrap rounded-md bg-primary px-4 text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid md:inline-flex"
            >
              {quote.label}
            </QuoteLink>
          )}
          <button
            type="button"
            className="flex h-12 w-12 items-center justify-center rounded-md text-foreground hover:bg-secondary focus-ring xl:hidden"
            aria-label={sheet ? "Close menu" : "Open menu"}
            aria-expanded={sheet}
            onClick={() => setSheet(!sheet)}
          >
            {sheet ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {sheet && <MobileSheet quote={quote} />}
    </header>
  );
}

interface Quote {
  label: string;
  header: string;
  menu: string;
}

/**
 * The quote button for this page (see lib/header-quote.ts), tagged with the
 * page and the button so a lead shows where it started. Null where the page
 * should not offer a quote.
 */
function quoteFor(pathname: string, groups: HeaderQuoteGroup[]): Quote | null {
  const parts = pathname.split("/").filter(Boolean);
  const path = parts.join("/");
  const { href, label } = groups.find((g) => g.paths.includes(path)) ?? DEFAULT_QUOTE;
  if (!href) return null;
  const page = parts.join("-") || "home";
  return { label, header: withSrc(href, page, "header"), menu: withSrc(href, page, "menu") };
}

/** The funnel is another site, so a plain link; the contact page is this one. */
function QuoteLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return href.startsWith("http") ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function MobileSheet({ quote }: { quote: Quote | null }) {
  const [section, setSection] = useState<number | null>(0);
  return (
    <div className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-white xl:hidden">
      <div className="container mx-auto pb-32 pt-2">
        {NAV.map((group, i) => (
          <div key={group.label} className="border-b border-border">
            <button
              type="button"
              aria-expanded={section === i}
              onClick={() => setSection(section === i ? null : i)}
              className="flex min-h-[56px] w-full items-center justify-between text-title font-semibold text-foreground"
            >
              {group.label}
              <ChevronDown className={cn("h-5 w-5 transition-transform duration-quick", section === i && "rotate-180")} />
            </button>
            {section === i && (
              <div className="space-y-5 pb-6">
                {group.columns.map((col) => (
                  <div key={col.title}>
                    <p className="mb-1 text-label font-semibold uppercase tracking-[0.12em] text-muted-foreground">{col.title}</p>
                    <ul>
                      {col.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="flex min-h-[44px] items-center text-body text-foreground">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {TOP_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="flex min-h-[56px] items-center border-b border-border text-title font-semibold text-foreground">
            {l.label}
          </Link>
        ))}
        <div className="mt-8 grid gap-3">
          {quote && (
            <QuoteLink href={quote.menu} className="flex h-control items-center justify-center rounded-lg bg-primary text-button font-bold uppercase text-primary-foreground">
              {quote.label}
            </QuoteLink>
          )}
          <a href={SITE.phoneHref} className="flex h-control items-center justify-center gap-2 rounded-lg border border-border text-body font-semibold text-foreground">
            <Phone className="h-4 w-4" /> {SITE.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
