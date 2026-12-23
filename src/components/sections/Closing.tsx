import { Frame, Guides } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";

/**
 * The card every page ends with, before the footer. On the home page it is also where a plain link to `/#join` lands.
 */
export function Closing({ home = true }: { home?: boolean }) {
  return (
    <section id={home ? "join" : undefined} data-theme="paper" className="relative bg-white pb-24 pt-12 xl:pb-[130px]">
      <Guides />
      <Frame>
        <div
          data-closing
          className="rounded-[32px] border border-line bg-sunken p-1.5 shadow-[0_40px_90px_-8px_rgb(41_26_13/0.16)] sm:rounded-[44px] sm:p-2"
        >
          <div data-theme="graphite" className="relative overflow-hidden rounded-[26px] bg-bg text-fg px-6 pb-16 pt-16 text-center sm:rounded-[36px] sm:pb-[100px] sm:pt-[86px]">
            <span
              data-closing-glow
              aria-hidden
              className="pointer-events-none absolute left-[-13%] top-[57%] h-[131%] w-[127%] rounded-full"
              style={{ background: "radial-gradient(closest-side, rgb(230 116 69 / 0.62), rgb(230 116 69 / 0))" }}
            />
            <span
              data-closing-glow
              aria-hidden
              className="pointer-events-none absolute left-[28%] top-[81%] h-[52%] w-[44%] rounded-full"
              style={{ background: "radial-gradient(closest-side, rgb(230 116 69 / 0.5), rgb(230 116 69 / 0))" }}
            />
            <div className="relative flex flex-col items-center gap-8">
              <h2 data-split className="display max-w-[860px] text-[42px] leading-[0.98] tracking-[-0.038em] sm:text-[60px] xl:text-[76px]">
                From request to <em>running infrastructure.</em>
              </h2>
              <p data-reveal className="max-w-[561px] text-[17px] leading-[1.5] text-muted sm:text-[18px]">
                With your rules applied at every step.
              </p>
              <div data-reveal>
                <JoinButton from="closing" href={home ? "https://nimzo.com" : "/#join"} size="lg" external={home}>
                  Join the waitlist
                </JoinButton>
              </div>
            </div>
          </div>
        </div>
      </Frame>
    </section>
  );
}
