import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site-config";
import { evaluateAlerts, HIDDEN_ALERT_TYPES } from "@/lib/alerts/evaluate";
import { NotificationsBell, type AlertItem } from "@/components/dashboard/notifications-bell";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { AccountMenu } from "@/components/dashboard/account-menu";
import { ProductBodyTheme } from "@/components/dashboard/product-body-theme";
import { InstallProsLogo } from "@/components/funnel/ui/installpros-logo";
import { GeistSans } from "geist/font/sans";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).single();
  const role = (profile?.role ?? "team_member").replace("_", " ");
  const name = profile?.full_name || user.email || "";

  // Run the alert rules (throttled to 15 min internally), then load recent alerts.
  await evaluateAlerts();
  const { data: alertRows } = await supabase
    .from("alerts")
    .select("id, created_at, type, severity, title, body, lead_id, read_at")
    .not("type", "in", `(${HIDDEN_ALERT_TYPES.join(",")})`)
    .order("created_at", { ascending: false })
    .limit(30);
  const alerts = (alertRows as AlertItem[] | null) ?? [];

  return (
    <div className={`theme-product ${GeistSans.variable} flex min-h-dvh bg-secondary/30`}>
      <ProductBodyTheme className={GeistSans.variable} />
      {/* Sidebar (desktop): the logo and the links. It stays put while the
          page scrolls: the nav used to leave with the top of a long Leads
          table. */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col self-start border-r border-border bg-sidebar md:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
          <HomeLink className="w-32" />
        </div>
        <DashboardNav className="min-h-0 flex-1 overflow-y-auto p-3" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: alerts and the account on the right, where most web apps
            keep them, with Settings and Sign out inside the account. On a
            phone it also holds the menu and the logo, which the sidebar shows
            from md up. */}
        <header className="flex h-16 items-center gap-2 border-b border-border bg-background px-4 md:px-6">
          <MobileNav header={<HomeLink className="w-28" />}>
            <DashboardNav touch className="min-h-0 flex-1 overflow-y-auto p-3" />
          </MobileNav>
          <HomeLink className="w-28 md:hidden" />

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <NotificationsBell initialAlerts={alerts} />
            <AccountMenu name={name} role={role} />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

/** The logo, linking home. `text-black` is the lockup for light surfaces. */
function HomeLink({ className }: { className?: string }) {
  return (
    <a href="/dashboard" aria-label={`${siteConfig.name} dashboard`} className={`block rounded-sm focus-ring-solid ${className ?? ""}`}>
      <InstallProsLogo className="h-auto w-full text-black" />
    </a>
  );
}
