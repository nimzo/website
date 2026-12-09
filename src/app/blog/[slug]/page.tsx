import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogShell } from "@/components/blog/BlogShell";
import { PostList } from "@/components/blog/PostList";
import { PostMeta } from "@/components/blog/PostMeta";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqList } from "@/components/ui/FaqList";
import { getPost, getPosts, relatedPosts, renderMarkdown, splitFaq, toText, wordCount, type Post as PostData } from "@/lib/posts";
import { BLOG_ID, ORG_ID, abs, breadcrumbLd, organizationLd, pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

/** "Title · Nimzo", unless that is too long for a search result; then the title alone. */
const searchTitle = (title: string) => (`${title} · Nimzo`.length <= 60 ? `${title} · Nimzo` : title);

/** "Nimzo team" is the company itself; any other name is a person. */
const authorLd = (post: PostData) => (post.author === "Nimzo team" ? { "@id": ORG_ID } : { "@type": "Person", name: post.author });

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: searchTitle(post.title),
    socialTitle: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    article: { publishedTime: post.date.toISOString(), modifiedTime: post.updated.toISOString(), tags: post.tags },
  });
}

export default async function Post({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = abs(`/blog/${post.slug}`);
  const { main, faq } = splitFaq(post.body);
  const html = await renderMarkdown(main);
  const faqHtml = await Promise.all(faq.map((f) => renderMarkdown(f.a)));
  const related = relatedPosts(post);

  return (
    <BlogShell>
      <article className="mx-auto max-w-[760px]">
        <Link href="/blog" className="mono-label link-u text-[10px] tracking-[0.1em] text-muted hover:text-fg">
          ← Blog
        </Link>
        <div className="mt-8">
          <PostMeta post={post} author />
        </div>
        <h1 className="display mt-4 text-balance text-[36px] leading-[1.08] sm:text-[52px]">{post.title}</h1>
        <div className="prose-nimzo mt-10" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      {faq.length > 0 && (
        <section aria-labelledby="faq" className="mx-auto mt-12 max-w-[760px]">
          {/* same size and weight as the article's own h2 headings (.prose-nimzo h2) */}
          <h2 id="faq" className="scroll-mt-[110px] text-balance text-[28px] font-medium leading-[1.2] tracking-[-0.025em] text-fg">
            Frequently asked questions
          </h2>
          <div className="mt-6 border-t border-line-strong">
            <FaqList items={faq.map((f, i) => ({ q: f.q, a: [faqHtml[i]] }))} html idPrefix="post-faq" />
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="related" className="mx-auto mt-20 max-w-[760px] sm:mt-28">
          <h2 id="related" className="mono-label text-[10px] tracking-[0.1em] text-subtle">
            Related articles
          </h2>
          <PostList posts={related} heading="h3" className="mt-4" />
        </section>
      )}
      <JsonLd
        graph={[
          organizationLd,
          { "@type": "Blog", "@id": BLOG_ID, url: abs("/blog"), name: "Nimzo blog", publisher: { "@id": ORG_ID } },
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            headline: post.title,
            description: post.description,
            url,
            mainEntityOfPage: url,
            image: `${url}/opengraph-image`,
            datePublished: post.date.toISOString(),
            dateModified: post.updated.toISOString(),
            author: authorLd(post),
            publisher: { "@id": ORG_ID },
            isPartOf: { "@id": BLOG_ID },
            articleSection: post.tags[0],
            keywords: [...new Set([...(post.keyword ? [post.keyword] : []), ...post.tags])].join(", "),
            wordCount: wordCount(post.body),
            inLanguage: "en",
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Blog", "/blog"],
            [post.title, `/blog/${post.slug}`],
          ]),
          ...(faq.length
            ? [
                {
                  "@type": "FAQPage",
                  "@id": `${url}#faq`,
                  mainEntity: faq.map((f, i) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: toText(faqHtml[i]) },
                  })),
                },
              ]
            : []),
        ]}
      />
    </BlogShell>
  );
}
