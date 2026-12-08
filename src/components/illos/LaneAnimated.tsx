"use client";

import { useRef } from "react";
import { DUR, EASE, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { IlloPaths } from "./Illo";
import { LANE } from "./lane-data";

const { layers: L, slots: SLOTS, gateSlot: GATE, spawnX: SPAWN, exitX: EXIT, unit: U, badge: BADGE } = LANE;
/** How high the check badge floats above the block's top, in viewBox units. */
const BADGE_LIFT = 38;
/** Playback speed of the belt loop (1 = the timings written below). */
const SPEED = 1.3;
const LAST = SLOTS.length - 1;
/** A block whose centre is past this world x is drawn in front of the scan plane. */
const AHEAD_FROM = 54;

type Block = { slot: number; blocked: boolean; cleared: boolean };
/** The still frame from the design: two waiting, one held at the gate, two cleared, one more waiting off the belt. */
const START: Block[] = [
  { slot: 0, blocked: false, cleared: false },
  { slot: 1, blocked: true, cleared: false },
  { slot: 2, blocked: true, cleared: false },
  { slot: 3, blocked: false, cleared: true },
  { slot: 4, blocked: false, cleared: true },
  { slot: -1, blocked: false, cleared: false },
];
/** Which new blocks break a rule: about one in three, irregular enough not to feel like a metronome. */
const PATTERN = [false, true, false, false, true, false, true, false];

const xOf = (slot: number) => (slot < 0 ? SPAWN : SLOTS[slot]);
const shift = (x: number) => `translate(${(U[0] * x).toFixed(2)} ${(U[1] * x).toFixed(2)})`;

function BlockArt({ b }: { b: Block }) {
  const held = b.slot === GATE && b.blocked && !b.cleared;
  return (
    <>
      <g data-part="base">
        <IlloPaths paths={L.packetBase} />
      </g>
      <g data-part="rules" opacity={b.cleared || held ? 0 : 1}>
        <IlloPaths paths={L.packetRules} />
      </g>
      <g data-part="held" opacity={held ? 1 : 0}>
        <IlloPaths paths={L.packetHeld} />
      </g>
      <g data-part="check" opacity={b.cleared ? 1 : 0}>
        <g data-spot>
          <IlloPaths paths={L.packetCheck} />
        </g>
        {/* the check badge faces the viewer and hovers above the block */}
        <g transform={`translate(${BADGE[0]} ${BADGE[1] - BADGE_LIFT})`}>
          <g data-pop>
            <g data-bob style={{ filter: "drop-shadow(0 4px 5px rgb(47 125 79 / 0.28))" }}>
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
          </g>
        </g>
      </g>
    </>
  );
}

function Blocks({ copy }: { copy: "behind" | "ahead" }) {
  return START.map((b, i) => {
    const x = xOf(b.slot);
    const shown = b.slot >= 0 && (copy === "ahead" ? x >= AHEAD_FROM : x < AHEAD_FROM);
    return (
      <g key={i} data-block={i} data-copy={copy} transform={shift(x)} opacity={b.slot < 0 ? 0 : 1} visibility={shown ? "visible" : "hidden"}>
        <BlockArt b={b} />
      </g>
    );
  });
}

/**
 * The hero drawing, alive: blocks ride the belt into the gate (your rules). A compliant block gets a green gate and a
 * check and rides on. A block that breaks a rule is held: it pulses orange while the fix is made, then the gate turns
 * green, it gets its check and rides on. Runs only while on screen; still frame with reduced motion.
 */
export function LaneAnimated({ className = "" }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const root = svg.current!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const state = START.map((b) => ({ ...b, x: xOf(b.slot) }));
      const copies = state.map((_, i) => Array.from(root.querySelectorAll<SVGGElement>(`[data-block="${i}"]`)));
      const part = (i: number, name: string) => copies[i].map((c) => c.querySelector<SVGGElement>(`[data-part="${name}"]`)!);
      const orange = root.querySelectorAll("[data-scan='orange']");
      const green = root.querySelectorAll("[data-scan='green']");
      let spawned = 0;

      // the check: pops up out of the block, then hovers above it
      const inCheck = (i: number, sel: string) => copies[i].map((c) => c.querySelector<SVGGElement>(`[data-part="check"] ${sel}`)!);
      const bobs: (gsap.core.Tween | null)[] = state.map(() => null);
      const hover = (i: number) => {
        bobs[i]?.kill();
        bobs[i] = gsap.to(inCheck(i, "[data-bob]"), { y: -4, duration: 1.5, ease: EASE.drift, repeat: -1, yoyo: true });
      };
      const popCheck = (tl: gsap.core.Timeline, i: number, at: string) => {
        tl.set(part(i, "check"), { opacity: 1 }, at)
          .fromTo(inCheck(i, "[data-spot]"), { opacity: 0 }, { opacity: 1, duration: DUR.short, ease: EASE.enter }, "<")
          .fromTo(
            inCheck(i, "[data-pop]"),
            { scale: 0, y: 26, transformOrigin: "50% 50%" },
            { scale: 1, y: 0, duration: 0.6, ease: "back.out(2.2)" },
            "<",
          )
          .add(() => hover(i), "-=0.15");
      };
      state.forEach((b, i) => b.cleared && hover(i));

      const place = (i: number) => {
        const { x } = state[i];
        const ahead = x >= AHEAD_FROM;
        copies[i].forEach((c) => {
          c.setAttribute("transform", shift(x));
          c.style.visibility = (c.dataset.copy === "ahead") === ahead ? "visible" : "hidden";
        });
      };

      // 1. the block under the gate is judged
      const judge = (tl: gsap.core.Timeline) => {
        const i = state.findIndex((b) => b.slot === GATE);
        if (i < 0 || state[i].cleared) return;
        const b = state[i];
        if (b.blocked) {
          tl.to(part(i, "rules"), { opacity: 0, duration: DUR.micro })
            .to(part(i, "held"), { opacity: 1, duration: DUR.micro, ease: EASE.enter }, "<")
            // held: pulses while the fix is made
            .to(part(i, "held"), { opacity: 0.3, duration: 0.45, ease: EASE.drift, repeat: 3, yoyo: true });
        }
        tl.to(green, { opacity: 1, duration: 0.35, ease: EASE.enter }, b.blocked ? ">-0.1" : ">")
          .to(orange, { opacity: 0, duration: 0.35, ease: EASE.enter }, "<")
          .to(part(i, "held"), { opacity: 0, duration: 0.35, ease: EASE.leave }, "<")
          .to(part(i, "rules"), { opacity: 0, duration: DUR.micro }, "<");
        popCheck(tl, i, "-=0.1");
        tl.add(() => { b.cleared = true; })
          .to(green, { opacity: 0, duration: DUR.short, ease: EASE.swap }, "+=0.45")
          .to(orange, { opacity: 1, duration: DUR.short, ease: EASE.swap }, "<");
      };

      // 2. the belt moves every block one slot on; the last one leaves, a new one arrives
      const advance = (tl: gsap.core.Timeline) => {
        const at = tl.duration();
        state.forEach((b, i) => {
          const leaving = b.slot === LAST;
          const arriving = b.slot < 0;
          const to = leaving ? EXIT : SLOTS[b.slot + 1];
          if (arriving) {
            b.x = SPAWN;
            place(i);
            tl.to(copies[i], { opacity: 1, duration: 0.6, ease: EASE.enter }, at);
          }
          tl.to(b, { x: to, duration: 1.15, ease: EASE.swap, onUpdate: () => place(i) }, at);
          if (leaving) tl.to(copies[i], { opacity: 0, duration: 0.6, ease: EASE.leave }, at + 0.45);
          b.slot = leaving ? -1 : b.slot + 1;
        });
        // the block that left goes back to the start, fresh
        tl.add(() => {
          const i = state.findIndex((b) => b.slot === -1);
          const b = state[i];
          b.cleared = false;
          b.blocked = PATTERN[spawned++ % PATTERN.length];
          bobs[i]?.kill();
          bobs[i] = null;
          gsap.set(inCheck(i, "[data-bob]"), { y: 0 });
          gsap.set(part(i, "check"), { opacity: 0 });
          gsap.set(part(i, "held"), { opacity: 0 });
          gsap.set(part(i, "rules"), { opacity: 1 });
          b.x = SPAWN;
          place(i);
        });
      };

      let current: gsap.core.Timeline | null = null;
      let visible = ScrollTrigger.isInViewport(root);
      const cycle = () => {
        const tl = gsap.timeline({ onComplete: cycle, paused: !visible }).timeScale(SPEED);
        judge(tl);
        tl.to({}, { duration: 0.25 });
        advance(tl);
        tl.to({}, { duration: 0.55 });
        current = tl;
      };

      // start right away, so even a quick scroll sees the belt move; run only while the drawing is on screen
      gsap.delayedCall(0.35, cycle);
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (!current) return;
          if (visible) current.resume();
          else current.pause();
        },
      });
    },
    { scope: svg },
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
      <IlloPaths paths={L.back} />
      <g>
        <Blocks copy="behind" />
      </g>
      <g data-scan="orange">
        <IlloPaths paths={L.scanOrange} />
      </g>
      <g data-scan="green" opacity={0}>
        <IlloPaths paths={L.scanGreen} />
      </g>
      <g>
        <Blocks copy="ahead" />
      </g>
      <g data-scan="orange">
        <IlloPaths paths={L.scanEdge} />
      </g>
      <g data-scan="green" opacity={0}>
        <IlloPaths paths={L.scanEdgeGreen} />
      </g>
      <IlloPaths paths={L.front} />
    </svg>
  );
}
