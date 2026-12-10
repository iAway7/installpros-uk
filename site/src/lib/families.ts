import { QUOTE } from "./site";

/**
 * Which photo a page opens on and where its quote button goes, decided by the
 * slug. The WordPress pages all reused the same few renders; these are the
 * real install photos from the funnel.
 */
export interface Family {
  key: string;
  hero: string;
  detail: string;
  quote: string;
  quoteLabel: string;
}

const STARLINK_HOME: Family = {
  key: "starlink",
  hero: "/media/hero-uk-residential.webp",
  detail: "/media/install-roof-profile-1280.webp",
  quote: QUOTE.residential,
  quoteLabel: "Get a quote",
};
const STARLINK_BUSINESS: Family = {
  key: "commercial",
  hero: "/media/hero-commercial-rooftop.webp",
  detail: "/media/install-mount-profile-960.webp",
  quote: QUOTE.commercial,
  quoteLabel: "Get a quote",
};

const SECTOR_PHOTO: Record<string, string> = {
  construction: "/media/sector-construction.webp",
  agriculture: "/media/sector-farms.webp",
  retail: "/media/sector-retail.webp",
  logistics: "/media/sector-warehouses.webp",
  manufacturing: "/media/sector-warehouses.webp",
  events: "/media/sector-campsites.webp",
  "property-developers": "/media/sector-construction.webp",
};

/** The pages a Stripe payment link returns to. Rebuilt as confirmation pages in a later phase. */
export const AFTER_PAYMENT = /-booking(-payment)?$/;

export function familyFor(slug: string): Family {
  const fam = byProduct(slug);
  // Someone who has just paid is not shopping for a quote.
  if (AFTER_PAYMENT.test(slug)) return { ...fam, quote: QUOTE.contact, quoteLabel: "Talk to us" };
  return fam;
}

function byProduct(slug: string): Family {
  // Support, not a sale. WordPress sent "Speak to a human" to the quote form,
  // which then asked a customer with a fault for photos of their house.
  if (slug === "starlink-support") return { ...STARLINK_HOME, key: "support", quote: QUOTE.contact, quoteLabel: "Speak to a human" };
  if (slug === "starlink-installation-for-boats")
    return { key: "marine", hero: "/media/hero-marine-aerial.webp", detail: "/media/install-mount-open-960.webp", quote: QUOTE.marine, quoteLabel: "Get a quote" };
  if (slug === "starlink-installation-for-cars" || slug === "starlink-installation-for-campervan")
    return { key: "vehicles", hero: "/media/hero-vehicle-coastal-1440.webp", detail: "/media/install-motorhome-white-hero-1280.webp", quote: QUOTE.vehicles, quoteLabel: "Get a quote" };
  if (slug.startsWith("starlink-installation-for-") || slug === "commercial-starlink-installation") {
    const sector = slug.replace("starlink-installation-for-", "");
    return { ...STARLINK_BUSINESS, hero: SECTOR_PHOTO[sector] ?? STARLINK_BUSINESS.hero };
  }
  if (slug === "amazon-leo-installation" || slug === "project-kuiper-installation")
    return { key: "leo", hero: "/media/starlink-earth-from-orbit.webp", detail: "/media/install-roof-profile-1280.webp", quote: QUOTE.contact, quoteLabel: "Ask about Leo" };
  if (slug.startsWith("starlink-") || ["install-quote", "residential-starlink-installation", "satellite-broadband", "rural-broadband-installation", "internet-speed-test"].includes(slug))
    return STARLINK_HOME;
  if (slug === "hik-vision-installation" || slug === "outdoor-security-camera-installation")
    return { key: "cctv", hero: "/media/hikvision-hero-1620.webp", detail: "/media/hikvision-night-1920.webp", quote: QUOTE.cctv, quoteLabel: "Get a quote" };
  if (["business-security-systems", "office-security-systems", "warehouse-security-systems"].includes(slug))
    return { key: "cctv", hero: "/media/hikvision-night-1920.webp", detail: "/media/hikvision-hero-1620.webp", quote: QUOTE.cctv, quoteLabel: "Get a quote" };
  if (slug.includes("security") || slug.includes("alarm") || slug === "ajax-vision-installation")
    return { key: "security", hero: "/media/ajax-home-outside-1600.webp", detail: "/media/ajax-home-living-1600.webp", quote: QUOTE.ajax, quoteLabel: "Get a quote" };
  if (slug.includes("voip") || slug.includes("phone"))
    return { key: "voip", hero: "/media/voip-hero-2000.webp", detail: "/media/managed-cta-2000.webp", quote: QUOTE.contact, quoteLabel: "Talk to us" };
  if (slug.includes("network") || slug.includes("wifi"))
    return { key: "network", hero: "/media/connectivity-hero-2000.webp", detail: "/media/wifi-access-point.webp", quote: QUOTE.contact, quoteLabel: "Talk to us" };
  return { key: "other", hero: "/media/managed-hero-2000.webp", detail: "/media/install-street-1280.webp", quote: QUOTE.contact, quoteLabel: "Talk to us" };
}
