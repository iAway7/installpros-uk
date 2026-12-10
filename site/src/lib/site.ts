/**
 * Facts about the business, in one place. Taken from the WordPress footer and
 * contact page (backup of 3 December 2026). Change them here, not in a page.
 */
export const SITE = {
  name: "Install Pros®",
  legalName: "Install Pros Group Ltd",
  companyNo: "14896859",
  vatNo: "GB456635174",
  address: "4 Imperial Square, Cheltenham, GL50 1QB",
  phone: "020 3397 7003",
  phoneHref: "tel:02033977003",
  hours: "Mon to Fri, 8am to 5pm",
  email: "admin@installpros.co.uk",
  /** Where the WordPress thank-you pages asked people to email their photos. */
  salesEmail: "sales@installpros.co.uk",
  whatsapp: "https://wa.me/447446112343",
  disclaimer:
    "We are independent installers of Starlink™ and Amazon LEO™ and have no affiliation to Starlink™, SpaceX™ or Amazon™.",
} as const;

/** Where the reviews live. The Google link is the Install Pros listing on Google Maps, the one the funnel uses. */
export const REVIEWS = {
  trustpilot: "https://uk.trustpilot.com/review/installpros.co.uk",
  google: "https://maps.app.goo.gl/UvqYwqVrAV6R9T5m6",
} as const;

/**
 * The two offices on the WordPress contact page, with its Google Maps links.
 * Addresses are kept as lines, postcode last (Royal Mail). Cheltenham's stays
 * its own literal: SITE.address is printed as the registered office, and the
 * terms name a different one, so the two may yet part.
 */
export const OFFICES = [
  {
    name: "Cheltenham, UK",
    address: ["4 Imperial Square", "Cheltenham", "GL50 1QB"],
    phone: SITE.phone,
    phoneHref: SITE.phoneHref,
    map: "https://maps.app.goo.gl/uHYm1oc7yCyLJUpS8",
  },
  {
    name: "Overijse, Belgium",
    address: ["Vriendschapsstraat 41", "3090 Overijse", "Belgium"],
    phone: "+32 472 52 72 25",
    phoneHref: "tel:+32472527225",
    map: "https://maps.app.goo.gl/DUzQnXhrUtbTPfwM8",
  },
] as const;

/**
 * Quote forms live on the funnel (get.installpros.co.uk), which already feeds
 * the lead pipeline. `src` says which page sent the visitor, and the funnel
 * keeps it in the lead's source URL. Never utm_source on an internal link: it
 * restarts the GA4 session and overwrites the real acquisition source.
 *
 * WordPress sent most of its buttons to /contact-details/, one shared form
 * that kept no record of the page someone came from. That address now
 * forwards to the funnel (next.config.mjs).
 */
const FUNNEL = "https://get.installpros.co.uk";
export const QUOTE = {
  residential: `${FUNNEL}/install-quote`,
  commercial: `${FUNNEL}/commercial-starlink-installation`,
  marine: `${FUNNEL}/starlink-installation-for-boats`,
  vehicles: `${FUNNEL}/starlink-installation-for-vehicles`,
  ajax: `${FUNNEL}/ajax-security-installation`,
  cctv: `${FUNNEL}/hikvision-cctv-installation`,
  contact: "/contact-us/",
} as const;

/**
 * `spot` names the button when it is not one in the page itself: the header or
 * the phone menu. The page name is encoded because, on a page that does not
 * exist, the header takes it from whatever address was typed.
 */
export function withSrc(href: string, src: string, spot?: string) {
  if (!href.startsWith("http")) return href;
  return `${href}${href.includes("?") ? "&" : "?"}src=site-${encodeURIComponent(src)}${spot ? `_${spot}` : ""}`;
}

