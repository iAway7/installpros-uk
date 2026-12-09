import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostIndex } from "@/components/blog";
import { categories, category, postsIn } from "@/lib/posts";

export const dynamicParams = false;

const INTRO: Record<string, string> = {
  starlink: "Planning, mounting and getting the most from Starlink in UK homes, businesses, boats and vehicles.",
  "home-automation": "Smart lighting, heating, speakers and hubs, and how to make them work together.",
  "home-security": "Alarms, cameras and smart security for UK homes.",
  voip: "Business phone systems, VoIP and the switch away from copper landlines.",
  "project-kuiper": "Amazon's satellite broadband, now called Amazon Leo, and how it compares with Starlink.",
  "business-security": "CCTV, alarms and access control for offices, warehouses and farms.",
};

export function generateStaticParams() {
  return categories().map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const cat = category(params.slug);
  if (!cat) return {};
  return {
    title: { absolute: `${cat.name} | Install Pros®` },
    description: INTRO[cat.slug],
    alternates: { canonical: `/category/${cat.slug}/` },
  };
}

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const cat = category(params.slug);
  if (!cat) notFound();
  return <PostIndex title={cat.name} intro={INTRO[cat.slug] ?? ""} posts={postsIn(cat.slug)} cats={categories()} current={cat.slug} crumb />;
}
