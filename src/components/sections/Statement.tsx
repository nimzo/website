import { Frame, Guides } from "@/components/ui/primitives";

/**
 * The claim, read out word by word with the scroll. The fast lane starts at node 00 under it. Three sentences, each
 * starting on its own line: a line break in this file does not show on the page, so each sentence is its own block
 * (and ends with a space, so the text still reads as sentences to a screen reader or a search engine).
 */
export function Statement() {
  return (
    <section data-theme="paper" className="relative bg-bg py-28 xl:py-[168px]">
      <Guides />
      <Frame>
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <div data-reveal className="flex items-center gap-3 pt-2 lg:pt-4">
            <span className="h-px w-6 bg-line-strong" />
            <span className="mono-label tracking-[0.1em] text-subtle">Why Nimzo</span>
          </div>
          <p
            data-words-scrub
            className="display flex max-w-[940px] flex-col gap-[0.5em] text-[30px] leading-[1.18] tracking-[-0.028em] sm:text-[38px] xl:text-[46px]"
          >
            <span>
              Every infrastructure request by developers or AI agents is captured.{" "}
            </span>
            <span>
              Your rules, written in English or learned from your repos, are <em>enforced deterministically</em>, and auto-fixed when required.{" "}
            </span>
            <span>Nimzo, the factory, either ships it if it is safe or fixes it when it is not.</span>
          </p>
        </div>
      </Frame>
      {/* lane start, on the left guide */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-0 mx-auto hidden max-w-[1440px] xl:block">
        <div data-lane-start className="absolute left-[65px] top-[49%] flex items-center gap-3">
          <span data-lane-start-node className="size-[15px] rounded-full border-[3px] border-accent bg-bg" />
          <span className="mono-label text-[10px] text-accent-ink">00</span>
        </div>
      </div>
    </section>
  );
}
