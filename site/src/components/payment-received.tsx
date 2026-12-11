import { ArrowUpRight, Check, Phone } from "lucide-react";
import { WhatsAppIcon } from "./ui/whatsapp-icon";
import { ContactWays } from "./contact-ways";
import { SITE, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PAID_MESSAGE, type AfterPayment, type AppLinks } from "@/lib/after-payment";

/**
 * The page a payment link returns to. It is laid out as a confirmation page
 * usually is (GOV.UK's pattern, or the page a shop shows after an order):
 * what was received, what happens next, and how to reach someone.
 *
 * One button, back to the WhatsApp chat the payment link was sent in, with
 * the first message written. The phone number is a text link under it.
 *
 * WordPress drew the next steps in a timeline widget, which the first import
 * left out; here they are an ordered list. It also listed chat, call and
 * email twice, in two sections one after the other: once is enough.
 */
export function PaymentReceived({ page }: { page: AfterPayment }) {
  return (
    <>
      <section className="py-10 md:py-16">
        <div className="container mx-auto flex justify-center">
          <div className="w-full max-w-[420px] md:max-w-[560px] md:rounded-2xl md:border md:border-border md:bg-card md:px-12 md:py-11 md:shadow-raised">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
              <Check className="h-6 w-6 text-success" strokeWidth={2.4} aria-hidden />
            </span>
            <p className="eyebrow mt-5">Thank you</p>
            <h1 className="h2-form mt-4 text-balance text-foreground">{page.title}</h1>
            <p className="mt-4 text-body text-muted-foreground md:text-lead leading-relaxed md:leading-relaxed">
              The bookings team will be in touch shortly to confirm your booking date. Please keep an eye on your WhatsApp or email.
            </p>
            <a
              href={whatsappUrl(PAID_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex h-control-lg items-center justify-center gap-2.5 rounded-lg bg-primary text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid"
            >
              <WhatsAppIcon className="h-[19px] w-[19px]" />
              Back to WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <div className="mt-4 flex justify-center">
              <a
                href={SITE.phoneHref}
                className="flex min-h-[44px] items-center gap-1.5 rounded-md px-2 text-body-sm font-medium text-muted-foreground transition-colors duration-quick hover:text-foreground focus-ring-solid"
              >
                <Phone className="h-4 w-4" aria-hidden />
                <span className="border-b border-field">or call {SITE.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary py-14 md:py-20">
        <div className="container mx-auto grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <p className="eyebrow">What’s next?</p>
            <h2 className="h2-form mt-4 text-balance text-foreground">{page.process}</h2>
          </div>
          {/* The roles are for Safari, which stops calling a list a list once its markers are gone. */}
          <ol role="list" className="max-w-2xl">
            {page.steps.map((step, i) => {
              const last = i === page.steps.length - 1;
              return (
                <li key={step.title} className="flex gap-4 md:gap-5">
                  <div className="flex flex-col items-center">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-field bg-background text-body-sm font-semibold tabular-nums text-foreground"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    {!last && <span className="w-px flex-grow bg-field" />}
                  </div>
                  <div className={cn("min-w-0 flex-1 pt-0.5", !last && "pb-9")}>
                    <h3 className="text-title !font-semibold text-foreground">{step.title}</h3>
                    {step.text.map((p) => (
                      <p key={p} className="mt-2 text-body leading-relaxed text-muted-foreground">
                        {p}
                      </p>
                    ))}
                    {step.list && (
                      <ul role="list" className="mt-3 space-y-1.5">
                        {step.list.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-body text-foreground">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden /> {item}
                          </li>
                        ))}
                      </ul>
                    )}
                    {step.apps?.map(({ intro, app }) => (
                      <div key={app.name}>
                        {intro && <p className="mt-4 text-body leading-relaxed text-muted-foreground">{intro}</p>}
                        <AppRow app={app} />
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container mx-auto grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <p className="eyebrow">Need anything?</p>
            <h2 className="h2-form mt-4 text-balance text-foreground">Your Installation Coordinators</h2>
            <p className="mt-5 max-w-xl text-body leading-relaxed text-muted-foreground">{page.coordinators}</p>
            <p className="mt-4 max-w-xl text-body leading-relaxed text-muted-foreground">
              Whether you have a question, need help with planning, or just want to talk through the process, we will look after you before, during and
              after your install.
            </p>
            <p className="mt-6 text-body font-semibold text-foreground">24/7 Support Team. Whenever you need us.</p>
          </div>
          <ContactWays className="space-y-3 self-start" />
        </div>
      </section>
    </>
  );
}

/** One app, two shops. The links leave for the App Store or Google Play, so they open in a new tab and this page stays. */
function AppRow({ app }: { app: AppLinks }) {
  const link =
    "-mx-1.5 inline-flex min-h-[44px] items-center gap-1 rounded-md px-1.5 text-body font-semibold text-foreground underline decoration-field underline-offset-4 hover:decoration-foreground focus-ring-solid";
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-5">
      {/* On a phone the name takes its own line, so the two links always sit together under it. */}
      <span className="basis-full text-body text-foreground sm:basis-auto">{app.name}</span>
      {(
        [
          ["iPhone", app.ios],
          ["Android", app.android],
        ] as const
      ).map(([phone, href]) => (
        <a key={phone} href={href} target="_blank" rel="noopener noreferrer" className={link}>
          <span className="sr-only">{app.name} for </span>
          {phone}
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </p>
  );
}
