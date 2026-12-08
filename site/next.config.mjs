/** @type {import('next').NextConfig} */
const nextConfig = {
  // WordPress URLs end in a slash. Keeping them identical is what lets the
  // rankings carry over when the domain moves.
  trailingSlash: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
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
