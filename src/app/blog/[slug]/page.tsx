import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogShell } from "@/components/blog/BlogShell";
import { PostMeta } from "@/components/blog/PostMeta";
import { FaqList } from "@/components/ui/FaqList";
import { getPost, getPosts, renderMarkdown, splitFaq } from "@/lib/posts";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} · Nimzo`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date.toISOString() },
  };
}

export default async function Post({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { main, faq } = splitFaq(post.body);
  const html = await renderMarkdown(main);
  const faqHtml = await Promise.all(faq.map((f) => renderMarkdown(f.a)));
  const strip = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date.toISOString(),
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: "Nimzo" },
  };
  return (
    <BlogShell>
      <article className="mx-auto max-w-[760px]">
        <Link href="/blog" className="mono-label link-u text-[10px] tracking-[0.1em] text-muted hover:text-fg">
          ← Blog
        </Link>
        <div className="mt-8">
          <PostMeta post={post} />
        </div>
        <h1 className="display mt-4 text-balance text-[36px] leading-[1.08] sm:text-[52px]">{post.title}</h1>
        <div className="prose-nimzo mt-10" dangerouslySetInnerHTML={{ __html: html }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </article>
      {faq.length > 0 && (
        <section aria-label="FAQ" className="mx-auto mt-16 max-w-[760px] border-t border-line-strong sm:mt-20">
          <FaqList items={faq.map((f, i) => ({ q: f.q, a: [faqHtml[i]] }))} html idPrefix="post-faq" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faq.map((f, i) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(faqHtml[i]) } })),
              }),
            }}
          />
        </section>
      )}
    </BlogShell>
  );
}
