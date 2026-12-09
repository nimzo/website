import type { Metadata } from "next";
import Link from "next/link";
import { BlogShell } from "@/components/blog/BlogShell";
import { PostMeta } from "@/components/blog/PostMeta";
import { Eyebrow } from "@/components/ui/primitives";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog · Nimzo",
  description: "Practical guides on IaC, policy as code and running infrastructure safely, whoever or whatever writes the change.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <BlogShell>
      <header className="max-w-3xl">
        <Eyebrow>Blog</Eyebrow>
        <h1 className="display mt-6 text-balance text-[40px] leading-[1.05] sm:text-[56px]">
          Practical guides on infrastructure <em>factory.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-[17px] leading-relaxed text-muted">
          IaC, policy as code and running infrastructure safely, whoever or whatever writes the change.
        </p>
      </header>
      <ul className="mt-16 border-t border-line">
        {posts.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link
              href={`/blog/${p.slug}`}
              className="group grid gap-3 py-8 md:grid-cols-[1fr_auto] md:items-start md:gap-12"
            >
              <div className="max-w-3xl">
                <PostMeta post={p} />
                <h2 className="mt-3 text-balance text-2xl font-medium leading-tight tracking-[-0.02em] transition-colors duration-300 group-hover:text-accent-ink sm:text-[28px]">
                  {p.title}
                </h2>
                <p className="mt-3 text-pretty text-[16px] leading-relaxed text-muted">{p.description}</p>
              </div>
              <span aria-hidden className="mono-label hidden pt-1 text-[10px] text-subtle transition-transform duration-500 group-hover:translate-x-1 md:block">
                Read →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </BlogShell>
  );
}
