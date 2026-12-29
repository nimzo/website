import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/sections/PageShell";
import { PrimaryButton, Section, SectionHead } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** Any unknown URL: a way back to the pages that exist. */
export default function NotFound() {
  return (
    <PageShell closing={false}>
      <Section first>
        <SectionHead
          as="h1"
          eyebrow="404"
          lead={
            <>
              It may have moved. Every article is on the{" "}
              <Link href="/blog" prefetch={false} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                blog
              </Link>
              .
            </>
          }
        >
          This page <em>doesn’t exist.</em>
        </SectionHead>
        <div className="mt-9">
          <PrimaryButton href="/">Back to the home page</PrimaryButton>
        </div>
      </Section>
    </PageShell>
  );
}
