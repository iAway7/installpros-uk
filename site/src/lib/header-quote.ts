import { allSlugs } from "./content";
import { AFTER_PAYMENT, familyFor } from "./families";
import { allPosts, categories, quoteFor, quoteForCategory } from "./posts";
import { DEFAULT_QUOTE, type HeaderQuoteGroup } from "./site";
import { THANK_YOU } from "./thank-you";

let cache: HeaderQuoteGroup[] | null = null;

/**
 * Where the header's quote button goes on each page: the same place as that
 * page's own buttons, so the two can never disagree. Worked out here, on the
 * server, because a post's destination depends on its category and the header
 * only knows the address. Pages that use the default are left out, which keeps
 * what is sent to the browser small.
 */
export function headerQuoteGroups(): HeaderQuoteGroup[] {
  if (cache) return cache;
  const groups = new Map<string, HeaderQuoteGroup>();
  const add = (path: string, href: string, label: string) => {
    if (href === DEFAULT_QUOTE.href && label === DEFAULT_QUOTE.label) return;
    const key = `${label}\n${href}`;
    const group = groups.get(key) ?? { href, label, paths: [] };
    group.paths.push(path);
    groups.set(key, group);
  };

  for (const slug of allSlugs()) {
    if (slug === "home") continue;
    const fam = familyFor(slug);
    // No button after a payment: the page's own links back to the team are enough.
    if (AFTER_PAYMENT.test(slug)) add(slug, "", "");
    else add(slug, fam.quote, fam.quoteLabel);
  }
  for (const post of allPosts()) {
    const quote = quoteFor(post);
    add(post.slug, quote.href, quote.label);
  }
  // A category page has no button of its own, so the header's is the one its readers get.
  for (const cat of categories()) {
    const quote = quoteForCategory(cat.slug);
    add(`category/${cat.slug}`, quote.href, quote.label);
  }
  // Nor after a quote form: they have just asked for one.
  for (const slug of Object.keys(THANK_YOU)) add(slug, "", "");

  cache = Array.from(groups.values());
  return cache;
}
