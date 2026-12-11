import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { ContactWays } from "@/components/contact-ways";
import { OFFICES } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Contact Us | Install Pros®" },
  description: "Talk to the Install Pros® team on WhatsApp, by phone or by email, or send us a message. Lines open Mon to Fri, 8am to 5pm.",
  alternates: { canonical: "/contact-us/" },
};

export default function ContactPage() {
  return (
    <>
      <section className="pt-10 md:pt-14">
        <div className="container mx-auto">
          <p className="eyebrow">Contact</p>
          <h1 className="h1-post mt-4 max-w-3xl text-balance">Contact our friendly team</h1>
          <p className="mt-5 max-w-2xl text-lead text-muted-foreground">Let us know how we can help.</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container mx-auto grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <ContactWays className="space-y-3 self-start" />

          <div id="get-in-touch" className="scroll-mt-28 rounded-3xl border border-border bg-background p-6 shadow-sm md:p-10">
            <h2 className="h2-form text-foreground">Get in touch</h2>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-secondary py-14 md:py-20">
        <div className="container mx-auto">
          <h2 className="h2-form">Our offices</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {OFFICES.map((o) => (
              <div key={o.name} className="rounded-2xl bg-background p-6 md:p-8">
                <h3 className="flex items-center gap-2 text-title !font-semibold text-foreground">
                  <MapPin className="h-5 w-5 shrink-0 text-brand-icon" aria-hidden />
                  {o.name}
                </h3>
                <address className="mt-3 not-italic text-body text-muted-foreground">
                  {o.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-body font-semibold">
                  <a href={o.phoneHref} className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
                    {o.phone}
                  </a>
                  <a
                    href={o.map}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  >
                    View on map <ArrowUpRight className="h-4 w-4" aria-hidden />
                    <span className="sr-only">(opens Google Maps in a new tab)</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
