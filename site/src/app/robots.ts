import type { MetadataRoute } from "next";

/** Temporary address: keep every crawler out until the domain moves over. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
