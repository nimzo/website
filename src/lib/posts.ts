import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { cacheLife } from "next/cache";
import { codeToHtml } from "shiki";

const DIR = path.join(process.cwd(), "content/blog");

export type Post = {
  slug: string;
  title: string;
  /** Frontmatter `accent`: the words of the title set in the orange serif, as they are written in the title. */
  accent?: string;
  description: string;
  date: Date;
  /** Frontmatter `updated`, when an article is revised; falls back to `date`. */
  updated: Date;
  author: string;
  tags: string[];
  /** Frontmatter `primary_keyword`: the search query the article is written for. */
  keyword?: string;
  /** Frontmatter `compare`, "Nimzo vs …" comparisons only: the article's label under Compare in the nav's Resources menu. */
  compare?: string;
  /** Frontmatter `compare_order`: its place in that list, lowest first. */
  compareOrder: number;
  /** Frontmatter `featured`: the article leads the blog index, even when newer ones come out. */
  featured: boolean;
  body: string;
};

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** Published posts from content/blog, newest first. Drafts are left out. */
export function getPosts(): Post[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .flatMap((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
      if (data.draft) return [];
      const date = new Date(data.date);
      return [
        {
          slug: String(data.slug ?? f.replace(/\.md$/, "")),
          title: String(data.title),
          accent: data.accent ? String(data.accent) : undefined,
          description: String(data.description ?? ""),
          date,
          updated: data.updated ? new Date(data.updated) : date,
          author: String(data.author ?? "Nimzo team"),
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          keyword: data.primary_keyword ? String(data.primary_keyword) : undefined,
          compare: data.compare ? String(data.compare) : undefined,
          compareOrder: Number(data.compare_order ?? Infinity),
          featured: data.featured === true,
          body: content,
        },
      ];
    })
    // newest first; articles of the same day keep their `compare_order` (the Compare list's order)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.compareOrder - b.compareOrder);
}

/** In the blog index's order: the `featured` article (the newest one, if several say so), then the others, newest first. */
export function indexPosts(): Post[] {
  const posts = getPosts();
  const lead = posts.find((p) => p.featured);
  return lead ? [lead, ...posts.filter((p) => p !== lead)] : posts;
}

/** The comparison articles for the nav's Compare list, by `compare_order`. */
export const comparePosts = () =>
  getPosts()
    .flatMap((p) => (p.compare ? [{ ...p, compare: p.compare }] : []))
    .sort((a, b) => a.compareOrder - b.compareOrder);

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** The title around its accent: the words before it, the accent, the words after. Without one, the whole title comes first. */
export function titleParts({ title, accent = "" }: Post): [before: string, accent: string, after: string] {
  const at = accent ? title.lastIndexOf(accent) : -1;
  return at < 0 ? [title, "", ""] : [title.slice(0, at), accent, title.slice(at + accent.length)];
}

/**
 * Up to `n` other posts, the ones sharing the most tags first. On a tie, the ones that come after this post in the list
 * (going round at its end), not the newest: those would be under every article, and most of the older ones under none.
 */
export function relatedPosts(post: Post, n = 3): Post[] {
  const posts = getPosts();
  const at = posts.findIndex((p) => p.slug === post.slug);
  const shared = (p: Post) => p.tags.filter((t) => post.tags.includes(t)).length;
  return [...posts.slice(at + 1), ...posts.slice(0, at)].sort((a, b) => shared(b) - shared(a)).slice(0, n);
}

/** Words in the article body, for structured data. */
export const wordCount = (md: string) => md.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;

/** Reading time in minutes, at 220 words a minute. */
export const readingMinutes = (md: string) => Math.max(1, Math.round(wordCount(md) / 220));

/** The h2 sections of rendered article HTML (their ids come from addHeadingIds), for the "In this article" list. */
export const h2Sections = (html: string) =>
  [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], text: toText(m[2]) }));

// Shiki has no Rego grammar; HCL shares its comments, strings, braces and numbers, so Rego blocks use that.
const LANGS: Record<string, string> = { diff: "diff", hcl: "hcl", json: "json", rego: "hcl", shell: "shell", yaml: "yaml" };

