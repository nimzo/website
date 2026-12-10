import type { Metadata } from "next";
import Link from "next/link";
import { BlogShell } from "@/components/blog/BlogShell";
import { Eyebrow, PrimaryButton } from "@/components/ui/primitives";
import { newTab } from "@/lib/links";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** Any unknown URL: same chrome as the blog, and a way back to the pages that exist. */
export default function NotFound() {
  return (
    <BlogShell>
      <div className="max-w-2xl">
        <Eyebrow>404</Eyebrow>
        <h1 className="display mt-6 text-balance text-[40px] leading-[1.05] sm:text-[56px]">
          This page <em>doesn’t exist.</em>
        </h1>
        <p className="mt-6 text-pretty text-[17px] leading-relaxed text-muted">
          It may have moved. Every article is on the{" "}
          <Link href="/blog" {...newTab("/blog")} prefetch={false} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
            blog
          </Link>
          .
        </p>
        <div className="mt-9">
          <PrimaryButton href="/">Back to the home page</PrimaryButton>
        </div>
      </div>
    </BlogShell>
  );
}
