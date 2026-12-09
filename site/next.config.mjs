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
