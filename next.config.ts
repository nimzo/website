import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Addresses that no longer exist and that search engines or shared links may still ask for: the sitemaps of the old
  // Astro site, and a comparison that another one replaced on the day it came out
  async redirects() {
    return [
      ...["/sitemap-index.xml", "/sitemap-0.xml", "/blog-sitemap.xml"].map((source) => ({
        source,
        destination: "/sitemap.xml",
        permanent: true,
      })),
      { source: "/blog/nimzo-vs-idp", destination: "/blog/nimzo-vs-backstage", permanent: true },
    ];
  },
  // The Astro site's share image and icon, still named in links shared before December 2026: answered with today's, in
  // one request where a redirect would take two
  async rewrites() {
    return [
      { source: "/og.png", destination: "/opengraph-image" },
      { source: "/favicon.svg", destination: "/icon.svg" },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // a drawing imported with `?raw` comes as its text, to be written into the page (src/lib/svg.ts)
      "*.svg": { condition: { query: "?raw" }, type: "text" },
    },
  },
};

export default nextConfig;
