"use client";

import { useRef } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";
import { MOCK_H, MOCK_W, bindStation, fitCanvas } from "./fit";

/*
 * Station 02, "Checked against rules you can read": Korva's rules as a stack, the rule in focus at the front.
 * Built from the Figma frame (C2, node 115:6105): every rule is the front card, scaled down and lifted for each step
 * back. When the station arrives the rules rush in from deep inside the stage, back ones first, like racks arriving
 * out of the distance. Then the stack keeps turning over: the front rule flies past, the rest step forward, the new
 * front one shows where it came from, and a new rule rushes in at the back. It cycles through all of Korva's rules.
 */

type Rule = { title: string; blocks: boolean; source: string; tag: "Ask" | "Evidence"; text: string };

// the queue: [0] is at the front, then each one a step further back; the ones past VISIBLE wait out of sight
const RULES: Rule[] = [
  { title: "S3 buckets are not public", blocks: true, source: "Security handbook · Data handling", tag: "Evidence", text: "Drafted from 9 review comments on korva/infra" },
  { title: "No SSH open to the internet", blocks: true, source: "Pull request comments", tag: "Ask", text: "“Nobody opens SSH to the internet.”" },
  { title: "Storage is encrypted with KMS", blocks: true, source: "Security handbook · Encryption", tag: "Ask", text: "“Customer data uses KMS keys.”" },
  { title: "Every resource has team and cost-center tags", blocks: false, source: "FinOps guidelines", tag: "Ask", text: "“Every resource has an owner.”" },
  { title: "Dev instances are t3.large or smaller", blocks: false, source: "Jira task description", tag: "Ask", text: "“Dev stays on small instances.”" },
  { title: "RDS has deletion protection in prod", blocks: true, source: "Incident review INC-214", tag: "Ask", text: "“A plan can never delete a prod database.”" },
  { title: "Lambda functions set a timeout", blocks: false, source: "Platform runbook", tag: "Ask", text: "“No function runs without a timeout.”" },
  { title: "Load balancers only serve HTTPS", blocks: true, source: "Security handbook · Network", tag: "Ask", text: "“No plain HTTP in front of customers.”" },
  { title: "CloudTrail is on in every region", blocks: true, source: "SOC 2 · AWS bundle", tag: "Evidence", text: "Imported from the SOC 2 bundle" },
  { title: "Secrets live in Secrets Manager", blocks: true, source: "Pull request comments", tag: "Ask", text: "“No secrets in tfvars, ever.”" },
  { title: "Log groups keep logs for 90 days", blocks: false, source: "Compliance wiki", tag: "Ask", text: "“Logs stay for 90 days.”" },
];

const VISIBLE = 4; // the front rule and three behind it: enough depth, not much noise
const FRONT_TOP = 330; // the front card's top edge on the 626px stage (the stack sits low, filling the card)
const CENTER_X = 346;
const CARD_W = 414;
const SCALE_STEP = 0.895; // each step back is ~10% smaller
const LIFT = [0, 42, 78, 108]; // how far each step back sits above the front card's top edge
const CONTENT_OPACITY = [1, 0.45, 0.28, 0.16]; // legibility fades with depth
const BLUR = [0, 1.5, 3, 4.5]; // and focus does too: further away is softer, like depth of field
const FAR = -2600; // where rules wait before they rush in
const HOLD = 1.9; // seconds each front rule stays in focus
const FIRST_TURN = 0.9; // the first turn comes soon after the stack lands

/** Where a rule k steps behind the front sits, and how it looks there. */
const slot = (k: number) => ({
  y: FRONT_TOP - LIFT[k],
  scale: Math.pow(SCALE_STEP, k),
  z: 0,
  autoAlpha: 1,
  zIndex: VISIBLE - k,
  filter: `blur(${BLUR[k]}px)`,
  backgroundColor: k === 0 ? "rgba(27,27,27,1)" : `rgba(36,36,39,${k === 1 ? 0.4 : 0.25})`,
  borderColor: k === 0 ? "rgba(63,63,70,1)" : "rgba(63,63,70,0.6)",
});
/** Out of sight, deep inside the stage, ready to rush in behind the stack. */
const waiting = () => ({ ...slot(VISIBLE - 1), y: slot(VISIBLE - 1).y - 70, z: FAR, autoAlpha: 0, zIndex: 0 });

function Bars({ blocks }: { blocks: boolean }) {
  return (
    <span className="flex items-end gap-[1.1px]">
      {[7.9, 11.4, 14.8].map((h, i) => (
        <span key={i} data-bar className={`w-[3.4px] rounded-[0.8px] ${blocks ? "bg-[#ef4444]" : i === 0 ? "bg-[#0284c7]" : "bg-[#404040]"}`} style={{ height: h }} />
      ))}
    </span>
  );
}

