import { formatDate, type Post } from "@/lib/posts";

/** "Nimzo team" is the company: its mark. Anyone else: their initials. */
export function AuthorAvatar({ name, size }: { name: string; size: number }) {
  const company = name === "Nimzo team";
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-white text-[12px] font-medium text-fg"
    >
      {company ? (
        // eslint-disable-next-line @next/next/no-img-element -- small brand SVG, nothing to optimise
        <img src="/brand/nimzo-mark.svg" alt="" width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} />
      ) : (
        initials
      )}
    </span>
  );
}

/** Under the title: avatar, author, date and reading time. */
export function Byline({ post, minutes }: { post: Post; minutes: number }) {
  return (
    <div className="flex items-center gap-3">
      <AuthorAvatar name={post.author} size={30} />
      <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[14px] leading-[1.4]">
        <span className="font-medium text-fg">{post.author}</span>
        <span className="text-subtle">
          <time dateTime={post.date.toISOString().slice(0, 10)}>{formatDate(post.date)}</time>
          <span aria-hidden className="mx-2">
            ·
          </span>
          {minutes} min read
        </span>
      </p>
    </div>
  );
}

/** The author, at the end of the article. `rule`: a hairline above it (not needed after the FAQ, which ends in one). */
export function AuthorCard({ post, rule = true }: { post: Post; rule?: boolean }) {
  const company = post.author === "Nimzo team";
  return (
    <aside aria-label="About the author" className={`mt-14 flex items-start gap-5 ${rule ? "border-t border-line pt-10" : ""}`}>
      <AuthorAvatar name={post.author} size={64} />
      <div className="min-w-0 pt-1.5">
        <p className="text-[18px] font-medium leading-[1.3] tracking-[-0.01em] text-fg">{post.author}</p>
        {company && <p className="mt-1 text-[14px] leading-[1.5] text-subtle">Cloud infrastructure factory with governance for platform teams</p>}
      </div>
    </aside>
  );
}
