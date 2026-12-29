"use client";

import { useRef } from "react";
import { DUR, EASE, STAGGER, gsap, useGSAP } from "@/lib/gsap";
import { MOCK_H, MOCK_W, bindStation, fitCanvas } from "./fit";
import { mockIcon } from "./icons";

/*
 * Station 03, "The same verdict, every time.": one rule, two runs, one answer. The finding card is built from the
 * Figma frame (C2, node 115:6195); before it opens it is the compact rule card of station 02.
 *   1. "Run #1" arrives and the rule card evaluates: its background fills with orange like a progress bar
 *   2. the card opens downward into the finding: the code with the red line, the resource, the reason; Blocked
 *   3. "Run #2" (a different value, same problem) evaluates the same way and opens to the same verdict
 * The markup is the final frame (what reduced motion and no-JS show); the script hides it and plays it in.
 */

const C = {
  fg: "#f3f3f5",
  fg2: "#b6b6be",
  fg3: "#a1a1aa",
  title: "#e7e7ea",
  id: "#8c8c94",
  dim: "#62626c",
  count: "#9d9da7",
  card: "#1b1b1b",
  cardBorder: "#3f3f46",
  border: "#36363d",
  brand: "#e67445",
  red: "#fa5252",
  blocker: "#f87171",
  dangerLine: "#271315",
};

const LEFT = 40;
const CARD_W = 580;
const RUN_TOP = [18, 324]; // each run: its label row (20px), 8px, then the card (256px open)
const COMPACT_H = 98; // the card's height while it is still the rule card (header, Source, Evidence)
const CAP = 12; // the card's rounded bottom edge, carried down as the card opens

const RUNS = [
  { name: "Run #1", commit: "7c2e1f4", acl: "public-read", reason: "lets anyone on the internet read invoice-exports." },
  { name: "Run #2", commit: "9b81d0c", acl: "authenticated-read", reason: "still lets any AWS account read invoice-exports." },
];

const icon = (name: string, size: number) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny static UI icons exported from the design
  <img src={mockIcon(name)} alt="" width={size} height={size} className="block shrink-0" />
);

function CodeLine({ n, code, hit }: { n: number; code: string; hit?: boolean }) {
  return (
    <div className="flex items-center px-[12px]" style={{ background: hit ? C.dangerLine : undefined }}>
      <span className="w-[36px] shrink-0 pr-[12px] text-right text-[11px]" style={{ color: C.dim }}>
        {n}
      </span>
      <span className="whitespace-pre text-[12px]" style={{ color: hit ? C.fg : C.fg2 }}>
        {code}
      </span>
    </div>
  );
}

