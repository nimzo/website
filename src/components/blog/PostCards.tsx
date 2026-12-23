import Link from "next/link";
import { Illo } from "@/components/illos/Illo";
import type { IlloName } from "@/components/illos/data";
import { Icon } from "@/components/ui/Icon";
import { TILE } from "@/components/ui/primitives";
import { formatDate, type Post } from "@/lib/posts";

/** The drawing that goes with an article's first tag, on the one card with room for it. */
const DRAWINGS: Record<string, IlloName> = {
  "AI agents": "machine",
  Drift: "fix",
  "Platform engineering": "machine",
  "Policy as code": "rules",
  Security: "audit",
  Terraform: "stack",
};

/**
 * Article cards, in 3, 2 or 1 columns: date, title, author. Used by the blog index and by "Read next" under every
 * article. `feature`: the first card also shows the article's description from 576px wide, and a drawing from 672px.
 */
export function PostCards({ posts, heading: H = "h3", feature = false, className = "" }: { posts: Post[]; heading?: "h2" | "h3"; feature?: boolean; className?: string }) {
  // The first card takes the room the last row would leave empty, so the grid always ends flush: eleven cards in
  // three columns are four full rows once the first one is two columns wide.
  const spare = (columns: number) => columns - 1 - ((posts.length - 1) % columns);
  const first = `@container ${["", "sm:col-span-2"][spare(2)]} ${["lg:col-span-1", "lg:col-span-2", "lg:col-span-3"][spare(3)]}`;
  return (
    <ul className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {posts.map((p, i) => {
        const featured = feature && i === 0;
        return (
          <li key={p.slug} data-reveal className={i === 0 ? first : undefined}>
            <Link href={`/blog/${p.slug}`} className={`group flex h-full flex-col gap-8 ${TILE} transition-colors duration-300 hover:bg-bg`}>
              <span className="flex flex-1 flex-col @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-8">
                <span className="flex max-w-[460px] flex-col gap-3 self-stretch">
                  <time dateTime={p.date.toISOString().slice(0, 10)} className="mono-label text-muted">
                    {formatDate(p.date)}
                  </time>
                  <H className={`text-pretty text-[22px] font-medium leading-[1.25] tracking-[-0.02em] text-fg ${featured ? "@2xl:text-balance @2xl:text-[34px] @2xl:leading-[1.06] @2xl:tracking-[-0.035em]" : ""}`}>{p.title}</H>
                  {featured && <span className="hidden text-pretty pt-1 text-[15px] leading-[1.5] text-muted @xl:block">{p.description}</span>}
                </span>
                {featured && <Illo name={DRAWINGS[p.tags[0]] ?? "change"} width={300} className="hidden h-auto w-[min(300px,38cqw)] shrink-0 @2xl:block" />}
              </span>
              <span className="flex items-center justify-between gap-4 text-[14px] text-muted">
                {p.author}
                <span className="grid size-[30px] shrink-0 place-items-center rounded-full border border-line-strong text-fg transition-colors duration-500 ease-out-soft group-hover:border-inverse group-hover:bg-inverse group-hover:text-on-inverse">
                  <Icon name="arrowRight" size={14} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
