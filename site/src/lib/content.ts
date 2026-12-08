import fs from "node:fs";
import path from "node:path";

/**
 * Page content, imported from the WordPress backup by
 * scripts/import-wp-pages.py. One JSON file per page in content/pages, named by
 * its WordPress slug, so every URL of the old site keeps working.
 */

export type Section =
  | { kind: "hero"; title: string; eyebrow: string; note: string }
  | { kind: "reviews"; title: string }
  | { kind: "cards"; title: string; subtitle: string; items: { title: string; text: string }[] }
  | { kind: "prose"; title: string; subtitle: string; paragraphs: string[]; list: string[] }
  | { kind: "spotlight"; eyebrow: string; title: string; text: string }
  | { kind: "coverage"; title: string; text: string }
  | { kind: "faq"; title: string; items: { q: string; a: string }[] }
  | { kind: "related"; title: string }
  | { kind: "cta"; title: string; text: string }
  | { kind: "pricing" | "form" | "other"; blocks: unknown[] };

export interface Page {
  slug: string;
  path: string;
  wpTitle: string;
  seo: { title: string; description: string };
  disclaimer: boolean;
  sections: Section[];
}

const DIR = path.join(process.cwd(), "content", "pages");

export function allSlugs(): string[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -5));
}

export function getPage(slug: string): Page | null {
  const file = path.join(DIR, `${slug}.json`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as Page;
}

export interface Review {
  id: string;
  stars: number;
  title: string;
  text: string;
  consumer_name: string;
  created_at: string;
  link: string;
}

export function getReviews(): Review[] {
  const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "reviews.json"), "utf8")) as Review[];
  return raw.filter((r) => r.stars >= 4);
}
