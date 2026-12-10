import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { headerQuoteGroups } from "@/lib/header-quote";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["200", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-be-vietnam",
});

/**
 * The rebuilt installpros.co.uk. Until the domain moves over it lives on a
 * temporary vercel.app address, so nothing may be indexed: the WordPress site
 * still ranks for every one of these URLs. robots.ts and the X-Robots-Tag
 * header in next.config.mjs say the same thing.
 */
export const metadata: Metadata = {
  metadataBase: new URL("https://installpros.co.uk"),
  title: { default: "Install Pros® | Starlink, Security and Smart Home Installers", template: "%s | Install Pros®" },
  description:
    "Starlink, security, networks and smart home systems supplied and installed across the UK, with a same-day quote and real people on the phone.",
  robots: { index: false, follow: false },
  openGraph: { type: "website", locale: "en_GB", siteName: "Install Pros®" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={beVietnamPro.variable}>
      <body className="theme-editorial min-h-screen bg-background text-body text-foreground">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader quotes={headerQuoteGroups()} />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
