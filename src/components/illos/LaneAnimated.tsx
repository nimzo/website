"use client";

import { type CSSProperties, useId, useRef } from "react";
import { DUR, EASE, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { IlloPaths } from "./Illo";
import { LANE } from "./lane-data";

const { layers: L, slots: SLOTS, gateSlot: GATE, dock: DOCK, unit: U, badge: BADGE, signs: SIGNS, signR: SIGN_R } = LANE;
/** How high a badge floats above the block's top, in viewBox units. */
const BADGE_LIFT = 38;
/** Playback speed of the loop (1 = the timings written below). */
const SPEED = 1.3;
/** The belt's slots: the build pad, the gate (GATE), cleared, and last the one under the production frame. */
const PAD = 0;
const LAST = SLOTS.length - 1;
/** A block whose back edge is past this world x is drawn in front of the scan plane. */
const AHEAD_FROM = 54;
/** A block lying flat as a request card is drawn this far down (viewBox units): its own height. */
const FLAT = -LANE.rise * U.z[1];
/** How far down the gate's beam sweeps to read a block (viewBox units). */
const BEAM = -LANE.beam * U.z[1];
/**
 * Which new blocks break a rule: every other one, so someone who looks for a few seconds sees a block rejected and
 * fixed, and the block after it pass untouched.
 */
const PATTERN = [true, false];
/** At the gate, in seconds: the beam reads a block, a rejected block stays rejected, its fix is made. */
const READ = 0.45;
const REJECTED = 1.4;
const FIXING = 1.5;
/** How far a rejected block is knocked back from the gate, in world units. */
const KNOCK = 3.2;

/*
 * Phosphor Bold paths (256 grid) for the round signs and badges. The page's other icons are Phosphor Light
 * (src/components/ui/Icon.tsx); at 7 to 15px, which is what these are drawn at, Light does not read.
 */
const ICON = {
  ticket: "M232,108a12,12,0,0,0,12-12V64a20,20,0,0,0-20-20H32A20,20,0,0,0,12,64V96a12,12,0,0,0,12,12,20,20,0,0,1,0,40,12,12,0,0,0-12,12v32a20,20,0,0,0,20,20H224a20,20,0,0,0,20-20V160a12,12,0,0,0-12-12,20,20,0,0,1,0-40ZM36,170.34a44,44,0,0,0,0-84.68V68H88V188H36Zm184,0V188H112V68H220V85.66a44,44,0,0,0,0,84.68Z",
  code: "M71.68,97.22,34.74,128l36.94,30.78a12,12,0,1,1-15.36,18.44l-48-40a12,12,0,0,1,0-18.44l48-40A12,12,0,0,1,71.68,97.22Zm176,21.56-48-40a12,12,0,1,0-15.36,18.44L221.26,128l-36.94,30.78a12,12,0,1,0,15.36,18.44l48-40a12,12,0,0,0,0-18.44ZM164.1,28.72a12,12,0,0,0-15.38,7.18l-64,176a12,12,0,0,0,7.18,15.37A11.79,11.79,0,0,0,96,228a12,12,0,0,0,11.28-7.9l64-176A12,12,0,0,0,164.1,28.72Z",
  chat: "M120,128a16,16,0,1,1-16-16A16,16,0,0,1,120,128Zm32-16a16,16,0,1,0,16,16A16,16,0,0,0,152,112Zm84,16A108,108,0,0,1,78.77,224.15L46.34,235A20,20,0,0,1,21,209.66l10.81-32.43A108,108,0,1,1,236,128Zm-24,0A84,84,0,1,0,55.27,170.06a12,12,0,0,1,1,9.81l-9.93,29.79,29.79-9.93a12.1,12.1,0,0,1,3.8-.62,12,12,0,0,1,6,1.62A84,84,0,0,0,212,128Z",
  wrench: "M230.47,67.5a12,12,0,0,0-19.26-4.32L172.43,99l-12.68-2.72L157,83.57l35.79-38.78a12,12,0,0,0-4.32-19.26A76.07,76.07,0,0,0,88.41,121.64L30.92,174.18a4.68,4.68,0,0,0-.39.38,36,36,0,0,0,50.91,50.91l.38-.39,52.54-57.49A76.05,76.05,0,0,0,230.47,67.5ZM160,148a51.5,51.5,0,0,1-23.35-5.52,12,12,0,0,0-14.26,2.62L64.31,208.66a12,12,0,0,1-17-17l63.55-58.07a12,12,0,0,0,2.62-14.26A51.5,51.5,0,0,1,108,96a52.06,52.06,0,0,1,52-52h.89L135.17,71.87a12,12,0,0,0-2.91,10.65l5.66,26.35a12,12,0,0,0,9.21,9.21l26.35,5.66a12,12,0,0,0,10.65-2.91L212,95.12c0,.3,0,.59,0,.89A52.06,52.06,0,0,1,160,148Z",
  cloud: "M160,36A92.09,92.09,0,0,0,79,84.36,68,68,0,1,0,72,220h88a92,92,0,0,0,0-184Zm0,160H72a44,44,0,0,1-1.82-88A91.86,91.86,0,0,0,68,128a12,12,0,0,0,24,0,68,68,0,1,1,68,68Zm40.49-92.49a12,12,0,0,1,0,17l-48,48a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L144,143l39.51-39.52A12,12,0,0,1,200.49,103.51Z",
};
/** One sign per dock, from the far one to the near one: a ticketing system, the IDE, a chat (Slack, Teams). */
const SIGN_ICONS = [ICON.ticket, ICON.code, ICON.chat];
/** Places a 256-grid icon, `size` viewBox units wide, around the origin. */
const icon = (size: number) => `translate(${-size / 2} ${-size / 2}) scale(${size / 256})`;

/** What the badge above a block says: it is rejected, its fix is under way, it is cleared, it is deployed. */
type Face = "reject" | "fix" | "check" | "cloud";
/** The colour of each face, which its soft shadow takes too. */
const TINT: Record<Face, string> = { reject: "var(--block)", fix: "var(--accent)", check: "var(--pass)", cloud: "var(--pass)" };
/** What the gate's chip in the hero says: the names it lists are marked with these (see Hero.tsx). */
type Verdict = "rejected" | "fixed" | "passed";

type Block = {
  /** Where it is: on a dock, on the belt, up in the production frame, or out of the picture. */
  at: "dock" | "belt" | "frame" | "out";
  /** Which dock (0 to 2) or which slot of the belt. */
  n: number;
  /** What it shows: a request card, a block of code, that block held in orange while it is fixed, a cleared block. */
  as: "card" | "code" | "held" | "cleared";
  /** Breaks a rule: it is held at the gate and fixed there. */
  blocked: boolean;
};

/**
 * The still frame: a block deployed, one cleared, one held at the gate while it is fixed, one whose code has just
 * been generated, a request waiting on a dock, and a spare out of the picture. The generated one breaks a rule too,
 * so the first thing the gate does once it moves is finish a fix, and the second is reject a block.
 */
const still = (dock: number): Block[] => [
  { at: "frame", n: 0, as: "cleared", blocked: false },
  { at: "belt", n: LAST - 1, as: "cleared", blocked: false },
  { at: "belt", n: GATE, as: "held", blocked: true },
  { at: "belt", n: PAD, as: "code", blocked: true },
  { at: "dock", n: dock, as: "card", blocked: false },
  { at: "out", n: 0, as: "card", blocked: false },
];

/** Where a block rests, in world units from where it is drawn. */
const spot = (b: Block): { x: number; y: number; z: number } =>
  b.at === "dock" ? { x: DOCK.x, y: DOCK.y[b.n], z: 0 }
  : b.at === "belt" ? { x: SLOTS[b.n], y: 0, z: 0 }
  : b.at === "frame" ? { x: SLOTS[LAST], y: 0, z: LANE.lift }
  : { x: DOCK.x, y: 0, z: 0 };
const shift = (x: number, y = 0, z = 0) =>
  `translate(${(U.x[0] * x + U.y[0] * y + U.z[0] * z).toFixed(2)} ${(U.x[1] * x + U.y[1] * y + U.z[1] * z).toFixed(2)})`;
/**
 * The badge a block rests under: a wrench while it is fixed, a check once cleared, a cloud once deployed. The cross
 * of a rejection only shows in motion.
 */
const faceOf = (b: Block): Face | null => (b.as === "held" ? "fix" : b.as !== "cleared" ? null : b.at === "frame" ? "cloud" : "check");

function BlockArt({ b, clip }: { b: Block; clip: string }) {
  const flat = b.as === "card";
  const face = faceOf(b);
  return (
    <>
      {/* everything below the block's footprint is cut off, so a block pushed down by its own height is a flat card */}
      <g clipPath={`url(#${clip})`}>
        <g data-part="body" transform={flat ? `translate(0 ${FLAT.toFixed(2)})` : undefined}>
          <g data-part="sides" opacity={flat ? 0 : 1}>
            <IlloPaths paths={L.packetSides} />
          </g>
          <IlloPaths paths={L.packetTop} />
          <g data-part="edges" opacity={flat ? 0 : 1}>
            <IlloPaths paths={L.packetEdges} />
          </g>
          <g data-part="card" opacity={flat ? 1 : 0}>
            <IlloPaths paths={L.packetCard} />
          </g>
          <g data-part="ask" opacity={flat ? 1 : 0}>
            <IlloPaths paths={L.packetAsk} />
          </g>
          <g data-part="code" opacity={b.as === "code" || b.as === "cleared" ? 1 : 0}>
            <IlloPaths paths={L.packetCode} />
          </g>
          <g data-part="held" opacity={b.as === "held" ? 1 : 0}>
            <IlloPaths paths={L.packetHeld} />
            <g data-part="heldCode">
              <IlloPaths paths={L.packetHeldCode} />
            </g>
          </g>
          <g data-part="spot" opacity={b.as === "cleared" ? 1 : 0}>
            <IlloPaths paths={L.packetCheck} />
          </g>
        </g>
      </g>
      {/* the badge faces the viewer and hovers above the block */}
      <g transform={`translate(${BADGE[0]} ${BADGE[1] - BADGE_LIFT})`}>
        <g data-part="badge" opacity={face ? 1 : 0}>
          <g data-pop>
            <g
              data-bob
              style={{ "--badge-tint": TINT[face ?? "check"], filter: "drop-shadow(0 4px 5px color-mix(in srgb, var(--badge-tint) 28%, transparent))" } as CSSProperties}
            >
              <g data-face="reject" opacity={face === "reject" ? 1 : 0}>
                <circle r={15} fill="var(--block)" stroke="var(--block)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                <path
                  d="M-5.4 -5.4 L5.4 5.4 M5.4 -5.4 L-5.4 5.4"
                  fill="none"
                  stroke="var(--illo-a)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
              <g data-face="fix" opacity={face === "fix" ? 1 : 0}>
                <circle r={15} fill="var(--accent)" stroke="var(--accent-ink)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                <g data-wrench>
                  <path d={ICON.wrench} fill="var(--accent-on)" transform={icon(17)} />
                </g>
              </g>
              <g data-face="check" opacity={face === "check" ? 1 : 0}>
                <circle r={15} fill="var(--illo-check)" stroke="var(--pass)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                <path
                  d="M-7 0.7 L-2.2 5.5 L7.2 -5"
                  fill="none"
                  stroke="var(--pass)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
              <g data-face="cloud" opacity={face === "cloud" ? 1 : 0}>
                <circle r={15} fill="var(--illo-check)" stroke="var(--pass)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                <path d={ICON.cloud} fill="var(--pass)" transform={icon(19)} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

function Blocks({ blocks, copy, clip }: { blocks: Block[]; copy: "behind" | "ahead"; clip: string }) {
  return blocks.map((b, i) => {
    const { x, y, z } = spot(b);
    const shown = b.at !== "out" && (copy === "ahead" ? x >= AHEAD_FROM : x < AHEAD_FROM);
    return (
      <g key={i} data-block={i} data-copy={copy} transform={shift(x, y, z)} opacity={b.at === "out" ? 0 : 1} visibility={shown ? "visible" : "hidden"}>
        <BlockArt b={b} clip={clip} />
      </g>
    );
  });
}

/**
 * The hero drawing, alive. A request card lands on one of three docks (a ticketing system, the IDE, a chat), slides
 * to the middle and rides to the build pad, where it rises into a block as its code is written. The block rides into
 * the gate (your rules), where a beam reads it. A compliant block gets a green gate and a check. A block that breaks
 * a rule is rejected: the gate turns red, the block is knocked back and a cross comes up. Then it is fixed where it
 * stands: it turns orange under a wrench while its code is written again, the beam reads it a second time, the gate
 * turns green and the wrench turns over into a check. Cleared blocks ride on and are lifted into the production
 * frame, where the check becomes a cloud.
 *
 * `dock` is the dock the still frame's request waits on. The hero's chips name the sources, what the gate says and
 * the clouds (`[data-lane-source]` with a `data-dock`, `[data-lane-source-icon]` with a `data-dock`,
 * `[data-lane-verdict]` and `[data-lane-verdict-icon]` with "rejected", "fixed" or "passed", `[data-lane-cloud]`,
 * all inside `[data-hero-stage]`); the lit one follows the drawing, starting from the one marked `data-on`.
 * Runs only while on screen; still frame with reduced motion.
 */
export function LaneAnimated({ className = "", dock = 2 }: { className?: string; dock?: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const clip = useId();
  const blocks = still(dock);

  useGSAP(
    () => {
      const root = svg.current!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const state = still(dock).map((b) => ({ ...b, ...spot(b) }));
      const copies = state.map((_, i) => Array.from(root.querySelectorAll<SVGGElement>(`[data-block="${i}"]`)));
      const part = (i: number, name: string) => copies[i].map((c) => c.querySelector<SVGGElement>(`[data-part="${name}"]`)!);
      const inside = (i: number, sel: string) => copies[i].flatMap((c) => Array.from(c.querySelectorAll<SVGElement>(sel)));
      const orange = root.querySelectorAll("[data-scan='orange']");
      const green = root.querySelectorAll("[data-scan='green']");
      const red = root.querySelectorAll("[data-scan='red']");
      const beam = root.querySelectorAll("[data-scan='beam']");
      let visible = ScrollTrigger.isInViewport(root);
      let spawned = 0;

      const place = (i: number) => {
        const { x, y, z } = state[i];
        const ahead = x >= AHEAD_FROM;
        copies[i].forEach((c) => {
          c.setAttribute("transform", shift(x, y, z));
          c.style.visibility = (c.dataset.copy === "ahead") === ahead ? "visible" : "hidden";
        });
      };

      // a badge hovers above its block for as long as it shows
      const bobs: (gsap.core.Tween | null)[] = state.map(() => null);
      const settle = (i: number) => {
        bobs[i]?.kill();
        bobs[i] = null;
        gsap.set(inside(i, "[data-bob]"), { y: 0 });
      };
      const hover = (i: number) => {
        settle(i);
        bobs[i] = gsap.to(inside(i, "[data-bob]"), { y: -4, duration: 1.5, ease: EASE.drift, repeat: -1, yoyo: true, paused: !visible });
      };
      const setFace = (i: number, face: Face | null) => {
        gsap.set(inside(i, "[data-face]"), { opacity: (_: number, el: SVGElement) => +(el.dataset.face === face) });
        if (face) gsap.set(inside(i, "[data-bob]"), { "--badge-tint": TINT[face] });
      };
      // a badge pops up out of the block, then hovers
      const popBadge = (tl: gsap.core.Timeline, i: number, face: Face, at: gsap.Position) => {
        tl.add(() => {
          setFace(i, face);
          gsap.set(part(i, "badge"), { opacity: 1 });
        }, at)
          .fromTo(
            inside(i, "[data-pop]"),
            { scale: 0, y: 26, svgOrigin: "0 0" },
            { scale: 1, y: 0, duration: 0.6, ease: "back.out(2.2)", immediateRender: false },
            "<",
          )
          .add(() => hover(i), "<0.45");
      };
      // a badge turns over and shows another face
      const flipBadge = (tl: gsap.core.Timeline, i: number, face: Face, at: gsap.Position) => {
        tl.to(inside(i, "[data-pop]"), { scaleX: 0, svgOrigin: "0 0", duration: 0.18, ease: EASE.leave }, at)
          .add(() => setFace(i, face), ">")
          .to(inside(i, "[data-pop]"), { scaleX: 1, duration: DUR.leave, ease: EASE.pop }, ">");
      };

      // puts a block's parts in the state `b` says, at once (the still frame, and a block that starts again)
      const dress = (i: number, b: Block = state[i]) => {
        const flat = b.as === "card";
        const face = faceOf(b);
        gsap.set(part(i, "body"), { y: flat ? FLAT : 0 });
        gsap.set([part(i, "sides"), part(i, "edges")].flat(), { opacity: flat ? 0 : 1 });
        gsap.set([part(i, "card"), part(i, "ask")].flat(), { opacity: flat ? 1 : 0 });
        gsap.set(part(i, "code"), { opacity: b.as === "code" || b.as === "cleared" ? 1 : 0 });
        gsap.set(inside(i, "[data-part='code'] path"), { opacity: 1, drawSVG: "100%" });
        gsap.set(part(i, "held"), { opacity: b.as === "held" ? 1 : 0 });
        gsap.set(inside(i, "[data-part='heldCode'] path"), { drawSVG: "100%" });
        gsap.set(inside(i, "[data-wrench]"), { rotation: 0, svgOrigin: "0 0" });
        gsap.set(part(i, "spot"), { opacity: b.as === "cleared" ? 1 : 0 });
        gsap.set(part(i, "badge"), { opacity: face ? 1 : 0 });
        gsap.set(inside(i, "[data-pop]"), { scale: 1, y: 0, svgOrigin: "0 0" });
        setFace(i, face);
        gsap.set(copies[i], { opacity: b.at === "out" ? 0 : 1 });
        if (face) hover(i);
        else settle(i);
        place(i);
      };

      // the signs behind the docks, and the names on the hero's chips: one of each is lit
      const stage = root.closest<HTMLElement>("[data-hero-stage]");
      const hooks = (sel: string) => (stage ? Array.from(stage.querySelectorAll<HTMLElement>(sel)) : []);
      const names = hooks("[data-lane-source]");
      const icons = hooks("[data-lane-source-icon]");
      const verdicts = hooks("[data-lane-verdict]");
      const verdictIcons = hooks("[data-lane-verdict-icon]");
      const clouds = hooks("[data-lane-cloud]");
      const signs = SIGNS.map((_, k) => root.querySelector<SVGGElement>(`[data-sign="${k}"]`)!);
      const lit = (els: HTMLElement[]) => Math.max(0, els.findIndex((el) => el.dataset.on !== undefined));
      // how faint a name that is not lit is: read from the page, so the chips' look is written in one place
      const faint = (els: HTMLElement[], on: number) => (els.length > 1 ? +getComputedStyle(els[on ? 0 : 1]).opacity : 1);
      let source = lit(names);
      let cloud = lit(clouds);
      const FAINT = { source: faint(names, source), verdict: faint(verdicts, lit(verdicts)), cloud: faint(clouds, cloud) };
      let lastDock = dock;
      /** The dock the next request lands on: the one the next name on the chip belongs to, or the docks in turn. */
      const nextDock = () => {
        if (names.length) source = (source + 1) % names.length;
        lastDock = names.length ? +(names[source].dataset.dock ?? 0) : (lastDock + 1) % SIGNS.length;
        return lastDock;
      };
      const swap = { duration: DUR.leave, ease: EASE.swap };
      const light = (tl: gsap.core.Timeline, k: number, name: number, at: gsap.Position) => {
        names.forEach((el, n) => tl.to(el, { opacity: n === name ? 1 : FAINT.source, ...swap }, at));
        icons.forEach((el) => tl.to(el, { opacity: +(el.dataset.dock ?? -1) === k ? 1 : 0, ...swap }, at));
        signs.forEach((el, n) => tl.to(el.querySelector("[data-on]"), { opacity: n === k ? 1 : 0, ...swap }, at));
        tl.fromTo(signs[k], { scale: 0.8, svgOrigin: "0 0" }, { scale: 1, duration: DUR.short, ease: EASE.pop, immediateRender: false }, at);
      };
      /**
       * Lights what the gate says on its chip, and that verdict's icon, which lands like a stamp. Quicker than the
       * names of the other chips: the word comes with the gate's colour, not after it.
       */
      const say = (tl: gsap.core.Timeline, verdict: Verdict, at: gsap.Position) => {
        const now = { duration: DUR.micro, ease: EASE.enter };
        verdicts.forEach((el) => tl.to(el, { opacity: el.dataset.laneVerdict === verdict ? 1 : FAINT.verdict, ...now }, at));
        verdictIcons.forEach((el) => {
          const on = el.dataset.laneVerdictIcon === verdict;
          tl.to(el, { opacity: +on, ...now }, at);
          if (on) tl.fromTo(el, { scale: 0.8 }, { scale: 1, duration: DUR.short, ease: EASE.pop, immediateRender: false }, at);
        });
      };

      // start from the still frame, whatever an earlier run left behind
      state.forEach((_, i) => dress(i));
      gsap.set(orange, { opacity: 1 });
      gsap.set([green, red, beam], { opacity: 0 });

      // 1. a request is captured: a card lands on a dock, and that dock's sign and its name on the chip light up...
      const capture = (i: number) => {
        const k = nextDock();
        const b = state[i];
        Object.assign(b, { at: "dock", n: k, as: "card", blocked: PATTERN[spawned++ % PATTERN.length], x: DOCK.x, y: DOCK.y[k], z: 3 });
        const card = { ...b };
        const tl = gsap.timeline();
        tl.add(() => dress(i, card), 0)
          .fromTo(copies[i], { opacity: 0 }, { opacity: 1, duration: DUR.short, ease: EASE.enter, immediateRender: false }, 0)
          .to(b, { z: 0, duration: DUR.short, ease: EASE.enter, onUpdate: () => place(i) }, 0);
        light(tl, k, source, 0);
        return tl;
      };
      // ...then slides along the crossbar to the middle dock, where the belt starts
      const merge = (i: number) => gsap.timeline().to(state[i], { y: 0, duration: DUR.short, ease: EASE.swap, onUpdate: () => place(i) });

      // 2. on the build pad the card rises into a block while its code is written
      const generate = (i: number) => {
        const lines = inside(i, "[data-part='code'] path");
        const perCopy = lines.length / copies[i].length;
        const tl = gsap.timeline();
        tl.add(() => {
          gsap.set([part(i, "sides"), part(i, "edges")].flat(), { opacity: 1 });
          gsap.set(lines, { opacity: 0 });
          gsap.set(part(i, "code"), { opacity: 1 });
        }, 0)
          .to([part(i, "card"), part(i, "ask")].flat(), { opacity: 0, duration: DUR.micro, ease: EASE.leave }, 0)
          .to(part(i, "body"), { y: 0, duration: DUR.base, ease: EASE.swap }, 0);
        lines.forEach((line, n) => {
          const at = 0.45 + (n % perCopy) * 0.16;
          tl.fromTo(line, { opacity: 1, drawSVG: "0%" }, { drawSVG: "100%", duration: 0.45, ease: "power2.inOut", immediateRender: false }, at);
        });
        state[i].as = "code";
        return tl;
      };

      // 3. the gate reads the block under it and gives its verdict: the same code always gets the same one
      const sweep = (tl: gsap.core.Timeline, at: number) => {
        tl.fromTo(beam, { y: 0 }, { y: BEAM, duration: READ, ease: EASE.swap, immediateRender: false }, at)
          .to(beam, { opacity: 1, duration: 0.1, ease: EASE.enter }, at)
          .to(beam, { opacity: 0, duration: 0.12, ease: EASE.leave }, at + READ - 0.1);
      };
      const judge = (i: number) => {
        const b = state[i];
        const tl = gsap.timeline();
        /** When the gate lets the block through. */
        let pass = READ;
        if (b.blocked) {
          // the still frame starts in the middle of a fix, and stays there while the page fades in
          let fix = 0.6;
          if (b.as !== "held") {
            // rejected: the gate turns red, the block is knocked back and a cross comes up
            sweep(tl, 0);
            tl.to(red, { opacity: 1, duration: DUR.micro, ease: EASE.enter }, READ)
              .to(orange, { opacity: 0, duration: DUR.micro, ease: EASE.enter }, READ)
              .to(b, { x: SLOTS[GATE] - KNOCK, duration: 0.14, ease: EASE.leave, onUpdate: () => place(i) }, READ)
              .to(b, { x: SLOTS[GATE], duration: DUR.short, ease: EASE.pop, onUpdate: () => place(i) }, READ + 0.14);
            popBadge(tl, i, "reject", READ);
            say(tl, "rejected", READ);
            // then fixed where it stands: the gate goes back to reading, and the block turns orange under a wrench
            fix = READ + REJECTED;
            tl.to(orange, { opacity: 1, duration: DUR.micro, ease: EASE.enter }, fix)
              .to(red, { opacity: 0, duration: DUR.micro, ease: EASE.enter }, fix)
              .to(part(i, "code"), { opacity: 0, duration: DUR.micro }, fix)
              .to(part(i, "held"), { opacity: 1, duration: DUR.micro, ease: EASE.enter }, fix);
            flipBadge(tl, i, "fix", fix);
            say(tl, "fixed", fix);
          }
          // the wrench works while the block's code is rubbed out and written again, line by line
          const lines = inside(i, "[data-part='heldCode'] path");
          const perCopy = lines.length / copies[i].length;
          lines.forEach((line, n) => {
            const at = fix + 0.3 + (n % perCopy) * 0.3;
            tl.to(line, { drawSVG: "0%", duration: 0.18, ease: EASE.leave }, at).to(line, { drawSVG: "100%", duration: 0.34, ease: "power2.inOut" }, at + 0.2);
          });
          tl.to(inside(i, "[data-wrench]"), { rotation: -24, svgOrigin: "0 0", duration: 0.3, ease: EASE.drift, repeat: 3, yoyo: true }, fix + 0.25);
          // the fix goes through the same gate: read again, and this time it passes
          sweep(tl, fix + FIXING);
          pass = fix + FIXING + READ;
          tl.to(part(i, "held"), { opacity: 0, duration: 0.35, ease: EASE.leave }, pass).to(part(i, "code"), { opacity: 1, duration: 0.35, ease: EASE.enter }, pass);
          flipBadge(tl, i, "check", pass);
        } else {
          sweep(tl, 0);
          popBadge(tl, i, "check", pass);
        }
        // the gate stays green until the belt moves (see advance)
        tl.to(green, { opacity: 1, duration: 0.35, ease: EASE.enter }, pass)
          .to(orange, { opacity: 0, duration: 0.35, ease: EASE.enter }, pass)
          .to(part(i, "spot"), { opacity: 1, duration: DUR.short, ease: EASE.enter }, pass + 0.2);
        say(tl, "passed", pass);
        b.as = "cleared";
        return tl;
      };

      // 4. a cleared block is lifted into the production frame; the one that was there makes room
      const deploy = (i: number, old: number) => {
        const b = state[i];
        const tl = gsap.timeline();
        if (old >= 0) {
          const o = state[old];
          tl.to(copies[old], { opacity: 0, duration: DUR.leave, ease: EASE.leave }, 0)
            .to(o, { z: LANE.lift + 4, duration: DUR.leave, ease: EASE.leave, onUpdate: () => place(old) }, 0)
            .add(() => settle(old), DUR.leave);
          o.at = "out";
        }
        tl.to(inside(i, "[data-pop]"), { scale: 0, svgOrigin: "0 0", duration: DUR.micro, ease: EASE.leave }, 0)
          .add(() => settle(i), DUR.micro)
          .to(b, { z: LANE.lift, duration: 1.05, ease: EASE.swap, onUpdate: () => place(i) }, 0.15);
        popBadge(tl, i, "cloud", 1.1);
        if (clouds.length) {
          cloud = (cloud + 1) % clouds.length;
          clouds.forEach((el, n) => tl.to(el, { opacity: n === cloud ? 1 : FAINT.cloud, ...swap }, 1.1));
        }
        b.at = "frame";
        return tl;
      };

      // 5. the belt moves every block one slot on, and the card on the middle dock rides down to the build pad
      const advance = () => {
        const tl = gsap.timeline();
        state.forEach((b, i) => {
          const riding = b.at === "belt" && b.n < LAST;
          if (!riding && b.at !== "dock") return;
          const n = riding ? b.n + 1 : PAD;
          tl.to(b, { x: SLOTS[n], y: 0, duration: 1.15, ease: EASE.swap, onUpdate: () => place(i) }, 0);
          Object.assign(b, { at: "belt", n });
        });
        // the cleared block leaves through a green gate, which goes back to reading as the next one rides in
        tl.to(orange, { opacity: 1, duration: DUR.short, ease: EASE.swap }, 0.45).to(green, { opacity: 0, duration: DUR.short, ease: EASE.swap }, 0.45);
        return tl;
      };

      let current: gsap.core.Timeline | null = null;
      const cycle = () => {
        const find = (at: Block["at"], n?: number) => state.findIndex((b) => b.at === at && (n === undefined || b.n === n));
        const spare = find("out"), waiting = find("dock"), pad = find("belt", PAD), gate = find("belt", GATE), up = find("belt", LAST);
        // every part of the line does its work at the same time, then the belt moves. A rejection has the stage to
        // itself: the rest of the line waits until the fix is about to start.
        const work = gsap.timeline();
        const judged = gate >= 0 && state[gate].as !== "cleared";
        const rest = judged && state[gate].blocked && state[gate].as !== "held" ? 0.15 + READ + REJECTED - 0.2 : 0;
        if (judged) work.add(judge(gate), 0.15);
        if (pad >= 0 && state[pad].as === "card") work.add(generate(pad), rest);
        if (up >= 0) work.add(deploy(up, find("frame")), rest + 0.3);
        if (waiting >= 0) work.add(merge(waiting), rest + 0.6);
        else if (spare >= 0) {
          work.add(capture(spare), rest + 0.55);
          if (state[spare].y) work.add(merge(spare), rest + 1.4);
        }
        current = gsap.timeline({ onComplete: cycle, paused: !visible }).timeScale(SPEED);
        current.add(work).add(advance(), "+=0.25").to({}, { duration: 0.55 });
      };

      // start right away, so even a quick scroll sees the line move; run only while the drawing is on screen
      const start = gsap.delayedCall(0.35, cycle);
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          [current, ...bobs].forEach((a) => (visible ? a?.resume() : a?.pause()));
        },
      });

      // the rounds are made as the loop goes, after this function has returned, so they are stopped here by hand
      return () => {
        start.kill();
        current?.kill();
        bobs.forEach((b) => b?.kill());
      };
    },
    { scope: svg, dependencies: [dock] },
  );

  return (
    <svg
      ref={svg}
      viewBox={LANE.viewBox}
      width={LANE.w}
      height={LANE.h}
      className={`illo ${className}`}
      aria-hidden="true"
      focusable="false"
      style={{ overflow: "visible" }}
    >
      <defs>
        <clipPath id={clip}>
          <polygon points={LANE.clip} />
        </clipPath>
      </defs>
      <IlloPaths paths={L.back} />
      <g>
        <Blocks blocks={blocks} copy="behind" clip={clip} />
      </g>
      <g data-scan="orange">
        <IlloPaths paths={L.scanOrange} />
      </g>
      <g data-scan="green" opacity={0}>
        <IlloPaths paths={L.scanGreen} />
      </g>
      <g data-scan="red" opacity={0}>
        <IlloPaths paths={L.scanRed} />
      </g>
      {/* the beam that reads a block: only ever seen in motion */}
      <g data-scan="beam" opacity={0}>
        <IlloPaths paths={L.scanBeam} />
      </g>
      <g>
        <Blocks blocks={blocks} copy="ahead" clip={clip} />
      </g>
      <g data-scan="orange">
        <IlloPaths paths={L.scanEdge} />
      </g>
      <g data-scan="green" opacity={0}>
        <IlloPaths paths={L.scanEdgeGreen} />
      </g>
      <g data-scan="red" opacity={0}>
        <IlloPaths paths={L.scanEdgeRed} />
      </g>
      <IlloPaths paths={L.front} />
      <IlloPaths paths={L.frameFront} />
      {/* the signs behind the docks face the viewer; the one whose request came in last is lit: dark, its icon in white */}
      {SIGNS.map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          <g data-sign={k}>
            <circle r={SIGN_R} fill="var(--illo-a)" stroke="var(--illo-edge)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
            <path d={SIGN_ICONS[k]} fill="var(--illo-edge)" transform={icon(16)} />
            <g data-on opacity={k === dock ? 1 : 0}>
              <circle r={SIGN_R} fill="var(--illo-edge)" stroke="var(--illo-edge)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
              <path d={SIGN_ICONS[k]} fill="var(--card)" transform={icon(16)} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
