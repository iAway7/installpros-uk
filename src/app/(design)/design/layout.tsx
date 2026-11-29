import type { Metadata } from "next";
import Link from "next/link";
import { NAV } from "./_components/nav";
import { DocsFooter } from "./_components/docs-footer";
import { GeistSans } from "geist/font/sans";
import { DensityProvider } from "./_components/density";
import { MobileNav } from "./_components/mobile-nav";

const DESCRIPTION =
  "The design system behind the InstallPros lead dashboard and landing pages: one component library in two densities, Product for the dashboard and Editorial for the landing pages, rendered from the code that ships.";

export const metadata: Metadata = {
  title: { absolute: "InstallPros Design System", template: "%s | InstallPros Design" },
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  // Without these every /design link inherits the root's Starlink sales card.
  openGraph: { type: "website", title: "InstallPros Design System", description: DESCRIPTION, url: "/design", siteName: "InstallPros" },
  twitter: { card: "summary_large_image", title: "InstallPros Design System", description: DESCRIPTION },
};

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  return (
    // Geist's variable on the docs root so every .theme-product preview renders in
    // Product's face, as it does on /dashboard.
    <DensityProvider>
    <div className={`${GeistSans.variable} min-h-dvh overflow-x-clip bg-white text-neutral-900 antialiased`}>
      <div className="mx-auto flex max-w-[1240px] gap-12 px-6 lg:px-10">
        <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 overflow-y-auto py-10 lg:block">
          <Link href="/design" className="block">
            <div className="text-[15px] font-semibold tracking-[-0.01em]">InstallPros</div>
            <div className="text-[13px] text-neutral-500">Design System</div>
          </Link>
          <nav className="mt-10 space-y-8">
            {NAV.map((g) => (
              <div key={g.group}>
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                  {g.group}
                </div>
                <ul className="space-y-1">
                  {g.items.map((i) => (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        className="-mx-2 block rounded-md px-2 py-1.5 text-[14px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        {i.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main id="main" className="min-w-0 max-w-full flex-1 pb-10 lg:py-16">
          <MobileNav />
          <div className="pt-8 lg:pt-0">{children}</div>
          <DocsFooter />
        </main>
      </div>
    </div>
    </DensityProvider>
  );
}
