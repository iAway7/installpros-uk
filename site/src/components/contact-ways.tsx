import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { WhatsAppIcon } from "./ui/whatsapp-icon";
import { SITE } from "@/lib/site";

/* The ways to reach the team, as WordPress listed them on the contact page and
   under each payment page: chat, call, email. Each row is one link, so the
   whole row is the tap target. */
const WAYS = [
  {
    icon: <WhatsAppIcon className="h-5 w-5 text-whatsapp" />,
    title: "Chat on WhatsApp",
    text: "Expected wait time: almost none",
    action: "Start a chat",
    href: SITE.whatsapp,
    external: true,
  },
  {
    icon: <Phone className="h-5 w-5 text-brand-icon" aria-hidden />,
    title: "Call us",
    text: SITE.hours,
    action: SITE.phone,
    href: SITE.phoneHref,
    external: false,
  },
  {
    icon: <Mail className="h-5 w-5 text-brand-icon" aria-hidden />,
    title: "Email us",
    text: null,
    action: SITE.email,
    href: `mailto:${SITE.email}`,
    external: false,
  },
];

export function ContactWays({ className }: { className?: string }) {
  return (
    <ul className={className}>
      {WAYS.map((w) => (
        <li key={w.title}>
          <a
            href={w.href}
            {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group flex items-start gap-4 rounded-2xl border border-border bg-background p-5 transition-colors duration-quick hover:border-field-hover hover:bg-secondary/60 focus-ring-solid md:p-6"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">{w.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-title font-semibold text-foreground">{w.title}</span>
              {w.text && <span className="mt-0.5 block text-body-sm text-muted-foreground">{w.text}</span>}
              <span className="mt-3 inline-flex items-center gap-1.5 break-all text-body font-semibold text-foreground underline decoration-border underline-offset-4 group-hover:decoration-foreground">
                {w.action}
                {w.external && (
                  <>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="sr-only">(opens WhatsApp in a new tab)</span>
                  </>
                )}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
