import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogShell } from "@/components/blog/BlogShell";
import { PostMeta } from "@/components/blog/PostMeta";
import { getPost, getPosts, renderMarkdown } from "@/lib/posts";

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
  const html = await renderMarkdown(post.body);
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
    </BlogShell>
  );
}
