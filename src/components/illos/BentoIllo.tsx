"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DUR, EASE, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { Icon, type IconName } from "@/components/ui/Icon";
import { IlloPaths } from "./Illo";
import { BENTO, type BentoIlloName } from "./bento-data";

/*
 * The bento's drawings, alive. As each card arrives (a row's cards together) it plays its part, each in its own way:
 *   - each drawing is drawn: the floor's lines first, then its parts, drawn while they drop into place
 *   - then each keeps doing what it stands for, in a loop that runs only while it is on screen:
 *       modes   the switches slide on and off in turn, Check only, Warn, Block, and the matching chip lights up
 *       audit   a sheet of light scans the page and each row turns orange as it is read
 *       stack   your stack, Nimzo's layer and your tools close up into one slab, then open again
 *       machine a change goes into the gate, turns orange, and comes out with a check
 * The markup is the still frame (what reduced motion and no-JS show).
 */

type Part = { id: string; layers: string[] };
const PARTS: Record<BentoIlloName, Part[]> = {
  modes: [
    { id: "floor", layers: ["floor"] },
    { id: "panel", layers: ["panel"] },
    { id: "k0", layers: ["knob0", "knob0On"] },
    { id: "k1", layers: ["knob1", "knob1On"] },
    { id: "k2", layers: ["knob2", "knob2On"] },
  ],
  audit: [
    { id: "floor", layers: ["floor"] },
    { id: "stand", layers: ["stand"] },
    ...[0, 1, 2, 3, 4].map((i) => ({ id: `r${i}`, layers: [`row${i}`, `row${i}On`] })),
    { id: "reader", layers: ["reader"] },
    { id: "scan", layers: ["scan"] },
  ],
  stack: [
    { id: "floor", layers: ["floor"] },
    { id: "base", layers: ["base"] },
    { id: "posts", layers: ["posts"] },
    { id: "mid", layers: ["mid"] },
    { id: "top", layers: ["top", "topOn"] },
  ],
  machine: [
    { id: "floor", layers: ["floor"] },
    { id: "padIn", layers: ["padIn"] },
    { id: "in", layers: ["packetIn", "packetInOn"] },
    { id: "gate", layers: ["gateBack", "core", "gateFront"] },
    { id: "padOut", layers: ["padOut"] },
    { id: "out", layers: ["packetOut", "packetOutOn"] },
    { id: "check", layers: ["check"] },
  ],
};

// the still frame: which layers start hidden
const HIDDEN: Record<BentoIlloName, string[]> = {
  modes: ["knob0On", "knob1On", "knob2"], // Block is on
  audit: ["row0On", "row1On", "row3On", "row4On", "row2", "scan"], // the one finding, as in the static drawing
  stack: ["topOn"],
  machine: ["packetInOn", "packetOutOn"],
};

// the switches' own colours when on: Check only blue, Warn yellow, Block the brand orange
const TINT: (CSSProperties & Record<string, string>)[] = [
  { "--accent": "#0284c7", "--illo-acc-top": "#cfe9f7", "--illo-acc-side": "#8ccbee", "--glow": "rgb(2 132 199 / 0.5)" },
  { "--accent": "#d99a00", "--illo-acc-top": "#fde9a8", "--illo-acc-side": "#f6cf5e", "--glow": "rgb(245 180 0 / 0.55)" },
  {},
];

type Vec = readonly [number, number];
const along = (v: Vec, n: number) => ({ x: v[0] * n, y: v[1] * n });
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When a card has faded in (cards in one row arrive together), it plays its part: start just after the card's reveal. */
const ARRIVE = { start: "top 82%", delay: 0.6 } as const;

/** Plays `intro` once when its card comes into view, then keeps `loop` running only while `el` is on screen. */
function whenInView(el: Element, intro: gsap.core.Timeline, loop: gsap.core.Timeline | null) {
  const card = el.closest("article") ?? el;
  let visible = false;
  let looping = false;
  intro.eventCallback("onComplete", () => {
    looping = true;
    if (visible) loop?.play();
  });
  const start = ScrollTrigger.create({ trigger: card, start: ARRIVE.start, once: true, onEnter: () => gsap.delayedCall(ARRIVE.delay, () => intro.play()) });
  const seen = ScrollTrigger.create({
    trigger: el,
    start: "top bottom",
    end: "bottom top",
    onToggle: (s) => {
      visible = s.isActive;
      if (!looping || !loop) return;
      if (visible) loop.play();
      else loop.pause();
    },
  });
  return () => {
    start.kill();
    seen.kill();
    loop?.kill();
    intro.kill();
  };
}

