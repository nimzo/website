import Link from "next/link";
import { PostMeta } from "@/components/blog/PostMeta";
import type { Post } from "@/lib/posts";

/** The article rows of the blog index, also used for "Related articles" under an article. */
export function PostList({ posts, heading: H = "h2", className = "" }: { posts: Post[]; heading?: "h2" | "h3"; className?: string }) {
  return (
    <ul className={`border-t border-line ${className}`}>
      {posts.map((p) => (
        <li key={p.slug} className="border-b border-line">
          <Link href={`/blog/${p.slug}`} className="group grid gap-3 py-8 md:grid-cols-[1fr_auto] md:items-start md:gap-12">
            <div className="max-w-3xl">
              <PostMeta post={p} />
              <H className="mt-3 text-balance text-2xl font-medium leading-tight tracking-[-0.02em] transition-colors duration-300 group-hover:text-accent-ink sm:text-[28px]">
                {p.title}
              </H>
              <p className="mt-3 text-pretty text-[16px] leading-relaxed text-muted">{p.description}</p>
            </div>
            <span aria-hidden className="mono-label hidden pt-1 text-[10px] text-subtle transition-transform duration-500 group-hover:translate-x-1 md:block">
              Read →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