// Fenced code is highlighted with the VS Code "Dark+" theme.
const md = new Marked({
  gfm: true,
  async: true,
  walkTokens: async (t) => {
    if (t.type !== "code") return;
    const lang = (t.lang && LANGS[t.lang]) || "text";
    const html = await codeToHtml(t.text, { lang, theme: "dark-plus" });
    Object.assign(t, { type: "html", block: true, text: html + "\n" });
  },
});

const slugify = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Gives every h2 and h3 an id, so sections can be linked to (and cited) directly. */
function addHeadingIds(html: string) {
  const seen = new Map<string, number>();
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level: string, inner: string) => {
    const base = slugify(inner) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return `<h${level} id="${n ? `${base}-${n}` : base}">${inner}</h${level}>`;
  });
}

/**
 * Links inside an article open in a new tab, so the reader keeps the article open: links to other articles, to the
 * rest of the site and to other sites (those also send no referrer). A link to a section of the same article
 * (`#faq`) scrolls there in place. Only articles do this: elsewhere a link opens in the same tab, unless it goes to
 * another site.
 */
const newTabLinks = (html: string) =>
  html.replace(/<a href="([^"]*)"/g, (a, href: string) =>
    href.startsWith("#") ? a : `${a} target="_blank" rel="${/^https?:\/\//.test(href) ? "noopener noreferrer" : "noopener"}"`,
  );

/** A numbered source, `[[1]]` in the markdown, comes out as a link on its number alone: the brackets join it, to give more to click. */
const numberedLinks = (html: string) => html.replace(/\[(<a [^>]*>)(\d+)<\/a>\]/g, "$1[$2]</a>");

/**
 * A table wider than the text scrolls sideways in a box of its own. The box takes the keyboard's focus, so it scrolls
 * without a mouse too, and it is named by the heading above it.
 */
function boxTables(html: string) {
  let heading = "";
  return html.replace(/<h[23] id="([^"]+)">|<table>|<\/table>/g, (tag, id?: string) => {
    if (id) heading = id;
    if (tag === "<table>") return `<div class="table-box" role="region" tabindex="0"${heading && ` aria-labelledby="${heading}"`}><table>`;
    return tag === "</table>" ? "</table></div>" : tag;
  });
}

/** Markdown to HTML. The content is written in this repo, so it is trusted. */
export async function renderMarkdown(src: string): Promise<string> {
  "use cache"; // highlighting is async work; cache it so the page prerenders
  cacheLife("max"); // an article changes only with a deploy; by default the server would build it again every 15 minutes
  return newTabLinks(numberedLinks(boxTables(addHeadingIds(await md.parse(src)))));
}

export type ArticlePart = { html: string } | { figure: string; title: string; caption: string };

/**
 * Cuts rendered article HTML at its diagrams. An article places one with a line of its own, written like an image:
 * `![Its title](figure:name "Its caption")`. The names are in ArticleFigure.tsx.
 */
export function articleParts(html: string): ArticlePart[] {
  // split() leaves what the groups matched between the pieces: html, name, title, caption, html, name…
  const bits = html.split(/<p><img src="figure:([\w-]+)" alt="([^"]*)" title="([^"]*)"><\/p>/);
  return bits.flatMap((bit, i): ArticlePart[] =>
    i % 4 === 0 ? [{ html: bit }] : i % 4 === 1 ? [{ figure: bit, title: toText(bits[i + 1]), caption: toText(bits[i + 2]) }] : [],
  );
}

/** An article's markdown with its diagrams named in words, for readers that only get the text (llms-full.txt). */
export const figuresInWords = (src: string) => src.replace(/^!\[(.*)\]\(figure:[\w-]+ "(.*)"\)$/gm, "Figure: $1. $2.");

export type FaqItem = { q: string; a: string };

/** Splits the trailing "## FAQ" section (### question, answer below) off an article body. */
export function splitFaq(body: string): { main: string; faq: FaqItem[] } {
  const m = body.match(/^## FAQ\s*$/m);
  if (!m || m.index === undefined) return { main: body, faq: [] };
  const faq = body
    .slice(m.index + m[0].length)
    .split(/^### /m)
    .slice(1)
    .map((chunk) => {
      const [q, ...rest] = chunk.split("\n");
      return { q: q.trim(), a: rest.join("\n").trim() };
    });
  return { main: body.slice(0, m.index).trimEnd(), faq };
}

/** Plain text of rendered HTML, for structured data and feeds. */
export const toText = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