/** The drawing is drawn: floor lines first, then each part drawn while it drops into place, its faces filling in. */
function drawIn(svg: SVGSVGElement, parts: string[]) {
  const tl = gsap.timeline({ paused: true });
  const strokes = (el: Element) => el.querySelectorAll('path:not([stroke="none"])');
  const fills = (el: Element) => el.querySelectorAll('path[stroke="none"]');
  const floor = svg.querySelector('[data-part="floor"]')!;
  // some parts are all lines or all faces: only tween what is there
  const from = (els: NodeListOf<Element>, vars: gsap.TweenVars, at: number) => els.length && tl.from(els, vars, at);
  from(strokes(floor), { drawSVG: "0%", duration: 1.4, ease: "power2.inOut", stagger: 0.02 }, 0);
  from(fills(floor), { opacity: 0, duration: 0.9, ease: EASE.enter }, 0.6);
  parts.forEach((id, i) => {
    const part = svg.querySelector(`[data-part="${id}"]`)!;
    const t = 0.5 + i * 0.22;
    tl.from(part, { y: -60, duration: 1.6, ease: EASE.enter }, t);
    from(strokes(part), { drawSVG: "0%", duration: 1.5, ease: "power2.inOut", stagger: 0.03 }, t);
    from(fills(part), { opacity: 0, duration: 0.8, ease: EASE.enter, stagger: 0.02 }, t + 0.9);
  });
  return tl;
}

