import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { codeToHtml } from "shiki";

const DIR = path.join(process.cwd(), "content/blog");

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: Date;
  author: string;
  tags: string[];
  body: string;
};

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** Published posts from content/blog, newest first. Drafts are left out. */
export function getPosts(): Post[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
      return {
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        title: String(data.title),
        description: String(data.description ?? ""),
        date: new Date(data.date),
        author: String(data.author ?? "Nimzo team"),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        body: content,
        draft: Boolean(data.draft),
      };
    })
    .filter((p) => !(p as { draft: boolean }).draft)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

// Shiki has no Rego grammar; HCL shares its comments, strings, braces and numbers, so Rego blocks use that.
const LANGS: Record<string, string> = { hcl: "hcl", json: "json", rego: "hcl", shell: "shell", yaml: "yaml" };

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

/** Markdown to HTML. The content is written in this repo, so it is trusted. */
export async function renderMarkdown(src: string): Promise<string> {
  "use cache"; // highlighting is async work; cache it so the page prerenders
  return md.parse(src);
}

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
