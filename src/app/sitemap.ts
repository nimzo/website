import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { abs } from "@/lib/site";

// Only dates that mean something: an article's last edit, and the blog index's newest article. The home page has
// no reliable edit date, so it has none rather than a build time that would change on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  return [
    { url: abs("/") },
    { url: abs("/blog"), lastModified: posts[0]?.date },
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updated })),
  ];
}
