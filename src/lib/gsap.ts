"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, useGSAP);

/**
 * One ease per kind of motion, so the page moves with one hand.
 * - enter:  things arriving (reveals, cards, images). Fast start, long soft landing.
 * - expo:   big type and the page intro. Sharper start, longer tail.
 * - leave:  things going away (scrolling back up, nav hiding). Gentle start, quick exit; always shorter than enter.
 * - swap:   state changes in place (accordion, theme sheet). Symmetric.
 * - drift:  idle loops (floating chips, hovering parts). Sine, never noticed as a curve.
 * Scrubbed tweens use "none": the scroll is the ease, Lenis smooths it.
 */
export const EASE = {
  enter: CustomEase.create("nimzo-enter", "M0,0 C0.32,0.72 0,1 1,1"),
  expo: CustomEase.create("nimzo-expo", "M0,0 C0.16,1 0.3,1 1,1"),
  leave: CustomEase.create("nimzo-leave", "M0,0 C0.55,0 0.85,0.35 1,1"),
  swap: CustomEase.create("nimzo-swap", "M0,0 C0.65,0 0.35,1 1,1"),
  pop: "back.out(1.5)",
  drift: "sine.inOut",
} as const;

/** Durations in seconds: enter is always longer than leave. */
export const DUR = { micro: 0.25, leave: 0.4, short: 0.55, base: 0.9, long: 1.25, intro: 1.4 } as const;

/** Cadence between siblings arriving together. */
export const STAGGER = { tight: 0.05, base: 0.08, loose: 0.12 } as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
