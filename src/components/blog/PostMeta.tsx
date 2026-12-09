import { formatDate, type Post } from "@/lib/posts";

export function PostMeta({ post }: { post: Pick<Post, "tags" | "date" | "author"> }) {
  return (
    <p className="mono-label flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] tracking-[0.1em] text-subtle">
      {post.tags.map((t) => (
        <span key={t} className="text-accent-ink">
          {t}
        </span>
      ))}
      <span>{formatDate(post.date)}</span>
    </p>
  );
}