export function RulesMock() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stop = fitCanvas(root.current!, canvas.current!);
      const rows = gsap.utils.toArray<HTMLElement>("[data-rule]", root.current!); // DOM order = queue order
      const content = (r: HTMLElement) => r.querySelector<HTMLElement>("[data-content]")!;
      const markFront = (front: HTMLElement) => rows.forEach((r) => r.toggleAttribute("data-front", r === front));
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;

      let queue = [...rows];
      let loop: gsap.core.Tween | null = null;

      // everything back to the start: the visible stack is empty, every rule waits far away
      const reset = () => {
        loop?.kill();
        gsap.killTweensOf(rows);
        gsap.killTweensOf(rows.map(content));
        queue = [...rows];
        gsap.set(rows, waiting());
        rows.forEach((r) => gsap.set(content(r), { opacity: 0 }));
        markFront(queue[0]);
      };

      // one turn: the front rule flies past, the rest step forward, a new one rushes in at the back
      const turn = () => {
        const leaving = queue[0];
        gsap.to(leaving, {
          z: 280,
          y: `+=40`,
          autoAlpha: 0,
          duration: 0.6,
          ease: EASE.leave,
          onComplete: () => { gsap.set(leaving, waiting()); },
        });
        queue = [...queue.slice(1), leaving];
        markFront(queue[0]);
        queue.slice(0, VISIBLE).forEach((r, k) => {
          const arriving = k === VISIBLE - 1;
          gsap.to(r, { ...slot(k), duration: arriving ? 1.15 : 0.75, ease: arriving ? EASE.expo : EASE.swap, delay: arriving ? 0.2 : 0.08 });
          gsap.to(content(r), { opacity: CONTENT_OPACITY[k], duration: k === 0 ? 0.6 : 0.5, ease: EASE.enter, delay: k === 0 ? 0.35 : 0.08 });
        });
        loop = gsap.delayedCall(HOLD, turn);
      };

      // the first arrival: the stack builds out of the distance, back ones first
      const intro = gsap.timeline({ paused: true });
      const play = () => {
        reset();
        intro.clear();
        queue.slice(0, VISIBLE).reverse().forEach((r, i) => {
          const k = VISIBLE - 1 - i;
          intro.to(r, { ...slot(k), duration: 1.1, ease: EASE.expo }, 0.05 + i * 0.12);
          intro.to(content(r), { opacity: CONTENT_OPACITY[k], duration: k === 0 ? DUR.short : 0.6, ease: EASE.enter }, k === 0 ? ">-0.2" : "<");
        });
        intro.call(() => { loop = gsap.delayedCall(FIRST_TURN, turn); });
        intro.restart();
      };

      reset();
      const unbind = bindStation(root.current!, 1, {
        restart: play,
        pause: () => { intro.pause(0); reset(); },
      });
      return () => {
        loop?.kill();
        stop();
        unbind();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mock-rules absolute inset-0 overflow-hidden" aria-hidden>
      <div
        ref={canvas}
        className="absolute left-0 top-0 origin-top-left font-sans"
        style={{ width: MOCK_W, height: MOCK_H, scale: "var(--s, 1)", perspective: "900px", perspectiveOrigin: `${CENTER_X}px 120px` }}
      >
        {RULES.map((r, i) => {
          const k = Math.min(i, VISIBLE - 1);
          const shown = i < VISIBLE; // the still frame (reduced motion, no JS): the first seven, stacked
          return (
            <div
              key={r.title}
              data-rule
              data-front={i === 0 ? "" : undefined}
              className="absolute flex items-center overflow-hidden rounded-[9.1px] border px-[18.2px] py-[12.5px]"
              style={{
                left: CENTER_X - CARD_W / 2,
                width: CARD_W,
                top: 0,
                zIndex: shown ? VISIBLE - k : 0,
                transformOrigin: "50% 0%",
                transform: `translateY(${FRONT_TOP - LIFT[k]}px) scale(${Math.pow(SCALE_STEP, k)})`,
                visibility: shown ? undefined : "hidden",
                backgroundColor: i === 0 ? "rgb(27,27,27)" : `rgba(36,36,39,${k === 1 ? 0.4 : 0.25})`,
                borderColor: i === 0 ? "rgb(63,63,70)" : "rgba(63,63,70,0.6)",
                backdropFilter: "blur(16px)",
                filter: shown && BLUR[k] ? `blur(${BLUR[k]}px)` : undefined,
              }}
            >
              <div data-content className="flex min-w-0 flex-1 flex-col gap-[10.2px]" style={{ opacity: shown ? CONTENT_OPACITY[k] : 0 }}>
                <div className="flex items-center justify-between gap-3 whitespace-nowrap">
                  <span className="flex min-w-0 items-center gap-[6.8px]">
                    <Bars blocks={r.blocks} />
                    <span className="truncate text-[14.8px] font-medium leading-[22.7px] text-[#f4f4f5]">{r.title}</span>
                  </span>
                  <span className="text-[14.8px] leading-[22.7px]" style={{ color: r.blocks ? "#fa5252" : "#fbbf24" }}>
                    {r.blocks ? "Blocks merge" : "Warns only"}
                  </span>
                </div>
                <div className="flex flex-col gap-[2.3px] text-[13.6px] leading-[22.7px]">
                  <p className="truncate whitespace-pre text-[#f3f3f5]">
                    {"Source:  "}
                    <span className="text-[#b6b6be]">{r.source}</span>
                  </p>
                  <p className="truncate text-[#a1a1aa]">
                    <span className="font-medium text-[#f3f3f5]">{r.tag}</span>
                    <span className="text-[#f3f3f5]">: </span>
                    {r.text}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
