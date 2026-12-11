import fs from "node:fs";
import path from "node:path";

/**
 * Legal pages (privacy, terms, modern slavery, support plan terms,
 * certification programme terms, extended warranty, security care plan
 * terms), imported word for word from WordPress by
 * scripts/import-wp-legal.py. The text is the client's: change it there and
 * re-run the import, never by hand here.
 */
export interface LegalOffer {
  name: string;
  /** The figure alone ("£640"); `terms` says what it buys ("+ VAT per month"). */
  price: string;
  terms: string;
  label: string;
  /** The client's own Stripe payment link, as WordPress had it. */
  href: string;
}

export interface LegalDoc {
  slug: string;
  path: string;
  /** The label over the title: "Legal", or the document's own. None on a product page. */
  eyebrow: string | null;
  title: string;
  seo: { title: string; description: string };
  /** The document's own subtitle, when it has one. */
  intro: string | null;
  /** Version, dates and so on, as the document states them. */
  meta: { label: string; value: string }[];
  /** What this page sells, above the terms that govern it. */
  offers: LegalOffer[];
  /** Certification terms only: the link to sign the SLA and the two banners around it. */
  cta: { href: string; label: string; banners: { title: string; text: string }[] } | null;
  /** The title of the terms themselves, where the page title names the product. */
  heading: string | null;
  toc: { id: string; text: string }[];
  html: string;
}

const DIR = path.join(process.cwd(), "content", "legal");

export function legalSlugs(): string[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -5));
}

export function getLegal(slug: string): LegalDoc | null {
  const file = path.join(DIR, `${slug}.json`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as LegalDoc;
}
