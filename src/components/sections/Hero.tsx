import Image from "next/image";
import { Fragment } from "react";
import heroShot from "../../../public/shots/hero-threads.webp";
import { LaneAnimated } from "@/components/illos/LaneAnimated";
import { LANE } from "@/components/illos/lane-data";
import { Icon } from "@/components/ui/Icon";
import { Frame, Guides } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";

/** Where the drawing sits in the 600 x 520 stage, in percent of the stage: its scale is the Figma frame's. */
const ILLO = { left: 0.79, top: 16.35, width: 105.04 };
/** A point of the drawing (a fraction of its frame, as in LANE.anchors), in percent of the stage. */
const onStage = ([x, y]: readonly [number, number]) => ({
  left: `${(ILLO.left + x * ILLO.width).toFixed(2)}%`,
  top: `${(ILLO.top + y * ILLO.width * (LANE.h / LANE.w) * (600 / 520)).toFixed(2)}%`,
});

/** Where requests come from, each with the dock of the drawing it lands on, and where cleared code is deployed. */
const SOURCES = [
  { name: "Ticket", dock: 0 },
  { name: "IDE", dock: 1 },
  { name: "Slack", dock: 2 },
  { name: "Teams", dock: 2 },
];
const DOCK_ICONS = ["ticket", "code", "chatCircleDots"] as const;
const CLOUDS = ["AWS", "Azure", "Google Cloud"];
/** The names lit before the drawing moves, and for good with reduced motion. */
const LIT = { source: 2, cloud: 0 };

/**
 * A leader label on the hero drawing: a dot at `at` (a point of the drawing), a line up from it and the text above.
 * `line` is the line's length on the 600px stage; it shrinks with the stage.
 */
function Leader({ at, line, text }: { at: readonly [number, number]; line: number; text: string }) {
  const length = `${(line / 6).toFixed(2)}cqw`;
  return (
    <div data-intro="label" aria-hidden className="absolute" style={onStage(at)}>
      <span className="mono-label absolute left-0 -translate-x-1/2 whitespace-nowrap text-[10px] tracking-[0.1em] text-fg" style={{ bottom: `calc(${length} + 5px)` }}>
        {text}
      </span>
      <span className="absolute bottom-0 left-0 w-px bg-line-strong" style={{ height: length }} />
      <span className="absolute -left-0.5 -top-0.5 size-[5px] rounded-full bg-fg" />
    </div>
  );
}

/**
 * A chip's second line: a list of names, one of them lit. The drawing moves the light: it finds the names of the
 * request sources and of the clouds by their attribute, and starts from the one marked `data-on` (see LaneAnimated).
 */
function Names({ names, lit, of }: { names: readonly { name: string; dock?: number }[]; lit: number; of: "source" | "cloud" }) {
  return (
    <span className="flex text-[12px] leading-4 text-fg">
      {names.map((n, i) => (
        <Fragment key={n.name}>
          {i > 0 && <span className="px-[0.4em] opacity-40">·</span>}
          <span
            data-lane-source={of === "source" ? "" : undefined}
            data-lane-cloud={of === "cloud" ? "" : undefined}
            data-dock={n.dock}
            data-on={i === lit ? "" : undefined}
            className="opacity-60 data-[on]:opacity-100"
          >
            {n.name}
          </span>
        </Fragment>
      ))}
    </span>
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
              Nimzo is an infrastructure factory. A request goes in. Running infrastructure comes out, deterministically checked against your rules and fixed where needed.
            </p>
            <div data-intro="cta" className="flex flex-wrap items-center gap-3 pt-2">
              <JoinButton from="hero" href="#join" onDark>
                Join the waitlist
              </JoinButton>
            </div>
            <p data-intro="meta" className="mono-label flex flex-col gap-1.5 pt-3 font-normal text-subtle">
              <span>IaC on GitHub · Nothing to migrate</span>
              <span>Runs on OPA · No Rego required</span>
            </p>
          </div>

          {/* the lane drawing */}
          <div data-hero-stage className="@container relative mx-auto aspect-[600/520] w-full max-w-[600px] max-sm:mt-12">
            <div data-intro="illo" className="absolute" style={{ left: `${ILLO.left}%`, top: `${ILLO.top}%`, width: `${ILLO.width}%` }}>
              <LaneAnimated className="h-auto w-full" dock={SOURCES[LIT.source].dock} />
            </div>
            <Leader at={LANE.anchors.code} line={40} text="Code" />
            <Leader at={LANE.anchors.gate} line={34} text="Your rules" />
            <Leader at={LANE.anchors.prod} line={70} text="Production" />

            {/* where requests come from: above the stage on a phone, where the drawing leaves it no room */}
            <div
              data-intro="chip"
              data-float="chip"
              data-theme="graphite"
              className="absolute left-[3%] top-[2.9%] flex items-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[#34302c] bg-black py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-8px_rgb(41_26_13/0.1),0_2px_6px_rgb(41_26_13/0.06)] max-sm:-top-12 max-sm:left-0"
            >
              <span className="grid size-8 place-items-center rounded-[9px] bg-[#512715] text-accent">
                {DOCK_ICONS.map((name, dock) => (
                  <span key={name} data-lane-source-icon data-dock={dock} className={`col-start-1 row-start-1 ${dock === SOURCES[LIT.source].dock ? "" : "opacity-0"}`}>
                    <Icon name={name} size={18} />
                  </span>
                ))}
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium leading-[17px] text-fg">Request captured</span>
                <Names names={SOURCES} lit={LIT.source} of="source" />
              </span>
            </div>
            {/* where cleared code goes */}
            <div
              data-intro="chip"
              data-float="chip"
              className="absolute right-0 top-[82.7%] flex items-center gap-2.5 whitespace-nowrap rounded-[14px] border border-line bg-card py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-8px_rgb(41_26_13/0.1),0_2px_6px_rgb(41_26_13/0.06)] max-sm:bottom-0 max-sm:top-auto"
            >
              <span className="grid size-8 place-items-center rounded-[9px] bg-pass-soft text-pass">
                <Icon name="cloudCheck" size={18} />
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium leading-[17px] text-fg">Deployed</span>
                <Names names={CLOUDS.map((name) => ({ name }))} lit={LIT.cloud} of="cloud" />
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
                loading="eager"
                fetchPriority="high"
                className="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </Frame>
    </section>
  );
}