function Drawing({ name, width, svgRef }: { name: BentoIlloName; width: number; svgRef: React.Ref<SVGSVGElement> }) {
  const d = BENTO[name];
  const layers = d.layers as unknown as Record<string, Parameters<typeof IlloPaths>[0]["paths"]>;
  const hidden = HIDDEN[name];
  const still = name === "modes" ? along(BENTO.modes.unit.y, BENTO.modes.travel) : null; // Block's knob sits on
  return (
    <svg
      ref={svgRef}
      viewBox={d.viewBox}
      width={width}
      height={Math.round((width * d.h) / d.w)}
      className="illo h-auto max-w-full"
      data-illo={name}
      aria-hidden="true"
      focusable="false"
      style={{ overflow: "visible" }}
    >
      {PARTS[name].map((p) => (
        <g
          key={p.id}
          data-part={p.id}
          style={name === "modes" && p.id.startsWith("k") ? TINT[+p.id[1]] : undefined}
          transform={still && p.id === "k2" ? `translate(${still.x} ${still.y})` : undefined}
        >
          {p.layers.map((l) => (
            <g key={l} data-layer={l} opacity={hidden.includes(l) ? 0 : undefined}>
              <IlloPaths paths={layers[l]} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function useFigure(name: BentoIlloName, build: (svg: SVGSVGElement, q: (s: string) => Element) => gsap.core.Timeline | null) {
  const svg = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (reduced()) return;
      const el = svg.current!;
      const q = (s: string) => el.querySelector(s)!;
      const intro = drawIn(el, PARTS[name].filter((p) => p.id !== "floor").map((p) => p.id));
      return whenInView(el, intro, build(el, q));
    },
    { scope: svg },
  );
  return svg;
}

const layer = (q: (s: string) => Element, l: string) => q(`[data-layer="${l}"]`);
const part = (q: (s: string) => Element, p: string) => q(`[data-part="${p}"]`);

/* ---------------------------------------------------------------------------------------------------------------- */

const CHIPS: { label: string; icon: IconName; on: string }[] = [
  { label: "Check only", icon: "eye", on: "border-transparent bg-[#0284c7] font-medium text-white" },
  { label: "Warn", icon: "warning", on: "border-transparent bg-[#f5b400] font-medium text-[#1a1512]" },
  { label: "Block", icon: "prohibit", on: "border-transparent bg-[#e10909] font-medium text-white" },
];

/** Block, Warn or Check only: three switches, one on at a time, and the chip of the one that is on. */
export function ModesFigure({ width }: { width: number }) {
  const [active, setActive] = useState(2);
  const svg = useFigure("modes", (_, q) => {
    const { unit, travel } = BENTO.modes;
    const on = along(unit.y, travel);
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    // from Block, round again: Check only, Warn, Block
    [0, 1, 2].forEach((k, step) => {
      const prev = (k + 2) % 3;
      const t = 1.6 + step * 2.4;
      tl.to(part(q, `k${prev}`), { x: 0, y: 0, duration: 0.8, ease: EASE.swap }, t)
        .to(layer(q, `knob${prev}On`), { opacity: 0, duration: 0.5, ease: EASE.enter }, t)
        .to(layer(q, `knob${prev}`), { opacity: 1, duration: 0.5, ease: EASE.enter }, t)
        .to(part(q, `k${k}`), { ...on, duration: 0.8, ease: EASE.swap }, t + 0.15)
        .to(layer(q, `knob${k}On`), { opacity: 1, duration: 0.5, ease: EASE.enter }, t + 0.45)
        .to(layer(q, `knob${k}`), { opacity: 0, duration: 0.5, ease: EASE.enter }, t + 0.45)
        .call(() => setActive(k), undefined, t + 0.5);
    });
    return tl;
  });
  return (
    <div className="flex flex-1 flex-col items-center justify-end gap-5">
      <Drawing name="modes" width={width} svgRef={svg} />
      <div className="flex flex-wrap justify-center gap-1.5">
        {CHIPS.map((c, i) => (
          <span
            key={c.label}
            className={`inline-flex h-8 items-center gap-2 rounded-full border pl-[11px] pr-[13px] text-[12px] transition-[background-color,color,border-color] duration-500 ${
              i === active ? c.on : "border-line bg-sunken text-muted"
            }`}
          >
            <Icon name={c.icon} size={13} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** An audit: a sheet of light reads the page from top to bottom, each row turning orange as it is read. */
export function AuditFigure({ width }: { width: number }) {
  const svg = useFigure("audit", (_, q) => {
    const { unit, rows, scanFrom, scanTo } = BENTO.audit;
    const SWEEP = 2.6;
    const scan = part(q, "scan");
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.5 });
    // the still frame's one orange row hands over to the scan
    gsap.set(layer(q, "row2On"), { opacity: 0 });
    gsap.set([layer(q, "row2"), layer(q, "scan")], { opacity: 1 });
    gsap.set(scan, { opacity: 0 });
    tl.fromTo(scan, { ...along(unit.y, 0), opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none", immediateRender: false }, 0.2)
      .to(scan, { ...along(unit.y, scanTo - scanFrom), duration: SWEEP, ease: "none" }, 0.2)
      .to(scan, { opacity: 0, duration: 0.3, ease: "none" }, 0.2 + SWEEP - 0.3);
    rows.forEach((y, i) => {
      const t = 0.2 + ((y - scanFrom) / (scanTo - scanFrom)) * SWEEP;
      tl.to(layer(q, `row${i}On`), { opacity: 1, duration: 0.2, ease: "none" }, t - 0.05).to(layer(q, `row${i}On`), { opacity: 0, duration: 0.9, ease: EASE.enter }, t + 0.7);
    });
    return tl;
  });
  return <Drawing name="audit" width={width} svgRef={svg} />;
}

/** Nothing to migrate: your stack, Nimzo's layer and your tools close up into one slab, then open again. */
export function StackFigure({ width }: { width: number }) {
  const svg = useFigure("stack", (_, q) => {
    const { unit, merge } = BENTO.stack;
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    const close = { duration: 1.1, ease: EASE.swap };
    tl.to(part(q, "base"), { ...along(unit.z, merge.base), ...close }, 1.2)
      .to(part(q, "top"), { ...along(unit.z, merge.top), ...close }, 1.2)
      .to(part(q, "mid"), { ...along(unit.x, merge.midX), ...close }, 1.2)
      .to(part(q, "posts"), { opacity: 0, duration: 0.4, ease: EASE.enter }, 1.2)
      .to(layer(q, "topOn"), { opacity: 1, duration: 0.5, ease: EASE.enter }, 2.1)
      .to(layer(q, "topOn"), { opacity: 0, duration: 0.5, ease: EASE.enter }, 3.6)
      .to([part(q, "base"), part(q, "top"), part(q, "mid")], { x: 0, y: 0, ...close }, 3.8)
      .to(part(q, "posts"), { opacity: 1, duration: 0.5, ease: EASE.enter }, 4.5)
      .to({}, { duration: 0.4 }, 4.9);
    return tl;
  });
  return <Drawing name="stack" width={width} svgRef={svg} />;
}

/** One gate: a change goes into the gate, turns orange inside it, and comes out on the other side with a check. */
export function MachineFigure({ width }: { width: number }) {
  const svg = useFigure("machine", (_, q) => {
    const { unit, into, outFrom } = BENTO.machine;
    const inP = part(q, "in");
    const outP = part(q, "out");
    const check = part(q, "check");
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    tl
      // into the gate, turning orange on the way; the last change and its check leave the right pad
      .to(inP, { ...along(unit.x, into), duration: 1.3, ease: EASE.swap }, 0.8)
      .to([outP, check], { opacity: 0, y: "-=10", duration: 0.5, ease: EASE.leave }, 0.8)
      .to(layer(q, "packetInOn"), { opacity: 1, duration: 0.4, ease: EASE.enter }, 1.5)
      .to(layer(q, "packetIn"), { opacity: 0, duration: 0.4, ease: EASE.enter }, 1.5)
      .to(inP, { opacity: 0, duration: 0.35, ease: "none" }, 1.95)
      // the rules run
      .to(layer(q, "core"), { opacity: 0.35, duration: 0.22, ease: EASE.drift, yoyo: true, repeat: 3 }, 2)
      // out of the hole, orange, cooling to a cleared change with a check
      .set(layer(q, "packetOutOn"), { opacity: 1 }, 2.8)
      .set(layer(q, "packetOut"), { opacity: 0 }, 2.8)
      .fromTo(outP, { ...along(unit.x, outFrom), opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1.1, ease: EASE.expo, immediateRender: false }, 2.85)
      .to(layer(q, "packetOutOn"), { opacity: 0, duration: 0.5, ease: EASE.enter }, 3.7)
      .to(layer(q, "packetOut"), { opacity: 1, duration: 0.5, ease: EASE.enter }, 3.7)
      .fromTo(check, { y: 0, opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: DUR.short, ease: EASE.pop, immediateRender: false }, 3.9)
      // the next change drops onto the left pad
      .set(layer(q, "packetIn"), { opacity: 1 }, 4.6)
      .set(layer(q, "packetInOn"), { opacity: 0 }, 4.6)
      .fromTo(inP, { x: 0, y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: EASE.expo, immediateRender: false }, 4.6)
      .to({}, { duration: 0.6 }, 5.4);
    return tl;
  });
  return <Drawing name="machine" width={width} svgRef={svg} />;
}

/** A mock-up card that slides in when its card arrives, from the bottom or from the corner, and stays. */
export function BentoSlide({ from, className, children, ...rest }: { from: "corner" | "bottom"; className?: string; children: ReactNode } & Record<`data-${string}`, string>) {
  const el = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (reduced()) return;
      const node = el.current!;
      const start = from === "corner" ? { x: 120, y: 120 } : { y: 140 };
      gsap.set(node, { ...start, autoAlpha: 0 });
      const st = ScrollTrigger.create({
        trigger: node.closest("article") ?? node,
        start: ARRIVE.start,
        once: true,
        onEnter: () => gsap.to(node, { x: 0, y: 0, autoAlpha: 1, duration: 1.5, ease: EASE.enter, delay: ARRIVE.delay }),
      });
      return () => st.kill();
    },
    { scope: el },
  );
  return (
    <div ref={el} className={className} {...rest}>
      {children}
    </div>
  );
}
