import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ClosingCta } from "@/components/sections";
import { TrustBox } from "@/components/trustbox";
import { GoogleG } from "@/components/ui/google-g";
import { QUOTE, REVIEWS, withSrc } from "@/lib/site";

/** Each platform's own page on how it keeps fake reviews out. */
const REVIEW_CHECKS = {
  trustpilot: "https://help.trustpilot.com/s/article/How-do-we-make-sure-reviews-are-trustworthy",
  google: "https://support.google.com/contributionpolicy/answer/7400114",
};

export const metadata: Metadata = {
  title: { absolute: "Install Pros® | Customer Reviews" },
  description: "Read what Install Pros® customers say about us on Trustpilot and Google.",
  alternates: { canonical: "/customer-reviews/" },
};

/**
 * The WordPress reviews page (page 2202): Trustpilot's Grid widget, three
 * Trustindex widgets of Google reviews, an installs counter, then chat, call
 * and email. Here: the same Grid, now showing every rating; Google as a link,
 * because Google's terms bar copying its reviews and showing them live needs
 * the Places API key the funnel uses, which this project does not have; the
 * counter; WhatsApp and call in the closing panel (email is in the footer and
 * on /contact-us/). The Trustindex "Top Rated" badge is left out: it is a
 * third-party award that a page cannot keep true. The line under the Grid
 * points to how Trustpilot and Google check reviews, the signposting the CMA's
 * fake reviews guidance (CMA208, 8.10 and 8.32) expects from a business that
 * shows another site's reviews.
 */
export default function ReviewsPage() {
  const quote = withSrc(QUOTE.residential, "customer-reviews");

  return (
    <>
      <section className="pt-10 md:pt-14">
        <div className="container mx-auto">
          <p className="eyebrow">Reviews</p>
          <h1 className="h1-post mt-4 max-w-3xl text-balance">Install Pros® Customer Reviews</h1>
          <p className="mt-5 max-w-2xl text-lead text-muted-foreground">What our customers say about us, in their own words.</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container mx-auto">
          <TrustBox template="grid" stars="1,2,3,4,5" eager />
          <p className="mt-4 text-body-sm text-muted-foreground">
            Customers post their reviews on Trustpilot and Google, and both run their own checks against fake reviews:{" "}
            <a href={REVIEW_CHECKS.trustpilot} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              how Trustpilot checks reviews<span className="sr-only"> (opens in a new tab)</span>
            </a>
            ,{" "}
            <a href={REVIEW_CHECKS.google} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              Google&apos;s review policy<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={REVIEWS.google}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-border bg-background p-6 transition-colors duration-quick hover:border-field-hover hover:bg-secondary/60 focus-ring-solid"
            >
              <GoogleG size={28} />
              <span className="min-w-0 flex-1">
                <span className="block text-body font-semibold text-foreground">Google reviews</span>
                <span className="block text-body-sm text-muted-foreground">Read them on Google Maps</span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-foreground" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <div className="rounded-2xl bg-secondary p-6">
              <p className="stat-xl text-foreground">3,000+</p>
              <p className="mt-2 text-body-sm text-muted-foreground">Starlink installations</p>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta
        title="Ready to get started?"
        text="Tell us about your property and we'll come back to you with a quote."
        quote={quote}
        quoteLabel="Get a quote"
        whatsapp
      />
    </>
  );
}
