import Link from "next/link";
import { PrimaryButton } from "@/components/ui/primitives";
import { newTab } from "@/lib/links";

/** The card in the article's right rail. Words are the closing card's (copy review, section 8). */
export function ArticleCta() {
  return (
    <div className="flex flex-col gap-3.5 rounded-2xl border border-line bg-card p-[18px]">
      <p className="text-[18px] font-medium leading-[1.25] tracking-[-0.015em] text-fg">From request to running infrastructure.</p>
      <p className="text-[14px] leading-[1.5] text-muted">With your rules applied at every step.</p>
      <div className="mt-1 flex flex-col items-center gap-2.5">
        <PrimaryButton href="/#join" size="sm" className="w-full justify-between">
          Join the wait list
        </PrimaryButton>
        <Link href="/#how-it-works" {...newTab("/#how-it-works")} prefetch={false} className="link-u inline-flex items-center gap-1.5 py-1 text-[14px] text-fg">
          <span aria-hidden>›</span>How it works
        </Link>
      </div>
    </div>
  );
}