function Run({ run, top, last }: { run: (typeof RUNS)[number]; top: number; last: boolean }) {
  return (
    <div data-run className="absolute flex flex-col gap-[8px]" style={{ left: LEFT, top, width: CARD_W }}>
      {/* the run: which one, which commit, and its verdict once the policy has answered */}
      <div className="relative flex h-[20px] items-center justify-between whitespace-nowrap font-mono text-[12px] leading-[20px]">
        <span className="flex items-center gap-[8px]">
          <span style={{ color: C.fg }}>{run.name}</span>
          <span style={{ color: C.dim }}>·</span>
          <span style={{ color: C.fg3 }}>{run.commit}</span>
        </span>
        <span data-evaluating className="absolute right-0 flex items-center gap-[6px] font-sans" style={{ color: C.fg3, opacity: 0 }}>
          <span className="mock-spin">{icon("loader-circle", 12)}</span>
          Evaluating policy…
        </span>
        <span className="flex items-center gap-[12px]">
          {last && (
            <span data-same className="font-sans text-[12px] font-medium" style={{ color: C.brand }}>
              Same verdict
            </span>
          )}
          <span data-verdict className="flex items-center gap-[6px]" style={{ color: C.red }}>
            {icon("ban", 12)}
            Blocked · KV-S3-01
          </span>
        </span>
      </div>

      <div data-finding className="relative" style={{ width: CARD_W }}>
        {/* the card's surface, revealed downward by a clip as it opens; the cap is its rounded bottom edge */}
        <span data-frame className="absolute inset-0 rounded-[12px] border" style={{ background: C.card, borderColor: C.cardBorder }} />
        <span
          data-cap
          className="absolute inset-x-0 bottom-0 rounded-b-[12px] border border-t-0"
          style={{ height: CAP, background: C.card, borderColor: C.cardBorder }}
        />
        {/* the evaluation's progress, across the compact card */}
        <span data-fill className="absolute inset-x-px top-px overflow-hidden rounded-[11px]" style={{ height: COMPACT_H - 2, opacity: 0 }}>
          <span data-fill-bar className="absolute inset-0 origin-left" style={{ background: "rgb(230 116 69 / 0.12)" }} />
        </span>

        <div className="relative flex flex-col gap-[12px] px-[13px] pb-[13px] pt-[11px]">
          {/* header: the rule, and what it does to the merge (the rule card) or what it found (the finding) */}
          <div className="flex h-[20px] items-center justify-between whitespace-nowrap">
            <span className="flex items-center gap-[6px]">
              <span className="flex items-end gap-[2px]">
                {[5, 8, 11].map((h) => (
                  <span key={h} className="w-[3px] rounded-[1px]" style={{ height: h, background: C.brand }} />
                ))}
              </span>
              <span className="text-[13px] font-medium leading-[13px]" style={{ color: C.title }}>
                S3 buckets are not public
                <span className="ml-[10px]" style={{ color: C.id }}>KV-S3-01</span>
              </span>
            </span>
            <span className="relative flex items-center">
              <span data-blocks className="absolute right-0 text-[13px]" style={{ color: C.red, opacity: 0 }}>
                Blocks merge
              </span>
              <span data-blocker className="flex items-center gap-[16px]">
                <span className="flex items-center gap-[4px] text-[12px] font-medium leading-[16px]" style={{ color: C.blocker }}>
                  {icon("ban", 12)}
                  Blocker
                </span>
                <span className="flex items-center gap-[8px] text-[12px] leading-[20px]" style={{ color: C.count }}>
                  <span className="flex items-center gap-[2px]">{icon("file-code", 14)}1</span>
                  <span className="flex items-center gap-[2px]">{icon("box", 14)}1</span>
                </span>
              </span>
            </span>
          </div>

          <div className="relative">
            {/* the rule card's body, until the card opens */}
            <div data-compact className="absolute inset-x-0 top-0 flex flex-col gap-[2px] text-[12.5px] leading-[20px]" style={{ opacity: 0 }}>
              <p className="whitespace-pre" style={{ color: C.fg }}>
                {"Source:  "}
                <span style={{ color: C.fg2 }}>Security handbook · Data handling</span>
              </p>
              <p style={{ color: C.fg3 }}>
                <span className="font-medium" style={{ color: C.fg }}>Evidence: </span>
                Drafted from 9 review comments on korva/infra
              </p>
            </div>

            {/* the finding */}
            <div className="flex flex-col gap-[12px]">
              <div className="flex flex-col gap-[10px]">
                <div data-detail className="overflow-hidden rounded-[8px] border font-mono leading-[20px]" style={{ background: "#0c0c0f", borderColor: C.border }}>
                  <div className="flex items-center gap-[8px] px-[12px] py-[6px] text-[12px] leading-[16px]" style={{ background: "#1f1f1f", color: C.fg }}>
                    {icon("chevron-down-sm", 12)}
                    modules/billing/s3.tf
                  </div>
                  <div className="pb-[6px] pt-[4px]">
                    <CodeLine n={11} code={'bucket     = "korva-invoice-exports"'} />
                    <CodeLine n={12} code={`acl        = "${run.acl}"`} hit />
                    <CodeLine n={13} code="versioning = true" />
                  </div>
                </div>
                <div data-detail className="flex items-center gap-[6px] font-mono text-[12px] leading-[20px] text-white">
                  {icon("box-resource", 12)}
                  <span className="truncate">module.invoice_exports.aws_s3_bucket_acl.this</span>
                </div>
              </div>
              <p data-detail className="rounded-[6px] px-[12px] pb-[10px] pt-[8px] text-[13px] font-light leading-[20px] text-white" style={{ background: "rgb(255 255 255 / 0.04)" }}>
                <span className="rounded-[4px] px-[4px] py-px font-mono text-[12px]" style={{ background: "rgb(255 255 255 / 0.06)" }}>
                  {run.acl}
                </span>{" "}
                {run.reason} Customer invoices must stay inside Korva.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VerdictMock() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const stop = fitCanvas(el, canvas.current!);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;

      const runs = gsap.utils.toArray<HTMLElement>("[data-run]", el);
      const q = (run: HTMLElement, sel: string) => gsap.utils.toArray<HTMLElement>(sel, run);
      // how far the open card reaches below the compact one (canvas pixels: the scale is outside the canvas)
      const grow = (run: HTMLElement) => q(run, "[data-finding]")[0].offsetHeight - COMPACT_H;

      // the empty stage, every run back to its rule card
      const reset = () => {
        runs.forEach((run) => {
          gsap.set(run, { autoAlpha: 0 });
          gsap.set(q(run, "[data-frame]"), { clipPath: `inset(0px 0px ${grow(run) + CAP}px 0px)` });
          gsap.set(q(run, "[data-cap]"), { y: -grow(run) });
          gsap.set(q(run, "[data-fill]"), { opacity: 1 });
          gsap.set(q(run, "[data-fill-bar]"), { scaleX: 0 });
          gsap.set(q(run, "[data-compact], [data-blocks], [data-evaluating]"), { opacity: 1 });
          gsap.set(q(run, "[data-blocker], [data-verdict], [data-same], [data-detail]"), { opacity: 0 });
        });
      };

      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.enter } });
      runs.forEach((run, i) => {
        const at = i === 0 ? 0.15 : "open+=1.2";
        tl.addLabel(`run${i}`, at)
          // the run and its rule card arrive; the policy evaluates
          .fromTo(run, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: DUR.short }, `run${i}`)
          .to(q(run, "[data-fill-bar]"), { scaleX: 1, duration: 1.45, ease: EASE.swap }, `run${i}+=0.25`)
          // the answer: the card opens into the finding
          .addLabel("open")
          .to(q(run, "[data-fill]"), { opacity: 0, duration: DUR.leave, ease: EASE.leave }, "open")
          .to(q(run, "[data-compact], [data-blocks], [data-evaluating]"), { opacity: 0, duration: DUR.micro, ease: EASE.leave }, "open")
          .to(q(run, "[data-blocker], [data-verdict]"), { opacity: 1, duration: DUR.leave }, "open+=0.2")
          .to(q(run, "[data-frame]"), { clipPath: `inset(0px 0px ${CAP}px 0px)`, duration: DUR.short }, "open")
          .to(q(run, "[data-cap]"), { y: 0, duration: DUR.short }, "open")
          .fromTo(q(run, "[data-detail]"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, stagger: STAGGER.base }, "open+=0.18");
      });
      tl.to(q(runs[1], "[data-same]"), { opacity: 1, duration: DUR.short }, "open+=0.35");

      reset();
      const unbind = bindStation(el, 2, {
        restart: () => { reset(); tl.invalidate().restart(); },
        pause: () => { tl.pause(0); reset(); },
      });
      return () => {
        stop();
        unbind();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div ref={canvas} className="absolute left-0 top-0 origin-top-left font-sans" style={{ width: MOCK_W, height: MOCK_H, scale: "var(--s, 1)" }}>
        {RUNS.map((run, i) => (
          <Run key={run.name} run={run} top={RUN_TOP[i]} last={i === RUNS.length - 1} />
        ))}
      </div>
    </div>
  );
}
