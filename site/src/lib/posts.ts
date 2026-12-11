import fs from "node:fs";
import path from "node:path";
import { QUOTE } from "./site";

/**
 * Blog posts, imported from the WordPress backup by scripts/import-wp-posts.py.
 * One JSON file per post in content/posts, named by its WordPress slug: posts
 * live at /<slug>/ like the pages, so every old URL keeps working.
 */

export interface Post {
  slug: string;
  path: string;
  title: string;
  seo: { title: string; description: string };
  excerpt: string;
  date: string;
  modified: string;
  categories: string[];
  image: { src: string; width: number; height: number; alt: string } | null;
  readingMinutes: number;
  toc: { id: string; text: string }[];
  html: string;
}

export interface Category {
  slug: string;
  name: string;
  count: number;
}

const DIR = path.join(process.cwd(), "content", "posts");

let cache: Post[] | null = null;

/** Newest first. */
export function allPosts(): Post[] {
  if (!cache) {
    cache = fs
      .readdirSync(DIR)
      .filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Post)
      .sort((a, b) => b.date.localeCompare(a.date));
    // A renamed or removed post must not fall back to its category's form unnoticed.
    const slugs = new Set(cache.map((p) => p.slug));
    const stale = Object.keys(POST_QUOTES).filter((slug) => !slugs.has(slug));
    if (stale.length) throw new Error(`POST_QUOTES names posts that do not exist: ${stale.join(", ")}`);
  }
  return cache;
}

export function getPost(slug: string): Post | null {
  return allPosts().find((p) => p.slug === slug) ?? null;
}

export function categories(): Category[] {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "categories.json"), "utf8")) as Category[];
}

export function category(slug: string): Category | null {
  return categories().find((c) => c.slug === slug) ?? null;
}

export function postsIn(slug: string): Post[] {
  return allPosts().filter((p) => p.categories.includes(slug));
}

/** Up to n posts that share the post's main category, then the newest others. */
export function relatedTo(post: Post, n = 3): Post[] {
  const others = allPosts().filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.categories[0] === post.categories[0]);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, n);
}

export interface Quote {
  href: string;
  label: string;
}

/** Where the quote button goes for a blog category: its posts, and the header on its page. */
export function quoteForCategory(slug: string): Quote {
  switch (slug) {
    case "starlink":
      return { href: QUOTE.residential, label: "Get a quote" };
    case "home-security":
      return { href: QUOTE.ajax, label: "Get a quote" };
    case "business-security":
      return { href: QUOTE.cctv, label: "Get a quote" };
    case "project-kuiper":
      return { href: QUOTE.contact, label: "Ask about Leo" };
    default:
      return { href: QUOTE.contact, label: "Talk to us" };
  }
}

const BOATS: Quote = { href: QUOTE.marine, label: "Get a quote" };
const BUSINESS: Quote = { href: QUOTE.commercial, label: "Get a quote" };
const TALK: Quote = { href: QUOTE.contact, label: "Talk to us" };

/**
 * Posts whose category would send readers to the wrong form. The funnel's
 * Starlink form is for homes only (it does not ask what is being installed),
 * so the Starlink posts about boats and businesses name their own.
 */
const POST_QUOTES: Record<string, Quote> = {
  "can-starlink-be-used-on-a-yacht": BOATS,
  "how-to-get-internet-at-sea-starlink-maritime-explained": BOATS,
  "is-starlink-suitable-for-boats": BOATS,
  "can-one-starlink-connection-serve-multiple-units-or-a-site-office-and-when-shouldnt-it": BUSINESS,
  "industries-benefiting-most-from-starlink-in-the-uk": BUSINESS,
  "starlink-for-construction-sites-getting-connectivity-up-before-the-rest-of-the-infrastructure": BUSINESS,
  "starlink-for-events-temporary-high-speed-internet-without-the-cabling-headache": BUSINESS,
  "starlink-for-uk-healthcare-settings-connectivity-for-gp-surgeries-clinics-and-care-homes": BUSINESS,
  "the-business-case-for-starlink-roi-for-rural-and-semi-rural-companies": BUSINESS,
  // About Wi-Fi in business premises, which has no form of its own.
  "the-complete-guide-to-commercial-wi-fi-installation-what-uk-businesses-need-to-know": TALK,
  // Filed under business security in WordPress, but it is about screens.
  "what-is-digital-signage-and-how-does-it-work": TALK,
  // Filed under home security in WordPress, but it is about smart home tech in general.
  "how-smart-home-tech-can-help-elderly-or-disabled-residents-live-independently": TALK,
};

/** Where a post's quote button goes: by its main category, unless the post is listed above. */
export function quoteFor(post: Post): Quote {
  return POST_QUOTES[post.slug] ?? quoteForCategory(post.categories[0]);
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(iso: string): string {
  return DATE.format(new Date(iso));
}
