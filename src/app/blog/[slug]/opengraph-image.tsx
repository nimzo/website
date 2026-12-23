import { ogImage } from "@/lib/og";
import { getPost, getPosts } from "@/lib/posts";

export const alt = "An article from the Nimzo blog.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The label shares its line with the site's address, which leaves it some 56 characters: it names the tags that fit. */
const label = (tags: string[]) => tags.map((tag) => ` · ${tag}`).reduce((text, tag) => (text.length + tag.length > 56 ? text : text + tag), "Nimzo blog");

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return ogImage({ label: label(post?.tags ?? []), title: post?.title ?? "Nimzo blog" });
}
