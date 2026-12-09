import { ogImage } from "@/lib/og";
import { getPost, getPosts } from "@/lib/posts";

export const alt = "An article from the Nimzo blog.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return ogImage({ label: post ? `Nimzo blog · ${post.tags.join(" · ")}` : "Nimzo blog", title: post?.title ?? "Nimzo blog" });
}