/** A WhatsApp chat that opens with the first message written, so the team can see what the photos are for. */
export function whatsappUrl(message: string) {
  return `${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

/**
 * The header's quote button follows the page: on a security page it opens the
 * security form, not the Starlink one. Each group is one destination and the
 * pages that use it (see lib/header-quote.ts), by path with no slash at either
 * end; every other page gets the default. An empty href means no button, for
 * pages reached after a form or a payment.
 */
export interface HeaderQuoteGroup {
  href: string;
  label: string;
  paths: string[];
}
export const DEFAULT_QUOTE = { href: QUOTE.residential, label: "Get a quote" } as const;

export interface NavLink {
  label: string;
  href: string;
  note?: string;
}
export interface NavGroup {
  label: string;
  columns: { title: string; links: NavLink[] }[];
}

/** The WordPress "Main" menu, regrouped into four menus a visitor can scan. */
export const NAV: NavGroup[] = [
  {
    label: "Starlink",
    columns: [
      {
        title: "Installation",
        links: [
          { label: "Starlink installation", href: "/install-quote/", note: "Homes, supplied and fitted" },
          { label: "Residential", href: "/residential-starlink-installation/" },
          { label: "Commercial", href: "/commercial-starlink-installation/" },
          { label: "Satellite broadband", href: "/satellite-broadband/" },
          { label: "Rural broadband", href: "/rural-broadband-installation/" },
          { label: "Starlink support", href: "/starlink-support/" },
        ],
      },
      {
        title: "On the move",
        links: [
          { label: "Cars", href: "/starlink-installation-for-cars/" },
          { label: "Campervans", href: "/starlink-installation-for-campervan/" },
          { label: "Boats", href: "/starlink-installation-for-boats/" },
        ],
      },
      {
        title: "Other networks",
        links: [
          { label: "Amazon Leo", href: "/amazon-leo-installation/" },
          { label: "Project Kuiper", href: "/project-kuiper-installation/" },
          { label: "Welsh broadband scheme", href: "/starlink-installation-welsh-broadband-scheme/" },
          { label: "All locations", href: "/locations/" },
        ],
      },
    ],
  },
  {
    label: "Sectors",
    columns: [
      {
        title: "Hospitality",
        links: [
          { label: "Hotels", href: "/starlink-installation-for-hotels/" },
          { label: "Pubs and bars", href: "/starlink-installation-for-pubs/" },
          { label: "Restaurants", href: "/starlink-installation-for-restaurants/" },
          { label: "Airbnb and short lets", href: "/starlink-installation-for-airbnb/" },
          { label: "Events", href: "/starlink-installation-for-events/" },
        ],
      },
      {
        title: "Business",
        links: [
          { label: "Retail", href: "/starlink-installation-for-retail/" },
          { label: "Healthcare", href: "/starlink-installation-for-healthcare/" },
          { label: "Education", href: "/starlink-installation-for-education/" },
          { label: "Logistics", href: "/starlink-installation-for-logistics/" },
          { label: "Manufacturing", href: "/starlink-installation-for-manufacturing/" },
        ],
      },
      {
        title: "Land and sites",
        links: [
          { label: "Agriculture", href: "/starlink-installation-for-agriculture/" },
          { label: "Construction", href: "/starlink-installation-for-construction/" },
          { label: "Property developers", href: "/starlink-installation-for-property-developers/" },
          { label: "Solar farms", href: "/starlink-installation-for-solar-farms/" },
          { label: "Wind farms", href: "/starlink-installation-for-wind-farms/" },
        ],
      },
    ],
  },
  {
    label: "Security",
    columns: [
      {
        title: "Homes",
        links: [
          { label: "Security systems", href: "/security-systems/" },
          { label: "Home security", href: "/home-security-systems/" },
          { label: "Rural properties", href: "/home-security-systems-for-rural-properties/" },
          { label: "Home alarms", href: "/home-alarm-system-installation/" },
          { label: "Wireless alarms", href: "/wireless-house-alarm-installation/" },
        ],
      },
      {
        title: "Business",
        links: [
          { label: "Business security", href: "/business-security-systems/" },
          { label: "Office security", href: "/office-security-systems/" },
          { label: "Warehouse security", href: "/warehouse-security-systems/" },
          { label: "Outdoor cameras", href: "/outdoor-security-camera-installation/" },
        ],
      },
      {
        title: "Brands",
        links: [
          { label: "Ajax", href: "/ajax-vision-installation/" },
          { label: "Hikvision", href: "/hik-vision-installation/" },
          { label: "Support plan", href: "/installpros-security-support-plan/" },
        ],
      },
    ],
  },
  {
    label: "More services",
    columns: [
      {
        title: "Networks",
        links: [
          { label: "Home network", href: "/home-network-installation/" },
          { label: "Commercial Wi-Fi", href: "/commercial-wifi-installation/" },
          { label: "Commercial network", href: "/commercial-network-installation/" },
        ],
      },
      {
        title: "Phones",
        links: [
          { label: "VoIP for homes", href: "/voip-phone-systems/" },
          { label: "VoIP for business", href: "/voip-phone-systems-for-businesses/" },
          { label: "Business phone systems", href: "/business-phone-system-installers/" },
        ],
      },
      {
        title: "Smart home",
        links: [
          { label: "Home automation", href: "/home-automation-installers/" },
          { label: "Digital signage", href: "/digital-signage-installation/" },
          { label: "Gaming simulators", href: "/gaming-simulators/" },
          { label: "Christmas lights", href: "/christmas-lights-installation/" },
        ],
      },
    ],
  },
];

export const TOP_LINKS: NavLink[] = [
  { label: "Reviews", href: "/customer-reviews/" },
  { label: "Contact", href: "/contact-us/" },
];

export const FOOTER_LINKS: { title: string; links: NavLink[] }[] = [
  {
    title: "Starlink",
    links: [
      { label: "Starlink installation", href: "/install-quote/" },
      { label: "Commercial", href: "/commercial-starlink-installation/" },
      { label: "Vehicles", href: "/starlink-installation-for-cars/" },
      { label: "Boats", href: "/starlink-installation-for-boats/" },
      { label: "Starlink support", href: "/starlink-support/" },
      { label: "Locations", href: "/locations/" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Security systems", href: "/security-systems/" },
      { label: "Home networks", href: "/home-network-installation/" },
      { label: "VoIP phones", href: "/voip-phone-systems/" },
      { label: "Home automation", href: "/home-automation-installers/" },
      { label: "Digital signage", href: "/digital-signage-installation/" },
      { label: "Gaming simulators", href: "/gaming-simulators/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Reviews", href: "/customer-reviews/" },
      { label: "Contact us", href: "/contact-us/" },
      { label: "Blog", href: "/blog/" },
      { label: "Install Pros® Certified", href: "/install-pros-certified/" },
      { label: "Terms and conditions", href: "/terms-and-conditions/" },
      { label: "Privacy policy", href: "/privacy-policy/" },
      { label: "Modern slavery statement", href: "/modern-slavery-statement/" },
    ],
  },
];
