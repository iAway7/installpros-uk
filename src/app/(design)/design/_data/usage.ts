/**
 * Which half of the product each docs page belongs to, and where its component
 * is used on a live screen. One table, read by the sidebar, the page header and
 * every preview, so a page never shows a density its component does not ship in.
 *
 * "half" picks the density the previews render in: dashboard is .theme-product,
 * landing is .theme-editorial, both shows the two side by side.
 * "usedIn" is null when no live screen uses the component yet. Checked against
 * the imports outside /design on 30 November 2026; update it when that changes.
 */
export type Half = "dashboard" | "landing" | "both";

export interface PageUsage {
  half: Half;
  usedIn: string | null;
}

export const USAGE: Record<string, PageUsage> = {
  "/design/primitives/accordion": { half: "landing", usedIn: null },
  "/design/primitives/badge": { half: "dashboard", usedIn: "Lead statuses on Leads and in the lead panel, Targets and Settings." },
  "/design/primitives/breadcrumbs": { half: "dashboard", usedIn: null },
  "/design/primitives/button": { half: "both", usedIn: "Every dashboard page, sign-in, and the quote forms on the landing pages." },
  "/design/primitives/calendar": { half: "dashboard", usedIn: "Inside the date filter on Funnel and Targets." },
  "/design/primitives/card": { half: "dashboard", usedIn: "Most dashboard pages and sign-in." },
  "/design/primitives/chart": { half: "dashboard", usedIn: "Overview, Funnel and the Search Console chart." },
  "/design/primitives/choicebox": { half: "dashboard", usedIn: "The new experiment form." },
  "/design/primitives/combobox": { half: "dashboard", usedIn: null },
  "/design/primitives/copy-button": { half: "dashboard", usedIn: null },
  "/design/primitives/empty-state": { half: "dashboard", usedIn: "Overview, Leads, Funnel, Targets, Landing pages and Map." },
  "/design/primitives/error": { half: "landing", usedIn: null },
  "/design/primitives/feedback": { half: "landing", usedIn: null },
  "/design/primitives/fieldset": { half: "landing", usedIn: null },
  "/design/primitives/filters": { half: "dashboard", usedIn: "Funnel and Targets." },
  "/design/primitives/info-tip": { half: "dashboard", usedIn: "The lead panel and Map." },
  "/design/primitives/input": { half: "both", usedIn: "Sign-in, Leads, Settings, and the quote forms on the landing pages." },
  "/design/primitives/label": { half: "dashboard", usedIn: "Sign-in, Settings and the new experiment form." },
  "/design/primitives/menu": { half: "dashboard", usedIn: "The account menu in the dashboard top bar." },
  "/design/primitives/middle-truncate": { half: "dashboard", usedIn: "Webhooks in Settings." },
  "/design/primitives/modal": { half: "dashboard", usedIn: null },
  "/design/primitives/note": { half: "landing", usedIn: null },
  "/design/primitives/page-header": { half: "dashboard", usedIn: "Every dashboard page." },
  "/design/primitives/pagination": { half: "dashboard", usedIn: "Under the Leads table." },
  "/design/primitives/popover": { half: "dashboard", usedIn: "Inside the filters on Funnel and Targets." },
  "/design/primitives/progress": { half: "dashboard", usedIn: null },
  "/design/primitives/project-banner": { half: "landing", usedIn: null },
  "/design/primitives/radio": { half: "landing", usedIn: null },
  "/design/primitives/search-input": { half: "dashboard", usedIn: null },
  "/design/primitives/select": {
    half: "both",
    usedIn: "Leads filters, the pager and Settings. The quote forms include it, but the step that shows it is switched off on every live landing page.",
  },
  "/design/primitives/selection": {
    half: "landing",
    usedIn: "The quote forms include Form Option, but the step that shows it is switched off on every live landing page.",
  },
  "/design/primitives/skeleton": { half: "dashboard", usedIn: "The dashboard loading screen." },
  "/design/primitives/stat": { half: "dashboard", usedIn: "Overview and Landing pages." },
  "/design/primitives/status-dot": { half: "dashboard", usedIn: null },
  "/design/primitives/switch": { half: "dashboard", usedIn: "Settings and Webhooks." },
  "/design/primitives/table": { half: "dashboard", usedIn: "Every table in the dashboard." },
  "/design/primitives/tabs": { half: "dashboard", usedIn: "Map." },
  "/design/primitives/textarea": { half: "landing", usedIn: null },
  "/design/primitives/toast": { half: "dashboard", usedIn: "Webhooks. Other screens still call the toast library directly." },
  "/design/layout": { half: "both", usedIn: "The landing pages and the dashboard shell." },
  "/design/responsive": { half: "landing", usedIn: "The landing pages." },
};

export const HALF_LABEL: Record<Half, string> = {
  dashboard: "Product",
  landing: "Editorial",
  both: "Product and Editorial",
};

/** The usage entry for a path, ignoring a trailing slash. */
export function usageFor(path: string | null): PageUsage | undefined {
  if (!path) return undefined;
  return USAGE[path.length > 1 ? path.replace(/\/+$/, "") : path];
}
