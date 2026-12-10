import Link from "next/link";
import { newTab } from "@/lib/links";
import { formatDate, type Post } from "@/lib/posts";

/**
 * Article cards (3, 2 or 1 columns, with space between them): date, title, author. Used by the blog index and by
 * "Read next" under every article. A card opens its article in a new tab, so there is nothing to prefetch.
 */
export function PostCards({ posts, heading: H = "h3", className = "" }: { posts: Post[]; heading?: "h2" | "h3"; className?: string }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 ${className}`}>
      {posts.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/blog/${p.slug}`}
            {...newTab(`/blog/${p.slug}`)}
            prefetch={false}
            className="group flex h-full flex-col gap-3 border border-line bg-bg p-6 transition-colors duration-300 hover:border-line-strong hover:bg-card"
          >
            <time dateTime={p.date.toISOString().slice(0, 10)} className="mono-label text-[10px] tracking-[0.08em] text-subtle">
              {formatDate(p.date)}
            </time>
            <H className="text-pretty text-[18px] font-medium leading-[1.25] tracking-[-0.01em] text-fg transition-colors duration-300 group-hover:text-accent-ink">
              {p.title}
            </H>
            <span className="mt-auto flex items-center justify-between gap-4 pt-2 text-[14px] text-subtle">
              <span>{p.author}</span>
              <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1 group-hover:text-accent-ink">
                ›
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
