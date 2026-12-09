import { formatDate, type Post } from "@/lib/posts";

/** Tags, date and (on an article) the author, as one mono line. */
export function PostMeta({ post, author = false }: { post: Pick<Post, "tags" | "date" | "author">; author?: boolean }) {
  return (
    <p className="mono-label flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] tracking-[0.1em] text-subtle">
      {post.tags.map((t) => (
        <span key={t} className="text-accent-ink">
          {t}
        </span>
      ))}
      <time dateTime={post.date.toISOString().slice(0, 10)}>{formatDate(post.date)}</time>
      {author && <span>By {post.author}</span>}
    </p>
  );
}
