import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // URLs of the old Astro site that search engines may still request
  async redirects() {
    return ["/sitemap-index.xml", "/sitemap-0.xml", "/blog-sitemap.xml"].map((source) => ({
      source,
      destination: "/sitemap.xml",
      permanent: true,
    }));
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
