import Image from "next/image";
import { type CSSProperties, Fragment } from "react";
import heroShot from "../../../public/shots/hero-threads.webp";
import { LaneAnimated } from "@/components/illos/LaneAnimated";
import { LANE } from "@/components/illos/lane-data";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Frame, Guides } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";

/**
 * Where the drawing sits in the 600 x 520 stage, in percent of the stage. One unit of its frame is `UNIT` percent of
 * the stage's width: at that size its floor starts just inside the stage's left edge and ends 3% past its right
 * edge. The gate's far top corner (LANE.anchors.gate) is held at `GATE`, where the gate's leader starts. Placed by
 * the gate and not by the frame's corner, the drawing stays put when its frame grows (a wider floor, say).
 */
const UNIT = 0.1247;
const GATE = { left: 65.15, top: 20.48 };
const ILLO = {
  left: GATE.left - LANE.anchors.gate[0] * UNIT * LANE.w,
  top: GATE.top - LANE.anchors.gate[1] * UNIT * LANE.h * (600 / 520),
  width: UNIT * LANE.w,
};
/** A point of the drawing (a fraction of its frame, as in LANE.anchors), in percent of the stage. */
const point = ([x, y]: readonly [number, number]) => ({ left: ILLO.left + x * ILLO.width, top: ILLO.top + y * ILLO.width * (LANE.h / LANE.w) * (600 / 520) });
const onStage = (at: readonly [number, number]) => {
  const { left, top } = point(at);
  return { left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` };
};

/** Where requests come from, each with the dock of the drawing it lands on. */
const SOURCES = [
  { name: "Ticket", dock: 0 },
  { name: "IDE", dock: 1 },
  { name: "Slack", dock: 2 },
  { name: "Teams", dock: 2 },
];
const DOCK_ICONS = ["ticket", "code", "chatCircleDots"] as const;
/**
 * What the gate does with a block, in the order a block that breaks a rule lives it. Each has its icon on a tile of
 * its colour, the colour of the badge the drawing puts above that block: a cross on red, a wrench on orange, a check
 * on green.
 */
const VERDICTS: readonly { name: string; verdict: string; icon: IconName; tile: string }[] = [
  { name: "Rejected", verdict: "rejected", icon: "x", tile: "bg-block text-on-inverse" },
  { name: "Auto-fixed", verdict: "fixed", icon: "wrench", tile: "bg-accent text-accent-on" },
  { name: "Passed", verdict: "passed", icon: "shieldCheck", tile: "bg-pass text-on-inverse" },
];
/** Where cleared code is deployed. */
const CLOUDS = ["AWS", "Azure", "Google Cloud"];
/** The names lit before the drawing moves, and for good with reduced motion: there a block is being fixed at the gate. */
const LIT = { source: 2, verdict: 1, cloud: 0 };

/** The leader from the gate up to its chip is this long on the 600px stage; like the others it shrinks with the stage. */
const GATE_LINE = 33;
/**
 * The two chips above the drawing end where the gate's leader ends. On a wide stage they sit side by side on the
 * drawing, placed from the stage's bottom (`--chips`). A stage under 512px has no room for both in one row: they
 * stack above it, and the stage is pulled up under them (`--tuck`) so the leader still meets the gate's chip.
 */
const TOP_CHIPS = (() => {
  const gate = point(LANE.anchors.gate).top;
  const line = GATE_LINE / 6;
  return { "--chips": `calc(${(100 - gate).toFixed(2)}% + ${line.toFixed(2)}cqw)`, "--tuck": `${(line - (gate * 520) / 600).toFixed(2)}cqw` } as CSSProperties;
})();

const CHIP = "flex items-center gap-2.5 whitespace-nowrap rounded-[14px] border py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-8px_rgb(41_26_13/0.1),0_2px_6px_rgb(41_26_13/0.06)]";

/**
 * A leader on the hero drawing: a dot at `at` (a point of the drawing) and a line up from it, with `text` above the
 * line or, without one, the line running up under the chip that sits there. `line` is the line's length on the 600px
 * stage; it shrinks with the stage.
 */
function Leader({ at, line, text }: { at: readonly [number, number]; line: number; text?: string }) {
  const length = `${(line / 6).toFixed(2)}cqw`;
  return (
    <div data-intro="label" aria-hidden className="absolute" style={onStage(at)}>
      {text && (
        <span className="mono-label absolute left-0 -translate-x-1/2 whitespace-nowrap text-[10px] tracking-[0.1em] text-fg" style={{ bottom: `calc(${length} + 5px)` }}>
          {text}
        </span>
      )}
      <span className="absolute bottom-0 left-0 w-px bg-line-strong" style={{ height: text ? length : `calc(${length} + 2px)` }} />
      <span className="absolute -left-0.5 -top-0.5 size-[5px] rounded-full bg-fg" />
    </div>
  );
}

/**
 * A chip's second line: a list of names, one of them lit. The drawing moves the light: it finds the names of the
 * request sources, of what the gate says and of the clouds by their attribute, and starts from the one marked
 * `data-on` (see LaneAnimated).
 */
function Names({ names, lit, of }: { names: readonly { name: string; dock?: number; verdict?: string }[]; lit: number; of: "source" | "verdict" | "cloud" }) {
  return (
    <span className="flex text-[12px] leading-4 text-fg">
      {names.map((n, i) => (
        <Fragment key={n.name}>
          {i > 0 && <span className="px-[0.4em] opacity-40">·</span>}
          <span
            data-lane-source={of === "source" ? "" : undefined}
            data-lane-verdict={of === "verdict" ? n.verdict : undefined}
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
          <div data-hero-stage className="@container relative mx-auto w-full max-w-[600px]" style={TOP_CHIPS}>
            <div className="absolute bottom-[var(--chips)] left-[3%] right-0 z-10 flex items-start justify-between @max-lg:relative @max-lg:bottom-auto @max-lg:left-0 @max-lg:flex-col @max-lg:gap-2">
              {/* where requests come from */}
              <div data-intro="chip" data-float="chip" className={`${CHIP} border-line bg-card`}>
                <span className="grid size-8 place-items-center rounded-[9px] bg-accent-soft text-accent-ink">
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
              {/* what the gate does with a block: the one dark chip, tied to the gate by a leader (so it does not float as the other two do) */}
              <div data-intro="chip" data-theme="graphite" className={`${CHIP} border-[#34302c] bg-black @max-lg:self-end`}>
                {/* the tiles keep the light theme's colours, which tell red from orange on black */}
                <span data-theme="paper" className="grid size-8">
                  {VERDICTS.map((v, i) => (
                    <span
                      key={v.verdict}
                      data-lane-verdict-icon={v.verdict}
                      className={`col-start-1 row-start-1 grid place-items-center rounded-[9px] ${v.tile} ${i === LIT.verdict ? "" : "opacity-0"}`}
                    >
                      <Icon name={v.icon} size={18} />
                    </span>
                  ))}
                </span>
                <span className="flex flex-col">
                  <span className="text-[13px] font-medium leading-[17px] text-fg">Deterministic policy check</span>
                  <Names names={VERDICTS} lit={LIT.verdict} of="verdict" />
                </span>
              </div>
            </div>

            <div className="relative aspect-[600/520] @max-lg:mt-[var(--tuck)]">
              <div data-intro="illo" className="absolute" style={{ left: `${ILLO.left.toFixed(2)}%`, top: `${ILLO.top.toFixed(2)}%`, width: `${ILLO.width.toFixed(2)}%` }}>
                <LaneAnimated className="h-auto w-full" dock={SOURCES[LIT.source].dock} />
              </div>
              <Leader at={LANE.anchors.code} line={40} text="Code" />
              <Leader at={LANE.anchors.gate} line={GATE_LINE} />
              <Leader at={LANE.anchors.prod} line={70} text="Production" />

              {/* where cleared code goes: in the corner of a small stage, where it would hang below it */}
              <div
                data-intro="chip"
                data-float="chip"
                className={`${CHIP} absolute right-0 top-[82.7%] border-line bg-card @max-sm:bottom-0 @max-sm:top-auto`}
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
