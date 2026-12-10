import { Check, Mail } from "lucide-react";
import { WhatsAppIcon } from "./ui/whatsapp-icon";
import { ReviewsBand } from "./sections";
import { SITE, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { ThankYou } from "@/lib/thank-you";

/**
 * The step after a quote form: ask for photos while the visitor is still
 * here. The page has one job, so it has one button. WhatsApp leads and email
 * is a text link, the same call the funnel's photo request makes, and the
 * chat opens with a first message written so it is never empty.
 *
 * The four steps were a picture in WordPress (hidden on phones); here they are
 * a list, so every screen and a screen reader get them. Reviews follow, as
 * they did there.
 */
export function PhotoRequest({ page }: { page: ThankYou }) {
  const [before, strong, after] = page.text;
  const steps = ["Check availability", page.step, "Get same-day quote", "Schedule installation"];
  const current = 1;

  return (
    <>
      <section className="py-10 md:py-16">
        <div className="container mx-auto flex justify-center">
          <div className="w-full max-w-[420px] md:max-w-[560px] md:rounded-2xl md:border md:border-border md:bg-card md:px-12 md:py-11 md:shadow-raised">
            <p className="eyebrow">Step 2 of 4</p>
            <h1 className="h2-form mt-4 text-balance text-foreground">{page.title}</h1>
            <p className="mt-4 text-body text-muted-foreground md:text-lead leading-relaxed md:leading-relaxed">
              {before}
              <strong className="font-semibold text-foreground">{strong}</strong>
              {after}
            </p>

            {/* The role is for Safari, which stops calling a list a list once its markers are gone. */}
            <ol role="list" className="mt-7">
              {steps.map((label, i) => {
                const last = i === steps.length - 1;
                return (
                  <li key={label} aria-current={i === current ? "step" : undefined} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      {i < current ? (
                        <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-success/10">
                          <Check className="h-[13px] w-[13px] text-success" strokeWidth={2.6} aria-hidden />
                        </span>
                      ) : i === current ? (
                        <span className="relative flex h-[26px] w-[26px] items-center justify-center rounded-full bg-primary/15">
                          <span className="step-live-ring absolute inset-0 rounded-full border-[1.5px] border-primary/50" aria-hidden />
                          <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          </span>
                        </span>
                      ) : (
                        <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border border-border text-caption font-semibold tabular-nums text-muted-foreground" aria-hidden>
                          {i + 1}
                        </span>
                      )}
                      {!last && <span className="w-0.5 flex-grow bg-border" />}
                    </div>
                    <p className={cn("pt-0.5 text-body", !last && "pb-4", i === current ? "font-bold text-foreground" : "text-muted-foreground")}>
                      {i < current && <span className="sr-only">Done: </span>}
                      {label}
                    </p>
                  </li>
                );
              })}
            </ol>

            <a
              href={whatsappUrl(page.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex h-control-lg items-center justify-center gap-2.5 rounded-lg bg-primary text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid"
            >
              <WhatsAppIcon className="h-[19px] w-[19px]" />
              Send photos on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <div className="mt-4 flex justify-center">
              <a
                href={`mailto:${SITE.salesEmail}?subject=${encodeURIComponent(page.subject)}`}
                className="flex min-h-[44px] items-center gap-1.5 rounded-md px-2 text-body-sm font-medium text-muted-foreground transition-colors duration-quick hover:text-foreground focus-ring-solid"
              >
                <Mail className="h-4 w-4" aria-hidden />
                <span className="border-b border-field">or send them by email</span>
              </a>
            </div>
            <p className="mt-3 text-center text-caption text-muted-foreground md:text-body-sm">
              This will help us customise our recommendations just for you.
            </p>
          </div>
        </div>
      </section>
      <ReviewsBand title="See how we’ve made a difference" />
    </>
  );
}
