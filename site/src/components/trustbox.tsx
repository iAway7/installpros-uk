"use client";

import { useEffect, useRef, useState } from "react";
import { REVIEWS } from "@/lib/site";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    Trustpilot?: { loadFromElement: (el: HTMLElement, force?: boolean) => void };
  }
}

/**
 * Trustpilot's own widgets (TrustBoxes). Trustpilot's terms (cl. 12 and 20)
 * let a business show its reviews and TrustScore only on its claimed domain
 * and only through the widgets in its business account. So the site never
 * copies reviews or draws Trustpilot's marks, and the boxes render only on
 * installpros.co.uk and in local development. Anywhere else (the temporary
 * vercel.app address included), without JavaScript, or if the loader fails,
 * each box is a link to the Trustpilot profile.
 *
 * The Grid is the snippet from the WordPress reviews page (backup of 3 Dec
 * 2026), token included. The Carousel is built here from the same attributes,
 * without a token, because the account has not issued one: Trustpilot lists
 * it in the same plan tier as the Grid, but the client has not confirmed it
 * is on their plan.
 *
 * Nothing loads until a box comes within 600px of the viewport, or at once
 * for an eager box. A box joins Trustpilot's loader (it gets the
 * trustpilot-widget class) only then, so a second box lower on the page stays
 * lazy too.
 */
const SCRIPT = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";
const BUSINESS_UNIT = "68a59af06ad677c356e7b938";
/** The claimed domain, and local development. */
const HOSTS = new Set(["installpros.co.uk", "www.installpros.co.uk", "localhost", "127.0.0.1"]);

const TEMPLATES = {
  grid: {
    id: "539adbd6dec7e10e686debee",
    token: "97e3771f-5d0a-4d67-8fa1-e7f275406b42",
    height: 600,
    // The Grid scrolls inside its frame, so phones get a shorter frame that
    // leaves room to scroll the page past it.
    size: "min-h-[440px] sm:min-h-[600px] [&>iframe]:!h-[440px] sm:[&>iframe]:!h-[600px]",
  },
  carousel: {
    id: "53aa8912dec7e10d38f59f36",
    token: undefined,
    height: 140,
    // Below 520px wide the Carousel shows its reviews only in a frame at least
    // 290px tall; at 140px it shows the score alone. With the 16px gutters the
    // frame is narrower than 520px on viewports under 552px, and up to 572px
    // where a scrollbar takes width (Windows, classic scrollbars). 320px fits
    // the stacked score, review and "Showing our 4 & 5 star reviews" line with
    // room for a reviewer name that wraps.
    size: "min-h-[320px] min-[572px]:min-h-[140px] [&>iframe]:!h-[320px] min-[572px]:[&>iframe]:!h-[140px]",
  },
} as const;

let loader: Promise<void> | null = null;

function loadTrustpilot(): Promise<void> {
  if (window.Trustpilot) return Promise.resolve();
  loader ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loader = null;
      script.remove();
      reject(new Error("Trustpilot loader failed"));
    };
    document.head.appendChild(script);
  });
  return loader;
}

export function TrustBox({
  template,
  stars,
  eager = false,
  className,
}: {
  template: keyof typeof TEMPLATES;
  /** Which star ratings the box may show, as Trustpilot takes it: "1,2,3,4,5" or "4,5". */
  stars: string;
  /** Load as soon as the page does, for a box at the top of the page. */
  eager?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "active" | "link">("waiting");
  const t = TEMPLATES[template];

  // Render here, or stay a link.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!HOSTS.has(window.location.hostname)) {
      setState("link");
      return;
    }
    if (eager || !("IntersectionObserver" in window)) {
      setState("active");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setState("active");
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager]);

  // The loader renders every active box when it first runs; a box that joins
  // later is rendered here. Without the force flag, loadFromElement skips a box
  // that already holds its frame, so nothing is built twice.
  useEffect(() => {
    if (state !== "active") return;
    let live = true;
    loadTrustpilot()
      .then(() => {
        if (live && ref.current) window.Trustpilot?.loadFromElement(ref.current);
      })
      .catch(() => {
        if (live) setState("link");
      });
    return () => {
      live = false;
    };
  }, [state]);

  return (
    <div
      ref={ref}
      className={cn(
        state === "active" && "trustpilot-widget",
        state !== "link" && t.size,
        // While the box is only its link (before it loads, or for good), the
        // link sits in a panel instead of above an empty gap. Without
        // JavaScript it stays a link, so it keeps no reserved height.
        "has-[>a]:flex has-[>a]:items-center has-[>a]:justify-center has-[>a]:rounded-2xl has-[>a]:border has-[>a]:border-border has-[>a]:p-6 [@media(scripting:none)]:!min-h-0",
        className,
      )}
      data-locale="en-GB"
      data-template-id={t.id}
      data-businessunit-id={BUSINESS_UNIT}
      data-style-height={`${t.height}px`}
      data-style-width="100%"
      data-token={t.token}
      data-stars={stars}
      data-review-languages="en"
    >
      <a
        href={REVIEWS.trustpilot}
        target="_blank"
        rel="noopener noreferrer"
        className="text-body font-semibold text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
      >
        Read our reviews on Trustpilot
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
