import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { InstallProsLogo } from "./ui/installpros-logo";
import { WhatsAppIcon } from "./ui/whatsapp-icon";
import { FOOTER_LINKS, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-[#0b0b0c] text-white">
      <div className="container mx-auto py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <Link href="/" aria-label="Install Pros, home" className="inline-flex">
              <InstallProsLogo className="h-auto w-40 text-white" />
            </Link>
            <p className="mt-6 text-body-sm leading-relaxed text-white/60">
              Supply and installation of Starlink, security, networks and smart home systems, for homes and businesses across the UK.
            </p>
            <ul className="mt-8 space-y-3 text-body-sm">
              <li>
                <a href={SITE.phoneHref} className="flex items-center gap-3 text-white/80 transition-colors duration-quick hover:text-white">
                  <Phone className="h-4 w-4 text-white/40" /> {SITE.phone}
                  <span className="text-white/40">{SITE.hours}</span>
                </a>
              </li>
              <li>
                <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-white/80 transition-colors duration-quick hover:text-white">
                  <WhatsAppIcon className="h-4 w-4 text-whatsapp" /> WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 text-white/80 transition-colors duration-quick hover:text-white">
                  <Mail className="h-4 w-4 text-white/40" /> {SITE.email}
                </a>
              </li>
              <li className="flex items-center gap-3 text-white/80">
                <MapPin className="h-4 w-4 shrink-0 text-white/40" /> {SITE.address}
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <p className="mb-4 text-label font-semibold uppercase tracking-[0.16em] text-white/40">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-body-sm text-white/75 transition-colors duration-quick hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 space-y-3 border-t border-white/10 pt-8 text-caption leading-relaxed text-white/45">
          <p>{SITE.disclaimer}</p>
          <p>
            © {new Date().getFullYear()} Install Pros® is a registered trade mark of {SITE.legalName} (UK), registered in the United Kingdom,
            company no. {SITE.companyNo}. VAT no. {SITE.vatNo}. Registered office: {SITE.address}.
          </p>
        </div>
      </div>
    </footer>
  );
}
