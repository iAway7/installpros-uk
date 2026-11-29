import { USAGE, type Half } from "../_data/usage";

export interface NavItem { href: string; label: string }
export interface NavGroup { group: string; items: NavItem[] }

/** Single source for the sidebar and the prev/next footer. */
export const NAV: NavGroup[] = [
  {
    group: "Foundations",
    items: [
      { href: "/design/foundations/color", label: "Color" },
      { href: "/design/foundations/typography", label: "Typography" },
      { href: "/design/foundations/density", label: "Density" },
      { href: "/design/foundations/spacing", label: "Spacing & radius" },
      { href: "/design/foundations/motion", label: "Motion" },
      { href: "/design/foundations/elevation", label: "Elevation & borders" },
    ],
  },
  { group: "Design tokens", items: [{ href: "/design/tokens", label: "Token architecture" }] },
  // Components grouped by the half they belong to (_data/usage.ts), then
  // alphabetical: a component list is something you arrive at knowing the name.
  ...componentGroups(),
  {
    group: "System",
    items: [
      { href: "/design/layout", label: "Layout system" },
      { href: "/design/responsive", label: "Responsive rules" },
      { href: "/design/accessibility", label: "Accessibility" },
    ],
  },
  {
    group: "Conventions",
    items: [
      { href: "/design/conventions/naming", label: "Naming" },
    ],
  },
];

export const FLAT: NavItem[] = NAV.flatMap((g) => g.items);

function componentGroups(): NavGroup[] {
  const pages: NavItem[] = [
    ["accordion", "Accordion"], ["badge", "Badge & Pill"], ["breadcrumbs", "Breadcrumbs"], ["button", "Button"],
    ["calendar", "Calendar"], ["card", "Card"], ["chart", "Chart"], ["choicebox", "Choicebox"], ["combobox", "Combobox"],
    ["copy-button", "Copy button"], ["empty-state", "Empty state"], ["error", "Error"], ["feedback", "Feedback"],
    ["fieldset", "Fieldset"], ["filters", "Filters"], ["info-tip", "Info tip"], ["input", "Input"], ["label", "Label"],
    ["menu", "Menu"], ["middle-truncate", "Middle truncate"], ["modal", "Modal"], ["note", "Note"],
    ["page-header", "Page header"], ["pagination", "Pagination"], ["popover", "Popover"], ["progress", "Progress"],
    ["project-banner", "Project banner"], ["radio", "Radio"], ["search-input", "Search input"], ["select", "Select"],
    ["selection", "Selection"], ["skeleton", "Skeleton"], ["stat", "Stat"], ["status-dot", "Status dot"],
    ["switch", "Switch"], ["table", "Table"], ["tabs", "Tabs"], ["textarea", "Textarea"], ["toast", "Toast"],
  ].map(([slug, label]) => ({ href: `/design/primitives/${slug}`, label }));
  const groups: [string, Half][] = [["Components · both halves", "both"], ["Components · dashboard", "dashboard"], ["Components · landing pages", "landing"]];
  return groups.map(([group, half]) => ({ group, items: pages.filter((p) => USAGE[p.href]?.half === half) }));
}
