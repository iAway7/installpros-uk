"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Category } from "@/lib/posts";
import { cn } from "@/lib/utils";

/** Category filter. On phones it is one row that scrolls sideways, so the
 *  current category is scrolled into view on load. */
export function CategoryNav({ cats, current }: { cats: Category[]; current?: string }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>("[aria-current=page]");
    const box = list.current?.parentElement;
    if (el && box && box.scrollWidth > box.clientWidth) box.scrollLeft = el.offsetLeft;
  }, [current]);

  const items = [{ slug: "", name: "All posts", href: "/blog/" }, ...cats.map((c) => ({ ...c, href: `/category/${c.slug}/` }))];
  return (
    <nav aria-label="Blog categories" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <ul ref={list} className="relative flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {items.map((c) => {
          const active = (current ?? "") === c.slug;
          return (
            <li key={c.href}>
              <Link
                href={c.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-control-sm items-center whitespace-nowrap rounded-full border px-4 text-body-sm font-semibold transition-colors duration-quick focus-ring",
                  active ? "border-foreground bg-foreground text-white" : "border-border bg-white text-foreground hover:border-foreground/40",
                )}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
