"use client";

import { useRef } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";
import { MOCK_W as W, bindStation, fitCanvas } from "./fit";
import { mockIcon } from "./icons";

/*
 * Station 01, "It starts with a request": the app's thread activity for PR #1287, built from the Figma frame
 * (C2, node 115:5981) instead of a flat screenshot, so it can play out:
 *   1. a toast arrives: "Claude Code opened pull request #1287 on korva/infra"
 *   2. the toast glides into place as the first line of the thread, shedding its toast chrome, while the pane opens
 *   3. the check report builds: tiles stagger in, the policy count climbs, coverage fills, the spinners turn
 *   4. the evaluating list opens with shimmering rows, then the comment box
 * Drawn on a 676 x 626 canvas (the card's stage in the design) and scaled to the stage's width.
 */

const C = {
  fg: "#f3f3f5",
  fg2: "#b6b6be",
  fg3: "#a1a1aa",
  dim: "#62626c",
  placeholder: "#797983",
  border: "#36363d",
  borderSubtle: "#2d2d30",
  card: "#242427",
  panel: "#18181b",
  track: "#26262a",
  brand: "#e67445",
  success: "#4ade80",
};

const icon = (name: string, size = 14.6) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny static UI icons exported from the design
  <img src={mockIcon(name)} alt="" width={size} height={size} className="block shrink-0" />
);

function EventLine({ withTime, refEl }: { withTime: boolean; refEl?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={refEl} data-event className="flex items-center gap-[6.3px] whitespace-nowrap text-[13.6px] leading-[13.6px]">
      {icon("git-pull-request")}
      <span className="font-medium" style={{ color: C.fg }}>Claude Code</span>
      <span style={{ color: C.fg3 }}>opened pull request</span>
      <span className="font-medium" style={{ color: C.fg }}>#1287</span>
      <span style={{ color: C.fg3 }}>on korva/infra</span>
      {withTime && (
        <span data-toast-time className="pl-1 text-[12.5px]" style={{ color: C.dim }}>
          · just now
        </span>
      )}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div data-tile className="flex min-w-0 flex-1 flex-col gap-[4.2px] rounded-[6.3px] px-[12.5px] py-[9.4px]" style={{ background: C.card }}>
      <p className="whitespace-nowrap text-[11.5px] leading-[16.7px]" style={{ color: C.fg3 }}>
        {label}
      </p>
      <div className="flex items-center gap-[8.3px] overflow-hidden whitespace-nowrap text-[13.6px] leading-[20.9px]" style={{ color: C.fg }}>
        {children}
      </div>
    </div>
  );
}

const SKELETON = [
  [58, 54, 271, 67],
  [58, 42, 219, 67],
  [58, 63, 313, 67],
];

