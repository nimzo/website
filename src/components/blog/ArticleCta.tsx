import { ArrowLink } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";

/** The card in the article's right rail. Words are the closing card's (copy review, section 8). */
export function ArticleCta() {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-tile p-5">
      <p className="text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-fg">From request to running infrastructure.</p>
      <p className="text-[14px] leading-[1.5] text-muted">With your rules applied at every step.</p>
      <JoinButton from="article" href="/#join" size="sm" className="mt-1.5 w-full justify-between">
        Join the waitlist
      </JoinButton>
      <ArrowLink href="/#how-it-works" className="self-center py-1">
        How it works
      </ArrowLink>
    </div>
  );
}
