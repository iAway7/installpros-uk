import type { Page, Review, Section } from "@/lib/content";
import { familyFor } from "@/lib/families";
import { withSrc } from "@/lib/site";
import { CardGrid, ClosingCta, Coverage, Disclaimer, Faq, Hero, Prose, ReviewsBand, Spotlight } from "./sections";
import { ScrollReveal } from "./scroll-reveal";

/**
 * Every Starlink, sector, location, security, network and VoIP page of the old
 * site was the same Elementor template with different words. This is that
 * template, rebuilt: the sections arrive in the WordPress order and each kind
 * has one Editorial component.
 */
export function ServicePage({ page, reviews }: { page: Page; reviews: Review[] }) {
  const fam = familyFor(page.slug);
  const quote = withSrc(fam.quote, page.slug);
  const sections = normalise(page.sections);
  const hero = page.sections.find((s) => s.kind === "hero");
  let spotlights = 0;
  let cardGroups = 0;

  return (
    <>
      <ScrollReveal />
      <Hero
        eyebrow={hero?.kind === "hero" ? hero.eyebrow : undefined}
        title={hero?.kind === "hero" ? hero.title || page.wpTitle : page.wpTitle}
        note={hero?.kind === "hero" ? hero.note : undefined}
        image={fam.hero}
        quote={quote}
        quoteLabel={fam.quoteLabel}
      />
      {sections.map((s, i) => {
        switch (s.kind) {
          case "reviews":
            return <ReviewsBand key={i} title={s.title} reviews={reviews} />;
          case "cards":
            cardGroups += 1;
            return <CardGrid key={i} title={s.title} subtitle={s.subtitle} items={s.items} tone={cardGroups % 2 === 0 ? "grey" : "white"} />;
          case "prose":
            return <Prose key={i} title={s.title} subtitle={s.subtitle} paragraphs={s.paragraphs} list={s.list} />;
          case "spotlight":
            spotlights += 1;
            return (
              <Spotlight
                key={i}
                eyebrow={s.eyebrow}
                title={s.title}
                text={s.text}
                image={spotlights % 2 ? fam.detail : fam.hero}
                flip={spotlights % 2 === 0}
                quote={quote}
                quoteLabel={fam.quoteLabel}
              />
            );
          case "coverage":
            return <Coverage key={i} title={s.title} text={s.text} quote={quote} quoteLabel={fam.quoteLabel} />;
          case "faq":
            return <Faq key={i} title={s.title} items={s.items} />;
          case "cta":
            return <ClosingCta key={i} title={s.title || "Ready to get started?"} text={s.text} quote={quote} quoteLabel={fam.quoteLabel} />;
          default:
            return null;
        }
      })}
      {!sections.some((s) => s.kind === "cta") && sections.length > 2 && (
        <ClosingCta title="Ready to get started?" text="Get in touch for a free consultation with our team." quote={quote} quoteLabel={fam.quoteLabel} />
      )}
      {page.disclaimer && <Disclaimer />}
    </>
  );
}

/**
 * Elementor often put a section's heading in its own row above the cards it
 * introduced. Fold a heading-only prose row into the untitled cards after it,
 * and drop the hero (rendered separately) and the posts strip (the blog is
 * not rebuilt yet).
 */
function normalise(input: Section[]): Section[] {
  const out: Section[] = [];
  for (let i = 0; i < input.length; i++) {
    const s = input[i];
    const next = input[i + 1];
    if (s.kind === "hero" || s.kind === "related") continue;
    if (s.kind === "prose" && s.paragraphs.length <= 1 && next?.kind === "cards" && !next.title) {
      out.push({ ...next, title: s.title, subtitle: s.paragraphs[0] ?? s.subtitle });
      i++;
      continue;
    }
    out.push(s);
  }
  return out;
}
