/** @type {import('next').NextConfig} */
const nextConfig = {
  // WordPress URLs end in a slash. Keeping them identical is what lets the
  // rankings carry over when the domain moves.
  trailingSlash: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      // WordPress paged the blog 10 at a time; the new index lists every post.
      { source: "/blog/page/:n/", destination: "/blog/", permanent: true },
      { source: "/category/:slug/page/:n/", destination: "/category/:slug/", permanent: true },
      // WordPress's shared quote form, where its header button and most of its
      // "Get a quote" links went. Quotes now start on the funnel, so anyone
      // arriving at the old address is sent there; the query string (campaign
      // tags, gclid) travels with them. Temporary, in case the page comes
      // back. Keep the address in step with QUOTE.residential in src/lib/site.ts.
      // The commercial page's buttons marked their leads on that form with
      // ?utm_content=commercial, so those go to the commercial form. This rule
      // must stay above the general one.
      {
        source: "/contact-details/",
        has: [{ type: "query", key: "utm_content", value: "commercial" }],
        destination: "https://get.installpros.co.uk/commercial-starlink-installation?src=site-contact-details",
        permanent: false,
      },
      {
        source: "/contact-details/",
        destination: "https://get.installpros.co.uk/install-quote?src=site-contact-details",
        permanent: false,
      },
      // The front page's own slug: WordPress sent it home, and so do we.
      { source: "/all-in-one-installation-services/", destination: "/", permanent: true },
      // The one Rank Math redirect on the old site.
      { source: "/prject-kuiper-installation/", destination: "/project-kuiper-installation/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Belt and braces with robots.ts and the meta tag: the temporary
        // address must never be indexed.
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
