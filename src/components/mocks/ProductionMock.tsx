"use client";

import { useRef } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";
import { MOCK_H, MOCK_W, bindStation, fitCanvas } from "./fit";
import { mockIcon } from "./icons";

/*
 * Station 05, "Cleared, merged, shipped.": the thread once everything passes. Built from the Figma frame (C2, node
 * 115:6394), the thread banner in its Resolved state with the findings card below it.
 *   1. the thread slides up from the bottom of the stage
 *   2. the Resolved notice is stamped in place: it lands from slightly larger, with a short green flash
 *   3. the findings come in one after the other, each with its pass check
 * The markup is the final frame (what reduced motion and no-JS show); the script hides it and plays it in.
 */

const C = {
  fg: "#f3f3f5",
  fg2: "#b6b6be",
  fg3: "#a1a1aa",
  placeholder: "#797983",
  success: "#5bb98b",
  border: "#484848",
  divider: "#2d2d30",
  sep: "#36363d",
  muted: "#2f2f32",
  ghost: "#242427",
  track: "#3a3a40",
};

const COMMIT = "a41c9e2";

type Finding = { title: string; id: string; resource: string; bars: [string, string, string] };

const FINDINGS: Finding[] = [
  { title: "S3 buckets are not public", id: "KV-S3-01", resource: "module.invoice_exports.aws_s3_bucket_public_access_block.this", bars: ["#ef4444", "#ef4444", "#ef4444"] },
  { title: "Storage is encrypted with KMS", id: "KV-KMS-03", resource: "module.invoice_exports.aws_s3_bucket_server_side_encryption_…", bars: ["#e67445", "#e67445", "#e67445"] },
  { title: "Every resource has team and cost-center tags", id: "KV-TAG-01", resource: "module.invoice_exports.aws_s3_bucket.this", bars: ["#e9a23b", C.track, C.track] },
];

const icon = (name: string, size: number, attr?: string) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny static UI icons exported from the design
  <img src={mockIcon(name)} alt="" width={size} height={size} className="block shrink-0" {...(attr ? { [attr]: "" } : {})} />
);

function FindingRow({ f }: { f: Finding }) {
  return (
    <div data-finding className="flex w-full items-center gap-[9px] overflow-hidden rounded-[7.2px] py-[6.3px] pl-[16.2px] pr-[15.3px]">
      <div className="flex min-w-0 flex-1 items-start gap-[10.8px]">
        <span className="flex items-center py-[3.6px]">{icon("circle-check-pass", 14.44, "data-check")}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-[0.9px] overflow-hidden">
          <div className="flex h-[18px] items-center gap-[5.4px] whitespace-nowrap">
            <span className="flex items-end gap-[1.8px]">
              {f.bars.map((bg, i) => (
                <span key={i} className="w-[2.7px] rounded-[0.9px]" style={{ height: [4.51, 7.22, 9.93][i], background: bg }} />
              ))}
            </span>
            <span className="text-[11.735px] leading-[18px]" style={{ color: C.fg }}>
              {f.title}
            </span>
          </div>
          <div className="flex items-center gap-[7.2px] whitespace-nowrap font-mono text-[9.93px]" style={{ color: C.fg3 }}>
            <span className="leading-[9.93px]">{f.id}</span>
            <span className="h-[10.8px] w-px" style={{ background: C.sep }} />
            <span className="flex items-center gap-[3.6px] leading-[14.4px]">
              {icon("box-resource-sm", 10.83)}
              {f.resource}
            </span>
          </div>
        </div>
      </div>
      <div data-fixed className="flex shrink-0 items-center gap-[2.7px] whitespace-nowrap text-[10.83px] leading-[16.25px]">
        <span style={{ color: C.fg2 }}>Fixed in</span>
        <span className="flex w-[61.4px] items-center justify-end gap-[3.6px]" style={{ color: C.fg }}>
          {icon("git-commit", 12.64)}
          {COMMIT}
        </span>
      </div>
    </div>
  );
}

