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

/** Where a post's quote button goes, by its main category. */
export function quoteFor(post: Post): { href: string; label: string } {
  switch (post.categories[0]) {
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

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(iso: string): string {
  return DATE.format(new Date(iso));
}
