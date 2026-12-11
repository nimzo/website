import Image from "next/image";
import heroShot from "../../../public/shots/hero-threads.webp";
import { LaneAnimated } from "@/components/illos/LaneAnimated";
import { Icon } from "@/components/ui/Icon";
import { Frame, Guides } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";

/** A leader label on the hero drawing, in the 600 x 520 stage's coordinates (from the Figma frame). */
function Leader({ x, y, line, text, textX }: { x: number; y: number; line: number; text: string; textX: number }) {
  return (
    <div data-intro="label" aria-hidden className="absolute" style={{ left: `${(x / 600) * 100}%`, top: `${(y / 520) * 100}%` }}>
      <span className="mono-label absolute whitespace-nowrap text-[10px] tracking-[0.1em] text-fg" style={{ left: textX, top: -18 }}>
        {text}
      </span>
      <span className="absolute left-0 top-0 w-px bg-line-strong" style={{ height: line }} />
      <span className="absolute size-[5px] rounded-full bg-fg" style={{ left: -2, top: line - 2 }} />
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" data-theme="paper" className="relative overflow-hidden bg-white pb-20 pt-[104px] sm:pt-[146px] xl:pb-[112px]">
      <Guides rule={false} />
      <Frame>
        <div data-hero-copy className="grid items-start gap-10 lg:grid-cols-2 lg:gap-0">
          {/* copy */}
          <div className="flex flex-col gap-7 pt-4 lg:pt-12">
            <h1 data-intro="h1" className="display max-w-[600px] text-[40px] leading-[1] sm:text-[52px] xl:text-[60px]">
              Let developers safely build infrastructure <em>within your standards.</em>
            </h1>
            <p data-intro="lead" className="max-w-[520px] text-[17px] leading-[1.5] text-muted sm:text-[19px]">
              Developers and AI agents request infrastructure. Your rules, written in English or found by Nimzo on your repos, are
              enforced deterministically. Nimzo fixes what breaks them, and clears it to merge or deploy. Your platform team stops
              reviewing every change.
            </p>
            <div data-intro="cta" className="flex flex-wrap items-center gap-3 pt-2">
              <JoinButton from="hero" href="#join" onDark>
                Join the wait list
              </JoinButton>
            </div>
            <p data-intro="meta" className="mono-label pt-3 font-normal text-subtle">
              Terraform and OpenTofu on GitHub · Nothing to migrate
            </p>
          </div>

          {/* the lane drawing */}
          <div data-hero-stage className="relative mx-auto aspect-[600/520] w-full max-w-[600px]">
            <div data-intro="illo" className="absolute" style={{ left: "7.17%", top: "16.35%", width: "98.67%" }}>
              <LaneAnimated className="h-auto w-full" />
            </div>
            <Leader x={186} y={121} line={40} text="Change" textX={-20} />
            <Leader x={378} y={61} line={34} text="Your rules" textX={-34} />
            <Leader x={470} y={259} line={44} text="Cleared" textX={-24} />

            <div
              data-intro="chip"
              data-float="chip"
              data-theme="graphite"
              className="absolute flex items-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[#34302c] bg-black py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-8px_rgb(41_26_13/0.1),0_2px_6px_rgb(41_26_13/0.06)]"
              style={{ left: "9.8%", top: "2.9%" }}
            >
              <span className="grid size-8 place-items-center rounded-[9px] bg-[#512715] text-accent">
                <Icon name="gitPullRequest" size={18} />
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium leading-[17px] text-fg">PR #1287</span>
                <span className="text-[12px] leading-4 text-muted">opened by Claude Code</span>
              </span>
            </div>
            <div
              data-intro="chip"
              data-float="chip"
              className="absolute flex items-center gap-2.5 whitespace-nowrap rounded-[14px] border border-line bg-card py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-8px_rgb(41_26_13/0.1),0_2px_6px_rgb(41_26_13/0.06)]"
              style={{ left: "64.7%", top: "82.7%" }}
            >
              <span className="grid size-8 place-items-center rounded-[9px] bg-pass-soft text-pass">
                <Icon name="checkCircle" size={18} />
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium leading-[17px] text-fg">Fix committed</span>
                <span className="text-[12px] leading-4 text-muted">cleared to merge</span>
              </span>
            </div>
          </div>
        </div>

        {/* the product, in a double bezel */}
        <div data-intro="window" className="mt-12 [perspective:1600px] lg:mt-16">
          <div
            data-window
            className="rounded-[20px] border border-line bg-sunken p-1.5 shadow-[0_40px_90px_-8px_rgb(41_26_13/0.18),0_2px_6px_rgb(41_26_13/0.11)] sm:rounded-[28px] sm:p-2"
          >
            <div className="overflow-hidden rounded-[14px] bg-[#0a0a0a] sm:rounded-[21px]">
              <Image
                src={heroShot}
                alt="Nimzo threads for the Korva workspace: pull requests from people and agents with their status, and the open thread for pull request #1287, “Add invoice export bucket”, where two policies block the merge and a fix is ready."
                sizes="(min-width: 1440px) 1184px, 92vw"
                priority
                className="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </Frame>
    </section>
  );
}
