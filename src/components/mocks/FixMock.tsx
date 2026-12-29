"use client";

import { useRef } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";
import { MOCK_H, MOCK_W, bindStation, fitCanvas } from "./fit";
import { mockIcon } from "./icons";

/*
 * Station 04, "The fix comes with it.": run #2 of station 03 found `authenticated-read`; Nimzo writes the fix,
 * you accept it, and the same policy checks the commit. The fix card is built from the Figma frame (C2, node
 * 115:6266); the re-check is the compact policy card of station 03.
 *   1. the fix card is there: the removed line shows, the three added lines are empty
 *   2. Nimzo types the added lines, a caret moving along; then the reason appears
 *   3. a pointer clicks "Accept fix": the button confirms and the commit appears beside it
 *   4. "Run #3" checks the commit: the card fills with orange like a progress bar, then passes
 * The markup is the final frame (what reduced motion and no-JS show); the script hides it and plays it in.
 */

const C = {
  fg: "#f3f3f5",
  fg2: "#b6b6be",
  fg3: "#a1a1aa",
  title: "#e7e7ea",
  id: "#8c8c94",
  muted: "#9d9da7",
  hunk: "#91919b",
  dim: "#62626c",
  card: "#1b1b1b",
  cardBorder: "#3f3f46",
  border: "#36363d",
  brand: "#e67445",
  blocker: "#f87171",
  removed: "#ef4444",
  added: "#4ade80",
  removedLine: "#271315",
  addedLine: "#0d1b15",
};

// The design draws the stage at 0.868 of the app's size: the card is written at app size and scaled down.
const K = 0.868;
const LEFT = 63; // 55px on the canvas
const CARD_W = 658; // 571px on the canvas
const GAP = 18; // between the fix card and the re-check
const COMPACT_H = 98; // the policy card (header, Source, Evidence)
const TYPE = 0.03; // seconds per keystroke

type Row = { old?: number; new?: number; sign?: "-" | "+"; code: string };
const ROWS: Row[] = [
  { old: 11, new: 11, code: '  bucket             = "korva-invoice-exports"' },
  { old: 12, sign: "-", code: '  acl                = "authenticated-read"' },
  { new: 12, sign: "+", code: '  acl                = "private"' },
  { new: 13, sign: "+", code: "  block_public_acls  = true" },
  { new: 14, sign: "+", code: "  ignore_public_acls = true" },
  { old: 13, new: 15, code: "  versioning         = true" },
];

/** What a line shows after each keystroke: a run of spaces (the alignment) lands in one go, like a tab. */
const keystrokes = (code: string) => {
  const out = [""];
  const body = code.trimStart();
  const indent = code.slice(0, code.length - body.length);
  for (let i = 0; i < body.length; i++) {
    if (body[i] === " " && body[i + 1] === " ") continue;
    out.push(indent + body.slice(0, i + 1));
  }
  return out;
};

const icon = (name: string, size: number) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny static UI icons exported from the design
  <img src={mockIcon(name)} alt="" width={size} height={size} className="block shrink-0" />
);

const dot = <span className="size-[4px] shrink-0 rounded-full" style={{ background: "#d9d9d9" }} />;

function Severity() {
  return (
    <span className="flex items-end gap-[2px]">
      {[5, 8, 11].map((h) => (
        <span key={h} className="w-[3px] rounded-[1px]" style={{ height: h, background: C.brand }} />
      ))}
    </span>
  );
}

function Blocker() {
  return (
    <span className="flex items-center gap-[4px] text-[12px] font-medium leading-[16px]" style={{ color: C.blocker }}>
      {icon("ban", 12)}
      Blocker
    </span>
  );
}

function DiffRow({ row }: { row: Row }) {
  const bg = row.sign === "-" ? C.removedLine : row.sign === "+" ? C.addedLine : undefined;
  const num = (n?: number) => (
    <span className="w-[36px] shrink-0 pr-[12px] text-right text-[11px]" style={{ color: C.dim }}>
      {n}
    </span>
  );
  return (
    <div className="flex h-[20px] items-center px-[12px]" style={{ background: bg }}>
      {num(row.old)}
      {num(row.new)}
      <span className="w-[16px] shrink-0 text-[12px]" style={{ color: row.sign === "-" ? C.removed : C.added }}>
        {row.sign}
      </span>
      <span className="flex items-center whitespace-pre text-[12px]" style={{ color: row.sign ? C.fg : C.fg2 }}>
        <span data-typed={row.sign === "+" ? "" : undefined}>{row.code}</span>
        {row.sign === "+" && (
          <span data-caret className="ml-px inline-block h-[14px] w-[1.5px]" style={{ background: C.fg, opacity: 0 }} />
        )}
      </span>
    </div>
  );
}

