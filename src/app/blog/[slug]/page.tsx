import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCta } from "@/components/blog/ArticleCta";
import { ArticleFigure } from "@/components/blog/ArticleFigure";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { AuthorCard, Byline, PICTURES } from "@/components/blog/Author";
import { ReadNext } from "@/components/blog/ReadNext";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { PageShell } from "@/components/sections/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqList } from "@/components/ui/FaqList";
import { ArrowLink, Section } from "@/components/ui/primitives";
import {
  articleParts,
  getPost,
  getPosts,
  h2Sections,
  readingMinutes,
  relatedPosts,
  renderMarkdown,
  splitFaq,
  titleParts,
  toText,
  wordCount,
  type Post as PostData,
} from "@/lib/posts";
import { BLOG_ID, ORG_ID, abs, breadcrumbLd, organizationLd, pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

/** "Title · Nimzo", unless that is too long for a search result or the title already names Nimzo; then the title alone. */
const searchTitle = (title: string) => (title.includes("Nimzo") || `${title} · Nimzo`.length > 60 ? title : `${title} · Nimzo`);

/** "Nimzo team" is the company itself; any other name is a person. */
const authorLd = ({ author }: PostData) =>
  author === "Nimzo team" ? { "@id": ORG_ID } : { "@type": "Person", name: author, ...(PICTURES[author] && { image: abs(PICTURES[author].src) }) };

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: searchTitle(post.title),
    socialTitle: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    article: { author: post.author, publishedTime: post.date.toISOString(), modifiedTime: post.updated.toISOString(), tags: post.tags },
  });
}

// From 1280px the article sits between two sticky rails: "In this article" on the left, the call to action and the
// share links on the right. Below that it is one column, and the share links follow the article.
const RAIL_TOP = "sticky top-[112px] max-h-[calc(100svh-136px)] overflow-y-auto"; // clears the floating nav

export default async function Post({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = abs(`/blog/${post.slug}`);
  const { main, faq } = splitFaq(post.body);
  const html = await renderMarkdown(main);
  const faqHtml = await Promise.all(faq.map((f) => renderMarkdown(f.a)));
  const minutes = readingMinutes(post.body);
  const toc = [...h2Sections(html), ...(faq.length ? [{ id: "faq", text: "FAQ" }] : [])];
  const related = relatedPosts(post);
  const [before, accent, after] = titleParts(post);

  return (
    <PageShell navHides>
      <Section first>
        {/* grid-cols-1 (minmax(0,1fr)) so long code lines scroll inside their block instead of widening the column */}
        <article className="grid grid-cols-1 xl:grid-cols-[minmax(220px,1fr)_minmax(0,680px)_minmax(220px,1fr)] xl:gap-x-8">
          {/* over two columns, so the title keeps its width where the middle column is narrower */}
          <header className="mx-auto w-full max-w-[680px] xl:col-span-2 xl:col-start-2 xl:row-start-1 xl:mx-0">
            <ArrowLink href="/blog" back>
              Blog
            </ArrowLink>
            <h1 className="display mt-8 text-balance text-[40px] leading-[1.02] sm:text-[52px] xl:text-[60px]">
              {before}
              {accent && <em>{accent}</em>}
              {after}
            </h1>
            <div className="mt-8">
              <Byline post={post} minutes={minutes} />
            </div>
          </header>

          <aside className="hidden xl:col-start-1 xl:row-start-2 xl:mt-16 xl:block xl:max-w-[240px]">
            <div className={RAIL_TOP}>
              <ArticleToc items={toc} />
            </div>
          </aside>

          <div className="mx-auto mt-12 w-full max-w-[680px] xl:col-start-2 xl:row-start-2 xl:mt-16">
            {articleParts(html).map((part, i) =>
              "html" in part ? <div key={i} className="prose-nimzo" dangerouslySetInnerHTML={{ __html: part.html }} /> : <ArticleFigure key={i} {...part} />,
            )}
            {faq.length > 0 && (
              <section aria-labelledby="faq" className="mt-14">
                {/* one of the article's own h2 headings */}
                <div className="prose-nimzo">
                  <h2 id="faq">FAQ</h2>
                </div>
                <div className="mt-6 border-t border-line-strong">
                  <FaqList items={faq.map((f, i) => ({ q: f.q, a: [faqHtml[i]] }))} html idPrefix="post-faq" />
                </div>
              </section>
            )}
            <AuthorCard post={post} rule={faq.length === 0} />
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6 xl:hidden">
              <p className="mono-label text-muted">Share</p>
              <ShareLinks url={url} title={post.title} />
            </div>
          </div>

          <aside className="hidden xl:col-start-3 xl:row-start-2 xl:mt-16 xl:block xl:w-full xl:max-w-[240px] xl:justify-self-end">
            <div className={RAIL_TOP}>
              <ArticleCta />
              <ShareLinks url={url} title={post.title} className="mt-3 justify-center" />
            </div>
          </aside>
        </article>
      </Section>
      {related.length > 0 && <ReadNext posts={related} />}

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
            timeRequired: `PT${minutes}M`,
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
    </PageShell>
  );
}
