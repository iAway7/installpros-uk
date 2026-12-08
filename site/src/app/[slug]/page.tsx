import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSlugs, getPage, getReviews } from "@/lib/content";
import { ServicePage } from "@/components/service-page";

export const dynamicParams = false;

export function generateStaticParams() {
  return allSlugs()
    .filter((slug) => slug !== "home")
    .map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = getPage(params.slug);
  if (!page) return {};
  return {
    title: { absolute: page.seo.title || `${page.wpTitle} | Install Pros®` },
    description: page.seo.description || undefined,
    alternates: { canonical: page.path },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const page = getPage(params.slug);
  if (!page) notFound();
  return <ServicePage page={page} reviews={getReviews()} />;
}