export function ProductionMock() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stop = fitCanvas(root.current!, canvas.current!);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;

      const q = gsap.utils.selector(root.current!);
      const [thread] = q("[data-thread]");
      const [notice] = q("[data-notice]");
      const [flash] = q("[data-flash]");
      const [stamp] = q("[data-stamp]");
      const [divider] = q("[data-divider]");
      const [head] = q("[data-findings-head]");
      const rows = q("[data-finding]");

      // the start state: set once, so the tweens below record it as where they come from (and reset back to it)
      gsap.set(thread, { y: 260, autoAlpha: 0 });
      gsap.set(notice, { scale: 1.35, rotate: -2.5, autoAlpha: 0 });
      gsap.set(stamp, { scale: 0, rotate: -30 });
      gsap.set(divider, { scaleX: 0 });
      gsap.set(head, { autoAlpha: 0, y: 8 });
      gsap.set(rows, { autoAlpha: 0, y: 18 });
      gsap.set(q("[data-check]"), { scale: 0 });
      gsap.set(q("[data-fixed]"), { autoAlpha: 0, x: 10 });

      const tl = gsap.timeline({ paused: true });
      // 1. the thread arrives from below
      tl.to(thread, { y: 0, autoAlpha: 1, duration: DUR.long, ease: EASE.expo }, 0.1)
        // 2. the Resolved notice is stamped: a quick drop onto the card, a small give, a green flash on impact
        .to(notice, { autoAlpha: 1, duration: 0.12, ease: "none" }, 0.75)
        .to(notice, { scale: 1, rotate: 0, duration: 0.32, ease: "power4.in" }, 0.75)
        .to(notice, { scale: 1.012, duration: 0.09, ease: "power1.out", yoyo: true, repeat: 1 }, 1.07)
        .to(flash, { opacity: 1, duration: 0.06, ease: "none" }, 1.07)
        .to(flash, { opacity: 0, duration: 0.7, ease: EASE.enter }, 1.13)
        .to(stamp, { scale: 1, rotate: 0, duration: DUR.short, ease: EASE.pop }, 1.12)
        // 3. the findings, one after another
        .to(divider, { scaleX: 1, duration: DUR.base, ease: EASE.expo }, 1.35)
        .to(head, { autoAlpha: 1, y: 0, duration: DUR.short, ease: EASE.enter }, 1.45);
      rows.forEach((row, i) => {
        const t = 1.75 + i * 0.32;
        tl.to(row, { autoAlpha: 1, y: 0, duration: DUR.base, ease: EASE.expo }, t)
          .to(row.querySelector("[data-check]"), { scale: 1, duration: DUR.short, ease: EASE.pop }, t + 0.18)
          .to(row.querySelector("[data-fixed]"), { autoAlpha: 1, x: 0, duration: DUR.short, ease: EASE.enter }, t + 0.24);
      });

      const unbind = bindStation(root.current!, 4, tl);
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
        <div
          data-thread
          className="absolute left-0 top-[106px] flex h-[577px] w-[654px] flex-col items-start gap-[14.44px] overflow-hidden rounded-[10.83px] border-[0.85px] bg-black p-[14.44px]"
          style={{ borderColor: C.border }}
        >
          {/* the state notice: Resolved, with its actions */}
          <div
            data-notice
            className="relative flex w-full flex-col gap-[21.67px] rounded-[7.22px] border-[0.9px] border-dashed p-[10.83px]"
            style={{ borderColor: C.success }}
          >
            <span data-flash aria-hidden className="pointer-events-none absolute -inset-px rounded-[7.22px]" style={{ opacity: 0, background: "rgb(91 185 139 / 0.14)", boxShadow: "0 0 24px 2px rgb(91 185 139 / 0.35)" }} />
            <div className="flex flex-col gap-[10.83px]">
              <div className="flex items-center gap-[7.22px] whitespace-nowrap">
                <span className="flex items-center gap-[5.42px]">
                  <span data-stamp className="block">{icon("stamp", 14.44)}</span>
                  <span className="text-[13.54px] font-medium leading-[13.54px]" style={{ color: C.success }}>
                    Resolved
                  </span>
                </span>
                <span className="text-[11.735px] leading-[18px]" style={{ color: C.placeholder }}>
                  ·
                </span>
                <span className="text-[11.735px] leading-[11.735px]" style={{ color: C.fg3 }}>
                  just now
                </span>
              </div>
              <p className="text-[11.735px] font-light leading-[18px] text-white">
                All 16 policies pass. #1287 is merged into main and applied to billing/prod by your pipeline.
              </p>
            </div>
            <div className="flex w-full items-center justify-between">
              <span className="rounded-[5.42px] px-[9px] py-[3.6px] text-[10.83px] font-medium leading-[14.44px] opacity-80" style={{ background: C.muted, color: C.fg }}>
                Reopen
              </span>
              <span className="flex items-center gap-[3.6px] rounded-[5.42px] px-[9px] py-[3.6px] text-[10.83px] font-medium leading-[14.44px]" style={{ background: C.ghost, color: C.fg }}>
                View the report
                {icon("arrow-right-sm", 12.64)}
              </span>
            </div>
          </div>

          <span data-divider className="block h-px w-full origin-left" style={{ background: C.divider }} />

          {/* the findings card: every finding fixed by the one commit */}
          <div className="flex w-full flex-col gap-[10.83px] overflow-hidden">
            <div data-findings-head className="flex items-center gap-[7.22px] whitespace-nowrap">
              {icon("chevron-down-findings", 12.64)}
              <span className="text-[11.735px] font-medium leading-[11.735px]" style={{ color: C.fg }}>
                Findings
              </span>
              <span className="text-[10.83px] leading-[10.83px]" style={{ color: C.fg2 }}>
                3 of 3 resolved
              </span>
            </div>
            <div className="flex w-full flex-col gap-[1.8px]">
              {FINDINGS.map((f) => (
                <FindingRow key={f.id} f={f} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
