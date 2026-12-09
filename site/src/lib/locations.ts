/**
 * The /locations/ page of the WordPress site (page 231): an "Availability"
 * section, then a tab per nation linking the Starlink city and area pages.
 * The 12 regions and their order are the phone-only list in that section. In
 * the backup of 3 Dec 2026 its map (no longer on the live page) labels the
 * South East "Coming Soon", still open with the client, and has a stray
 * "West Flanders" point, dropped. The same pages are linked here. Changes:
 * the places are listed alphabetically under each nation, all at once instead
 * of in tabs, and Belfast, plain text in WordPress, is the Northern Ireland
 * page it was meant for (that page's SEO title is "Starlink Belfast").
 */
export const REGIONS = [
  "Northern Scotland",
  "Northern Ireland",
  "Yorkshire",
  "North West England",
  "North East England",
  "Wales",
  "West Midlands",
  "East Midlands",
  "East of England",
  "South West England",
  "South East England",
  "London",
] as const;

export interface Place {
  slug: string;
  name: string;
}

export const NATIONS: { name: string; places: Place[] }[] = [
  {
    name: "England",
    places: [
      { slug: "starlink-installation-birmingham", name: "Birmingham" },
      { slug: "starlink-installation-bristol", name: "Bristol" },
      { slug: "starlink-installation-cheltenham", name: "Cheltenham" },
      { slug: "starlink-installation-cornwall", name: "Cornwall" },
      { slug: "starlink-installation-cotswolds", name: "Cotswolds" },
      { slug: "starlink-installation-cumbria", name: "Cumbria" },
      { slug: "starlink-installation-devon", name: "Devon" },
      { slug: "starlink-installation-lake-district", name: "Lake District" },
      { slug: "starlink-installation-leeds", name: "Leeds" },
      { slug: "starlink-installation-london", name: "London" },
      { slug: "starlink-installation-manchester", name: "Manchester" },
      { slug: "starlink-installation-northumberland", name: "Northumberland" },
      { slug: "starlink-installation-nottingham", name: "Nottingham" },
      { slug: "starlink-installation-peak-district", name: "Peak District" },
    ],
  },
  {
    name: "Scotland",
    places: [
      { slug: "starlink-installation-scotland", name: "All of Scotland" },
      { slug: "starlink-installation-edinburgh", name: "Edinburgh" },
      { slug: "starlink-installation-glasgow", name: "Glasgow" },
    ],
  },
  {
    name: "Wales",
    places: [
      { slug: "starlink-installation-wales", name: "All of Wales" },
      { slug: "starlink-installation-cardiff", name: "Cardiff" },
    ],
  },
  {
    name: "Northern Ireland",
    places: [{ slug: "starlink-installation-northern-ireland", name: "Belfast and Northern Ireland" }],
  },
];
