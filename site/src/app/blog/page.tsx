import type { Metadata } from "next";
import { PostIndex } from "@/components/blog";
import { allPosts, categories } from "@/lib/posts";

export const metadata: Metadata = {
  title: { absolute: "Blog | Install Pros®" },
  description: "Guides to Starlink, home and business security, smart homes and business phone systems from the Install Pros team.",
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return (
    <PostIndex
      title="Guides and advice"
      intro="Starlink, security, smart homes and business phones, explained by the team that installs them."
      posts={allPosts()}
      cats={categories()}
    />
  );
}