export function IntentionMock() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const stopFit = fitCanvas(el, canvas.current!);

      const q = gsap.utils.selector(el);
      const toast = q("[data-toast]")[0] as HTMLElement;
      const toastLine = q("[data-toast] [data-event]")[0] as HTMLElement;
      const header = q("[data-pane] [data-event]")[0] as HTMLElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduce) {
        gsap.set(toast, { autoAlpha: 0 });
        return stopFit;
      }

      // start from the empty state, so nothing jumps when the sequence begins
      gsap.set(q("[data-pane]"), { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0% round 12.5px)" });
      gsap.set(q("[data-report], [data-tile], [data-eval], [data-row], [data-composer]"), { autoAlpha: 0 });
      gsap.set(toast, { autoAlpha: 0 });

      // where the toast's line has to travel to become the thread's first line (canvas pixels, unscaled)
      const scale = () => el.clientWidth / W;
      const delta = () => {
        const a = toastLine.getBoundingClientRect();
        const b = header.getBoundingClientRect();
        return { x: (b.left - a.left) / scale(), y: (b.top - a.top) / scale() };
      };
      const policies = { n: 0 };
      const coverage = { n: 0 };
      const count = q("[data-count]")[0] as HTMLElement;
      const cov = q("[data-cov]")[0] as HTMLElement;

      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.enter } });
      tl.set(q("[data-pane]"), { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0% round 12.5px)" })
        .set(header, { autoAlpha: 0 })
        .set(q("[data-report], [data-tile], [data-eval], [data-row], [data-composer]"), { autoAlpha: 0 })
        .set(toast, { autoAlpha: 0, x: 0, y: 0 })
        .set(q("[data-toast-chrome], [data-toast-time]"), { autoAlpha: 1 })
        .set(q("[data-cov-bar]"), { scaleX: 0 })
        .add(() => { policies.n = 0; coverage.n = 0; count.textContent = "0"; cov.textContent = "0"; })

        // 1. the toast arrives
        .fromTo(toast, { autoAlpha: 0, y: 18, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.short, ease: EASE.expo }, 0.15)

        // 2. it settles into the thread: travels to the first line, drops its chrome, the pane opens behind it
        .addLabel("morph", "+=0.75")
        .to(toast, { x: () => delta().x, y: () => delta().y, duration: 0.8, ease: EASE.swap }, "morph")
        .to(q("[data-toast-chrome], [data-toast-time]"), { autoAlpha: 0, duration: 0.45, ease: EASE.leave }, "morph")
        .to(q("[data-pane]"), { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0% round 12.5px)", duration: 1, ease: EASE.enter }, "morph+=0.2")
        .set(header, { autoAlpha: 1 }, "morph+=0.8")
        .set(toast, { autoAlpha: 0 }, "morph+=0.8")

        // 3. the check report builds
        .fromTo(q("[data-report]"), { autoAlpha: 0, y: 14, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.short }, "morph+=0.75")
        .fromTo(q("[data-tile]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: DUR.short, stagger: 0.07 }, "<+0.15")
        .to(policies, { n: 9, duration: 1.6, ease: "power1.out", onUpdate: () => { count.textContent = String(Math.round(policies.n)); } }, "<+0.1")
        .to(coverage, { n: 4, duration: 1.4, ease: "power1.out", onUpdate: () => { cov.textContent = String(Math.round(coverage.n)); } }, "<")
        .to(q("[data-cov-bar]"), { scaleX: 1, duration: 1.4, ease: "power2.out" }, "<")

        // 4. the evaluating list opens, rows shimmer in, then the comment box
        .fromTo(q("[data-eval]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: DUR.short }, "<+0.35")
        .fromTo(q("[data-row]"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08 }, "<+0.15")
        .fromTo(q("[data-composer]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: DUR.base }, "<+0.3");

      const unbind = bindStation(root.current!, 0, tl);

      return () => {
        stopFit();
        unbind();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div ref={canvas} className="absolute left-0 top-0 origin-top-left font-sans" style={{ width: W, height: 626, scale: "var(--s, 1)" }}>
        {/* the thread's activity pane (bleeds past the stage on the right, like the design) */}
        <div data-pane className="absolute left-0 top-[77px] w-[1067px] overflow-hidden rounded-[12.5px] border bg-black" style={{ borderColor: "#2d2d2d" }}>
          <div className="flex flex-col gap-[20.9px] px-[27.2px] pb-[29.3px] pt-[23px]">
            <div className="flex w-[1010px] flex-col gap-[16.7px]">
              <div className="flex items-center justify-between pl-[4.2px]">
                <EventLine withTime={false} refEl={undefined} />
                <span className="text-[12.5px]" style={{ color: C.dim }}>just now</span>
              </div>

              {/* check report */}
              <div className="pl-[23px]">
                <div data-report className="w-[985px] rounded-[10.4px] border p-[16.7px]" style={{ borderColor: C.border }}>
                  <div className="flex flex-col gap-[16.7px]">
                    <div className="flex flex-col gap-[12.5px]">
                      <div className="flex items-center gap-[8.3px]">
                        {icon("chevron-down")}
                        <span className="flex items-center gap-[4.2px]">
                          <span className="mock-spin">{icon("loader-circle")}</span>
                          <span className="text-[13.6px] font-medium leading-[13.6px]" style={{ color: C.fg }}>
                            Scanning this PR
                          </span>
                        </span>
                      </div>
                      <div className="flex gap-[8.3px] pl-[25px]">
                        <Stat label="Bundles">Korva baseline, SOC 2 · AWS</Stat>
                        <Stat label="Policies">
                          <span>
                            <span data-count>9</span> of 16 evaluated
                          </span>
                        </Stat>
                        <Stat label="Resources coverage">
                          <span>
                            <span data-cov>4</span> of 7
                          </span>
                          <span className="relative h-[4.2px] w-[75px] overflow-hidden rounded-full" style={{ background: C.border }}>
                            <span data-cov-bar className="absolute inset-y-0 left-0 w-[57%] origin-left rounded-full" style={{ background: C.success }} />
                          </span>
                          <span className="text-[12.5px]" style={{ color: C.fg2 }}>
                            audited
                          </span>
                        </Stat>
                        <Stat label="Run">
                          <span>#1 · 0:41</span>
                          <span className="flex items-center gap-[4.2px]">
                            {icon("shield-alert")}
                            <span className="font-mono text-[11.5px]" style={{ color: C.fg2 }}>
                              7c2e1f4
                            </span>
                          </span>
                        </Stat>
                      </div>
                    </div>

                    <div className="h-px w-full" style={{ background: C.card }} />

                    <div data-eval className="flex flex-col gap-[8.3px]">
                      <div className="flex items-center gap-[8.3px] whitespace-nowrap">
                        {icon("chevron-down")}
                        <span className="flex items-center gap-[4.2px]">
                          <span className="mock-spin">{icon("loader-circle")}</span>
                          <span className="text-[13.6px] font-medium leading-[20.9px]" style={{ color: C.fg }}>
                            Evaluating 16 policies
                          </span>
                        </span>
                        <span className="text-[12.5px] leading-[16.7px]" style={{ color: C.fg3 }}>
                          Results show up as each policy finishes
                        </span>
                      </div>
                      <div className="flex flex-col gap-[8.3px] pl-[25px]">
                        <div className="flex gap-[12.5px] pb-[2px] text-[11.5px] leading-[16.7px]" style={{ color: C.fg3 }}>
                          <span className="w-[137.7px]">Result</span>
                          <span className="w-[87.6px]">Severity</span>
                          <span className="flex-1">Rule</span>
                          <span className="w-[100px]">Rule ID</span>
                        </div>
                        {SKELETON.map(([a, b, c, d], i) => (
                          <div key={i} data-row className="flex items-center gap-[12.5px] py-[4.2px]">
                            <span className="w-[137.7px]">
                              <span className="mock-skeleton block h-[16.7px] rounded-[4.2px]" style={{ width: a }} />
                            </span>
                            <span className="w-[87.6px]">
                              <span className="mock-skeleton block h-[10.4px] rounded-[4.2px]" style={{ width: b }} />
                            </span>
                            <span className="flex-1">
                              <span className="mock-skeleton block h-[10.4px] rounded-[4.2px]" style={{ width: c }} />
                            </span>
                            <span className="w-[100px]">
                              <span className="mock-skeleton block h-[10.4px] rounded-[4.2px]" style={{ width: d }} />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* comment box */}
            <div data-composer className="mt-[8px] flex flex-col gap-[14.6px] rounded-[12.5px] border pb-[10.5px] pl-[14.6px] pr-[12.5px] pt-[12.5px]" style={{ background: C.card, borderColor: C.borderSubtle }}>
              <p className="h-[35.6px] text-[13.6px] leading-[20.9px]" style={{ color: C.placeholder }}>
                Comment, or ask @Nimzo about this pull request…
              </p>
              <div className="flex items-center justify-between">
                <div className="flex gap-[2px] rounded-[7.3px] p-[2px]" style={{ background: C.panel }}>
                  <span className="rounded-[5.2px] px-[10.5px] py-[3.1px] text-[12.5px] font-medium leading-[18.8px]" style={{ background: C.track, color: C.fg }}>
                    Comment
                  </span>
                  <span className="rounded-[5.2px] px-[10.5px] py-[3.1px] text-[12.5px] font-medium leading-[18.8px]" style={{ color: C.placeholder }}>
                    Note
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* the toast, before it becomes the thread's first line */}
        {/* centred by a flex row, not translate(-50%): GSAP owns this element's transform */}
        <div className="pointer-events-none absolute inset-x-0 top-[250px] flex justify-center">
        <div data-toast className="invisible">
          <div className="relative">
            <span
              data-toast-chrome
              className="absolute -inset-x-[14px] -inset-y-[12px] rounded-[12px] border"
              style={{ background: C.panel, borderColor: C.border, boxShadow: "0 18px 40px -12px rgb(0 0 0 / 0.7), 0 2px 6px rgb(0 0 0 / 0.4)" }}
            />
            <div className="relative">
              <EventLine withTime />
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
