import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { abs } from "@/lib/site";

// Only dates that mean something: an article's last edit, and for the blog index, which lists them all, the latest of
// those. The home page has no reliable edit date, so it has none rather than a build time that would change on every
// deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  return [
    { url: abs("/") },
    { url: abs("/blog"), lastModified: new Date(Math.max(...posts.map((p) => p.updated.getTime()))) },
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updated })),
  ];
}
