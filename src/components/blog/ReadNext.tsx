import { PostCards } from "@/components/blog/PostCards";
import { Frame } from "@/components/ui/primitives";
import type { Post } from "@/lib/posts";

/**
 * "Read next" under an article: a band ruled by two hairlines across the section (inset-x-0, never past it),
 * a mono label with an orange tick, and the related articles as cards.
 */
export function ReadNext({ posts }: { posts: Post[] }) {
  return (
    <section aria-labelledby="read-next" className="relative mt-24 sm:mt-32">
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
      <span aria-hidden className="absolute inset-x-0 top-10 h-px bg-line" />
      <Frame className="pt-[72px]">
        <h2 id="read-next" className="mono-label flex items-center gap-3 text-[11px] text-muted">
          <span aria-hidden className="h-[13px] w-0.5 bg-accent" />
          Read next
        </h2>
        <PostCards posts={posts} className="mt-8" />
      </Frame>
    </section>
  );
}
