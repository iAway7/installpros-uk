import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSlugs, getPage, getReviews } from "@/lib/content";
import { allPosts, categories, getPost, quoteFor, relatedTo, type Post } from "@/lib/posts";
import { getLegal, legalSlugs } from "@/lib/legal";
import { SITE, withSrc } from "@/lib/site";
import { ServicePage } from "@/components/service-page";
import { Article, RelatedPosts } from "@/components/blog";
import { LegalPage } from "@/components/legal-page";
import { ClosingCta, Disclaimer } from "@/components/sections";

export const dynamicParams = false;

/** Pages, legal pages and posts share the root, as they did in WordPress (/%postname%/). */
export function generateStaticParams() {
  return [...allSlugs().filter((slug) => slug !== "home"), ...legalSlugs(), ...allPosts().map((p) => p.slug)].map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = getPage(params.slug);
  if (page)
    return {
      title: { absolute: page.seo.title || `${page.wpTitle} | Install Pros®` },
      description: page.seo.description || undefined,
      alternates: { canonical: page.path },
    };
  const legal = getLegal(params.slug);
  if (legal)
    return {
      title: { absolute: legal.seo.title },
      description: legal.seo.description,
      alternates: { canonical: legal.path },
    };
  const post = getPost(params.slug);
  if (!post) return {};
  return {
    title: { absolute: post.seo.title },
    description: post.seo.description,
    alternates: { canonical: post.path },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.seo.description,
      publishedTime: post.date,
      modifiedTime: post.modified,
      images: post.image ? [{ url: post.image.src, width: post.image.width, height: post.image.height }] : undefined,
    },
  };
}

function PostSchema({ post }: { post: Post }) {
  const url = `https://installpros.co.uk${post.path}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seo.description,
        datePublished: post.date,
        dateModified: post.modified,
        mainEntityOfPage: url,
        image: post.image ? `https://installpros.co.uk${post.image.src}` : undefined,
        author: { "@type": "Organization", name: "Install Pros", url: "https://installpros.co.uk/" },
        publisher: { "@type": "Organization", name: SITE.legalName, url: "https://installpros.co.uk/" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Blog", item: "https://installpros.co.uk/blog/" },
          { "@type": "ListItem", position: 2, name: post.title, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default function Page({ params }: { params: { slug: string } }) {
  const page = getPage(params.slug);
  if (page) return <ServicePage page={page} reviews={getReviews()} />;
  const legal = getLegal(params.slug);
  if (legal) return <LegalPage doc={legal} />;

  const post = getPost(params.slug);
  if (!post) notFound();
  const cats = categories();
  const quote = quoteFor(post);
  const satellite = post.categories[0] === "starlink" || post.categories[0] === "project-kuiper";
  return (
    <>
      <PostSchema post={post} />
      <Article post={post} cats={cats} />
      <ClosingCta
        title="Ready to set up your installation?"
        text="Tell us about your property and we'll come back to you with a quote."
        quote={withSrc(quote.href, post.slug)}
        quoteLabel={quote.label}
      />
      <RelatedPosts posts={relatedTo(post)} cats={cats} />
      {satellite && (
        <div className="pt-10">
          <Disclaimer />
        </div>
      )}
    </>
  );
}
