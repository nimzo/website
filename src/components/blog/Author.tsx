import Image, { type StaticImageData } from "next/image";
import { formatDate, type Post } from "@/lib/posts";
import chafikBelhaoues from "../../../public/authors/chafik-belhaoues.jpg";

/** The people who sign articles, by the name an article gives in `author`. A picture is square, 256px or more. */
export const PICTURES: Record<string, StaticImageData> = {
  "Chafik Belhaoues": chafikBelhaoues,
};

/** "Nimzo team" is the company: its mark. Anyone else: their picture, or their initials without one. */
export function AuthorAvatar({ name, size, loading }: { name: string; size: number; loading?: "eager" }) {
  const company = name === "Nimzo team";
  const picture = PICTURES[name];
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
        <img src="/brand/nimzo-mark-light.svg" alt="" width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} />
      ) : picture ? (
        // one width for every size: an article shows the picture twice, and asks for one file
        <Image src={picture} alt="" sizes="64px" loading={loading} className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}

/** Under the title: avatar, author, date and reading time. An article that was revised shows the date of that. */
export function Byline({ post, minutes }: { post: Post; minutes: number }) {
  const revised = post.updated > post.date;
  return (
    <div className="flex items-center gap-1.5">
      <AuthorAvatar name={post.author} size={30} loading="eager" />
      <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[14px] leading-[1.4]">
        <span className="font-medium text-fg">{post.author}</span>
        <span className="text-muted">
          {revised && "Updated "}
          <time dateTime={post.updated.toISOString().slice(0, 10)}>{formatDate(post.updated)}</time>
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
  return (
    <aside aria-label="About the author" className={`mt-14 flex items-center gap-2 ${rule ? "border-t border-line pt-10" : ""}`}>
      <AuthorAvatar name={post.author} size={64} />
      <p className="min-w-0 text-[18px] font-medium leading-[1.3] tracking-[-0.01em] text-fg">{post.author}</p>
    </aside>
  );
}