/** The pointer that accepts the fix (a plain arrow cursor). */
function Pointer() {
  return (
    <span data-pointer className="absolute left-[46px] top-[14px] z-10 block origin-top-left" style={{ opacity: 0 }}>
      <svg width="16" height="20" viewBox="0 0 16 20" fill="none">
        <path d="M1 1v15.5l4.2-4.1 2.7 6.3 2.6-1.1-2.7-6.2H14L1 1Z" fill="#fff" stroke="#0e0e10" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function FixCard() {
  return (
    <div
      data-fix
      className="flex flex-col gap-[8px] rounded-[18px] border px-[12px] pb-[12px] pt-[10px]"
      style={{ width: CARD_W, background: "#0e0e10", borderColor: C.border }}
    >
      {/* header: the policy the fix answers */}
      <div className="flex h-[31px] items-center gap-[12px] whitespace-nowrap">
        <span className="flex items-center gap-[8px]">
          <span className="p-[6px]">{icon("chevron-down-fg", 12)}</span>
          <span className="flex items-center gap-[6px]">
            <Severity />
            <span className="text-[13px] font-medium leading-[13px]" style={{ color: C.title }}>
              S3 buckets are not public
            </span>
            {dot}
            <span className="flex items-center gap-[6px] font-mono text-[12px] leading-[12px]" style={{ color: C.muted }}>
              KV-S3-01
              {icon("arrow-up-right", 7)}
            </span>
            {dot}
            <Blocker />
          </span>
        </span>
        <span className="ml-auto flex items-center gap-[10px] text-[13px] leading-[20px]" style={{ color: C.muted }}>
          <span className="flex items-center gap-[2px]">{icon("file-code", 14)}1</span>
          <span className="flex items-center gap-[2px] text-[12px]">{icon("box", 14)}1</span>
        </span>
      </div>

      <div
        className="flex flex-col gap-[24px] rounded-[6px] p-[12px]"
        style={{ background: "#131313", border: "0.5px solid #323232" }}
      >
        <div className="flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[12px]">
            {/* the resource, and where the fix lands */}
            <div className="flex h-[20px] items-center gap-[6px] whitespace-nowrap font-mono text-[12px] leading-[20px]">
              {icon("box-resource", 12)}
              <span style={{ color: C.title }}>module.invoice_exports</span>
              <span className="ml-auto flex items-center gap-[10px]" style={{ color: C.muted }}>
                modules/billing/s3.tf:11
                <span className="flex items-center gap-[2px]">
                  {icon("text-quote", 14)}
                  11-15
                </span>
              </span>
            </div>

            {/* the file: hunk header, then the diff */}
            <div className="overflow-hidden rounded-[8px] border font-mono" style={{ background: "#0c0c0f", borderColor: C.border }}>
              <div className="flex items-center justify-between px-[12px] py-[8px] text-[12px] leading-[16px]" style={{ background: "#2e2e31" }}>
                <span className="flex items-center gap-[8px]" style={{ color: C.fg }}>
                  {icon("chevron-down-sm", 12)}
                  modules/billing/s3.tf
                </span>
                <span className="flex gap-[6px]">
                  <span style={{ color: C.added }}>+3</span>
                  <span style={{ color: C.removed }}>−1</span>
                </span>
              </div>
              <div className="px-[12px] py-[4px] text-[11px] leading-[16px]" style={{ background: "#18181b", color: C.hunk }}>
                {'@@ -11,3 +11,5 @@ module "invoice_exports" {'}
              </div>
              <div className="pb-[6px] pt-[4px]">
                {ROWS.map((row, i) => (
                  <DiffRow key={i} row={row} />
                ))}
              </div>
            </div>
          </div>

          {/* why: the reason box is there from the start, its text arrives once the fix is written */}
          <div className="overflow-hidden rounded-[6px]" style={{ background: "rgb(255 255 255 / 0.04)" }}>
            <div className="flex items-center gap-[6px] border-b px-[12px] pb-[6px] pt-[8px]" style={{ borderColor: "#52525b" }}>
              <span className="text-[13px] font-medium leading-[20px] text-white">Reason</span>
              {icon("chevron-down-fg", 14)}
            </div>
            <p data-reason className="px-[12px] pb-[12px] pt-[8px] text-[13px] font-light leading-[20px] text-white">
              Makes invoice-exports private and blocks public ACLs, so a later change can&rsquo;t open it again.
              <br />
              Nimzo re-checked this fix: KV-S3-01 passes.
            </p>
          </div>
        </div>

        {/* the decision */}
        <div className="flex flex-col gap-[12px]">
          <div className="h-px" style={{ background: C.border }} />
          <div className="flex items-center gap-[8px] whitespace-nowrap text-[12px] font-medium leading-[16px]" style={{ color: C.fg }}>
            <span className="relative">
              <span data-accept className="relative flex h-[28px] w-[98px] items-center justify-center overflow-hidden rounded-[6px]" style={{ background: "#4f3422" }}>
                <span data-accept-bg className="absolute inset-0" style={{ background: C.brand, opacity: 0 }} />
                <span data-accept-label className="absolute text-white" style={{ opacity: 0 }}>
                  Accept fix
                </span>
                <span data-accepted className="absolute flex items-center gap-[4px]" style={{ color: C.brand }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Fix accepted
                </span>
              </span>
              <Pointer />
            </span>
            <span className="flex h-[28px] items-center rounded-[6px] border px-[10px]" style={{ background: "rgb(255 255 255 / 0.05)", borderColor: "#666671" }}>
              Reject
            </span>
            <span className="flex h-[32px] items-center gap-[4px] px-[10px]">
              {icon("nimzo-ai", 24)}
              Ask for changes
            </span>
            <span className="flex h-[28px] items-center gap-[4px] rounded-[6px] px-[10px]" style={{ background: "rgb(99 99 99 / 0.5)" }}>
              {icon("calendar-check", 14)}
              Request a waiver
            </span>
            <span data-committed className="ml-auto flex items-center gap-[5px] font-normal" style={{ color: C.fg3 }}>
              Fix committed
              <span style={{ color: C.dim }}>·</span>
              <span className="font-mono" style={{ color: C.fg }}>a41c9e2</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Run #3: the policy card of station 03 evaluates the fix commit, and passes. */
function Recheck() {
  return (
    <div data-recheck className="flex flex-col gap-[8px]" style={{ width: CARD_W }}>
      <div className="relative flex h-[20px] items-center justify-between whitespace-nowrap font-mono text-[12px] leading-[20px]">
        <span className="flex items-center gap-[8px]">
          <span style={{ color: C.fg }}>Run #3</span>
          <span style={{ color: C.dim }}>·</span>
          <span style={{ color: C.fg3 }}>a41c9e2</span>
        </span>
        <span data-evaluating className="absolute right-0 flex items-center gap-[6px] font-sans" style={{ color: C.fg3, opacity: 0 }}>
          <span className="mock-spin">{icon("loader-circle", 12)}</span>
          Evaluating policy…
        </span>
        <span data-passed className="flex items-center gap-[6px]" style={{ color: C.added }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          Passed · KV-S3-01
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[12px] border" style={{ height: COMPACT_H, background: C.card, borderColor: C.cardBorder }}>
        {/* the evaluation's progress */}
        <span data-fill className="absolute inset-0" style={{ opacity: 0 }}>
          <span data-fill-bar className="absolute inset-0 origin-left" style={{ background: "rgb(230 116 69 / 0.12)" }} />
        </span>
        <div className="relative flex flex-col gap-[12px] px-[13px] pb-[13px] pt-[11px]">
          <div className="flex h-[20px] items-center justify-between whitespace-nowrap">
            <span className="flex items-center gap-[6px]">
              <Severity />
              <span className="text-[13px] font-medium leading-[13px]" style={{ color: C.title }}>
                S3 buckets are not public
                <span className="ml-[10px]" style={{ color: C.id }}>KV-S3-01</span>
              </span>
            </span>
            <span className="text-[13px]" style={{ color: "#fa5252" }}>
              Blocks merge
            </span>
          </div>
          <div className="flex flex-col gap-[2px] text-[12.5px] leading-[20px]">
            <p className="whitespace-pre" style={{ color: C.fg }}>
              {"Source:  "}
              <span style={{ color: C.fg2 }}>Security handbook · Data handling</span>
            </p>
            <p style={{ color: C.fg3 }}>
              <span className="font-medium" style={{ color: C.fg }}>Evidence: </span>
              Drafted from 9 review comments on korva/infra
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FixMock() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const stop = fitCanvas(el, canvas.current!);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;

      const $ = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, el);
      const [column] = $("[data-column]");
      const [recheck] = $("[data-recheck]");
      const typed = $("[data-typed]");
      const carets = $("[data-caret]");
      const added = ROWS.filter((r) => r.sign === "+");
      const lines = typed.map((t, i) => ({ el: t, steps: keystrokes(added[i].code), at: { n: 0 } }));
      // until the re-check arrives, the fix card sits alone in the middle of the stage
      const lift = () => (recheck.offsetHeight + GAP) / 2;

      // the fix card as it arrives: added lines empty, no reason, nothing accepted, no re-check
      const reset = () => {
        lines.forEach((l) => {
          l.at.n = 0;
          l.el.textContent = "";
        });
        gsap.set(column, { y: lift() });
        gsap.set(recheck, { autoAlpha: 0 });
        gsap.set($("[data-caret], [data-reason], [data-pointer], [data-accepted], [data-committed], [data-passed]"), { opacity: 0 });
        gsap.set($("[data-accept-bg], [data-accept-label], [data-fill], [data-evaluating]"), { opacity: 1 });
        gsap.set($("[data-fill-bar]"), { scaleX: 0 });
      };

      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.enter } });

      // 1-2. Nimzo writes the fix, one added line after another, the caret moving along
      let t = 0.4;
      lines.forEach((l, i) => {
        const d = (l.steps.length - 1) * TYPE;
        tl.set(carets[i], { opacity: 1 }, t)
          .to(l.at, { n: l.steps.length - 1, duration: d, ease: "none", onUpdate: () => void (l.el.textContent = l.steps[Math.floor(l.at.n)]) }, t)
          .set(carets[i], { opacity: 0 }, t + d + 0.18);
        t += d + 0.2;
      });
      tl.fromTo("[data-reason]", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: DUR.short }, t + 0.05)

        // 3. the pointer accepts it
        .addLabel("point", t + 0.5)
        .fromTo("[data-pointer]", { opacity: 0, x: 170, y: 64 }, { opacity: 1, duration: DUR.micro }, "point")
        .to("[data-pointer]", { x: 0, y: 0, duration: 0.8, ease: EASE.swap }, "point")
        .addLabel("click", "point+=0.85")
        .to("[data-accept], [data-pointer]", { scale: 0.96, duration: 0.09, ease: EASE.leave }, "click")
        .to("[data-accept], [data-pointer]", { scale: 1, duration: DUR.micro }, "click+=0.09")
        .to("[data-accept-bg], [data-accept-label]", { opacity: 0, duration: DUR.micro, ease: EASE.swap }, "click+=0.12")
        .to("[data-accepted]", { opacity: 1, duration: DUR.micro, ease: EASE.swap }, "click+=0.2")
        .fromTo("[data-committed]", { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: DUR.short }, "click+=0.35")
        .to("[data-pointer]", { opacity: 0, duration: DUR.leave, ease: EASE.leave }, "click+=0.5")

        // 4. run #3 checks the commit: the card makes room, the policy evaluates, it passes
        .addLabel("recheck", "click+=0.9")
        .to(column, { y: 0, duration: DUR.base }, "recheck")
        .fromTo(recheck, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: DUR.base }, "recheck+=0.1")
        .to("[data-fill-bar]", { scaleX: 1, duration: 1.4, ease: EASE.swap }, "recheck+=0.4")
        .addLabel("pass")
        .to("[data-fill]", { opacity: 0, duration: DUR.leave, ease: EASE.leave }, "pass")
        .to("[data-evaluating]", { opacity: 0, duration: DUR.micro, ease: EASE.leave }, "pass")
        .fromTo("[data-passed]", { opacity: 0, x: 4 }, { opacity: 1, x: 0, duration: DUR.leave }, "pass+=0.15");

      reset();
      const unbind = bindStation(el, 3, {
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
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: MOCK_W / K, height: MOCK_H / K, scale: K }}>
          <div data-column className="absolute inset-y-0 flex flex-col justify-center" style={{ left: LEFT, gap: GAP }}>
            <FixCard />
            <Recheck />
          </div>
        </div>
      </div>
    </div>
  );
}
