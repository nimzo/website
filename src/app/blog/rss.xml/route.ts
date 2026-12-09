import { getPosts } from "@/lib/posts";
import { BLOG_DESCRIPTION, abs } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed of the blog, prerendered at build. */
export function GET() {
  const posts = getPosts();
  const items = posts
    .map((p) => {
      const url = abs(`/blog/${p.slug}`);
      return [
        "<item>",
        `<title>${esc(p.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${p.date.toUTCString()}</pubDate>`,
        `<description>${esc(p.description)}</description>`,
        ...p.tags.map((t) => `<category>${esc(t)}</category>`),
        "</item>",
      ].join("");
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Nimzo blog</title>
<link>${abs("/blog")}</link>
<description>${esc(BLOG_DESCRIPTION)}</description>
<language>en</language>
<atom:link href="${abs("/blog/rss.xml")}" rel="self" type="application/rss+xml"/>
${posts.length ? `<lastBuildDate>${new Date(Math.max(...posts.map((p) => p.updated.getTime()))).toUTCString()}</lastBuildDate>` : ""}
${items}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
