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
 * article. `feature`: the first card leads. It says so when its article is the `featured` one, it shows the description,
 * and from 576px of its own width a larger title and a drawing.
 */
export function PostCards({ posts, heading: H = "h3", feature = false, className = "" }: { posts: Post[]; heading?: "h2" | "h3"; feature?: boolean; className?: string }) {
  // The first card takes the room the others would leave empty, so the grid always ends flush: before ten cards in three
  // columns it is two columns wide, before nine it is a row of its own. One that leads is never a plain card: before
  // eleven it is two rows high too, and in two columns the last card closes the row it would have left open.
  const rest = posts.length - 1;
  const first = feature
    ? `sm:col-span-2 ${["lg:col-span-3", "", "lg:row-span-2"][rest % 3]}`
    : `${rest % 2 ? "" : "sm:col-span-2"} ${["lg:col-span-3", "lg:col-span-2", "lg:col-span-1"][rest % 3]}`;
  const last = feature && rest % 2 ? "sm:max-lg:col-span-2" : undefined;
  return (
    <ul className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {posts.map((p, i) => {
        const leads = feature && i === 0;
        return (
          <li key={p.slug} data-reveal className={i === 0 ? `@container ${first}` : i === rest ? last : undefined}>
            <Link href={`/blog/${p.slug}`} className={`group flex h-full flex-col gap-8 ${TILE} transition-colors duration-300 hover:bg-bg`}>
              <span className="flex flex-1 flex-col @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-8">
                <span className="flex max-w-[460px] flex-col gap-3 self-stretch">
                  <span className="mono-label flex flex-wrap items-center gap-x-3 gap-y-1.5 text-muted">
                    {leads && p.featured && (
                      <span className="flex items-center gap-2 text-fg">
                        <span className="size-1.5 rounded-full bg-accent" />
                        Featured
                      </span>
                    )}
                    <time dateTime={p.date.toISOString().slice(0, 10)}>{formatDate(p.date)}</time>
                  </span>
                  <H className={`text-pretty text-[22px] font-medium leading-[1.25] tracking-[-0.02em] text-fg ${leads ? "@xl:text-balance @xl:text-[28px] @xl:leading-[1.06] @xl:tracking-[-0.035em] @2xl:text-[34px]" : ""}`}>{p.title}</H>
                  {leads && <span className="text-pretty text-[15px] leading-[1.5] text-muted @xl:pt-1">{p.description}</span>}
                </span>
                {leads && <Illo name={DRAWINGS[p.tags[0]] ?? "change"} width={380} className="hidden h-auto w-[min(380px,46cqw)] shrink-0 @xl:block" />}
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
