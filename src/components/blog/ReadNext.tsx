import { PostCards } from "@/components/blog/PostCards";
import { Section, SectionHead } from "@/components/ui/primitives";
import type { Post } from "@/lib/posts";

/** "Read next" under an article: the related articles, as cards. */
export function ReadNext({ posts }: { posts: Post[] }) {
  return (
    <Section aria-labelledby="read-next">
      <SectionHead eyebrow="Blog" id="read-next">
        Read <em>next.</em>
      </SectionHead>
      <PostCards posts={posts} className="mt-16" />
    </Section>
  );
}
