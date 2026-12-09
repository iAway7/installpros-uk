import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Category, Post } from "@/lib/posts";
import { formatDate } from "@/lib/posts";
import { cn } from "@/lib/utils";
import { CategoryNav } from "./category-nav";

/**
 * The blog, rebuilt from the WordPress posts. Standard publication layout:
 * index with category filter, a lead story, a card grid, and articles with an
 * "On this page" list beside the text (the old template had a table of
 * contents widget too).
 */

function categoryName(slug: string | undefined, cats: Category[]) {
  return cats.find((c) => c.slug === slug)?.name ?? "";
}

function Thumb({ post, sizes, priority, className }: { post: Post; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-secondary", className)}>
      {post.image && (
        <Image
          src={post.image.src}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
}

function Meta({ post, className }: { post: Post; className?: string }) {
  return (
    <p className={cn("text-body-sm text-muted-foreground", className)}>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span aria-hidden> · </span>
      {post.readingMinutes} min read
    </p>
  );
}

export function PostCard({ post, cats }: { post: Post; cats: Category[] }) {
  return (
    <article className="group relative flex flex-col">
      <Thumb post={post} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="aspect-[16/9]" />
      <p className="eyebrow mt-5">{categoryName(post.categories[0], cats)}</p>
      <h3 className="mt-2 text-title font-semibold leading-snug tracking-[-0.01em] text-balance">
        <Link href={post.path} className="after:absolute after:inset-0 group-hover:text-brand-deep focus-ring">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-body text-muted-foreground">{post.excerpt}</p>
      <Meta post={post} className="mt-3" />
    </article>
  );
}

export function LeadPost({ post, cats }: { post: Post; cats: Category[] }) {
  return (
    <article className="group relative grid items-center gap-6 md:grid-cols-2 md:gap-12">
      <Thumb post={post} sizes="(min-width: 768px) 560px, 100vw" priority className="aspect-[16/9]" />
      <div>
        <p className="eyebrow">{categoryName(post.categories[0], cats)}</p>
        <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.025em] text-balance md:text-[2.25rem]">
          <Link href={post.path} className="after:absolute after:inset-0 group-hover:text-brand-deep focus-ring">
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 line-clamp-3 text-lead text-muted-foreground">{post.excerpt}</p>
        <Meta post={post} className="mt-4" />
      </div>
    </article>
  );
}

export function PostIndex({
  title,
  intro,
  posts,
  cats,
  current,
  crumb,
}: {
  title: string;
  intro: string;
  posts: Post[];
  cats: Category[];
  current?: string;
  crumb?: boolean;
}) {
  const [lead, ...rest] = posts;
  return (
    <>
      <section className="border-b border-border pb-10 pt-12 md:pb-12 md:pt-16">
        <div className="container mx-auto">
          {crumb && (
            <nav aria-label="Breadcrumb" className="mb-5 text-body-sm text-muted-foreground">
              <Link href="/blog/" className="hover:text-foreground">
                Blog
              </Link>
              <ChevronRight className="mx-1 inline h-3.5 w-3.5" aria-hidden />
              <span>{title}</span>
            </nav>
          )}
          {!crumb && <p className="eyebrow mb-4">Blog</p>}
          <h1 className="h2-section max-w-3xl text-balance">{title}</h1>
          <p className="mt-5 max-w-2xl text-lead text-muted-foreground">{intro}</p>
          <div className="mt-8">
            <CategoryNav cats={cats} current={current} />
          </div>
        </div>
      </section>
      <section className="py-12 md:py-16">
        <div className="container mx-auto">
          {lead && <LeadPost post={lead} cats={cats} />}
          {rest.length > 0 && (
            <div className="mt-14 grid gap-x-6 gap-y-12 border-t border-border pt-14 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <PostCard key={p.slug} post={p} cats={cats} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/* Article --------------------------------------------------------------- */

export function Toc({ items }: { items: { id: string; text: string }[] }) {
  return (
    <ol className="space-y-2.5 text-body-sm">
      {items.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} className="block text-muted-foreground hover:text-foreground">
            {t.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function Article({ post, cats }: { post: Post; cats: Category[] }) {
  const cat = cats.find((c) => c.slug === post.categories[0]);
  const hasToc = post.toc.length >= 3;
  const updated = post.modified.slice(0, 10) > post.date.slice(0, 10);
  return (
    <article>
      <header className="pt-10 md:pt-14">
        <div className="container mx-auto">
          <nav aria-label="Breadcrumb" className="text-body-sm text-muted-foreground">
            <Link href="/blog/" className="hover:text-foreground">
              Blog
            </Link>
            {cat && (
              <>
                <ChevronRight className="mx-1 inline h-3.5 w-3.5" aria-hidden />
                <Link href={`/category/${cat.slug}/`} className="hover:text-foreground">
                  {cat.name}
                </Link>
              </>
            )}
          </nav>
          <h1 className="h1-post mt-5 max-w-4xl text-balance">{post.title}</h1>
          <p className="mt-5 text-body-sm text-muted-foreground">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {updated && (
              <>
                <span aria-hidden> · </span>Updated <time dateTime={post.modified}>{formatDate(post.modified)}</time>
              </>
            )}
            <span aria-hidden> · </span>
            {post.readingMinutes} min read
          </p>
          {post.image && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-secondary md:mt-10">
              <Image src={post.image.src} alt={post.image.alt} fill priority sizes="(min-width: 1200px) 1152px, 100vw" className="object-cover" />
            </div>
          )}
        </div>
      </header>
      <div className="container mx-auto py-10 md:py-14">
        <div className={cn("grid gap-10", hasToc && "lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16")}>
          <div className="min-w-0">
            {hasToc && (
              <details className="group mb-8 rounded-2xl border border-border px-5 lg:hidden">
                <summary className="flex h-control cursor-pointer list-none items-center justify-between text-body font-semibold [&::-webkit-details-marker]:hidden">
                  On this page
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-quick group-open:rotate-180" aria-hidden />
                </summary>
                <div className="pb-5">
                  <Toc items={post.toc} />
                </div>
              </details>
            )}
            <div className="post-body" dangerouslySetInnerHTML={{ __html: post.html }} />
          </div>
          {hasToc && (
            <aside className="hidden lg:block">
              <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto border-l border-border pl-6">
                <p className="mb-4 text-label font-semibold uppercase tracking-[0.12em] text-foreground">On this page</p>
                <Toc items={post.toc} />
              </div>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
}

export function RelatedPosts({ posts, cats }: { posts: Post[]; cats: Category[] }) {
  if (!posts.length) return null;
  return (
    <section className="border-t border-border bg-secondary py-16 md:py-20">
      <div className="container mx-auto">
        <h2 className="h2-form">Keep reading</h2>
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.slug} post={p} cats={cats} />
          ))}
        </div>
      </div>
    </section>
  );
}
