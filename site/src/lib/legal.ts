import fs from "node:fs";
import path from "node:path";

/**
 * Legal pages (privacy, terms, modern slavery, support plan terms,
 * certification programme terms), imported word for word from WordPress by
 * scripts/import-wp-legal.py. The text is the client's: change it there and
 * re-run the import, never by hand here.
 */
export interface LegalDoc {
  slug: string;
  path: string;
  title: string;
  seo: { title: string; description: string };
  /** The document's own subtitle, when it has one. */
  intro: string | null;
  /** Version, dates and so on, as the document states them. */
  meta: { label: string; value: string }[];
  /** Certification terms only: the link to sign the SLA and the two banners around it. */
  cta: { href: string; label: string; banners: { title: string; text: string }[] } | null;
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
