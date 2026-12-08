"use client";

import { useRef, useState } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";
import { Frame, Guides } from "@/components/ui/primitives";

// From the "Nimzo's Homepage FAQ" page in Notion (Marketing). Each answer opens with a complete answer on its own.
const ITEMS: { q: string; a: string[] }[] = [
  {
    q: "What is Nimzo?",
    a: [
      "Nimzo is infrastructure governance for platform teams that let developers and AI agents build infrastructure without reviewing every change. Write your rules in plain English, import the Rego you already have, or let Nimzo find the rules your repos already follow. Every Terraform or OpenTofu change is checked against them, whoever or whatever wrote it. Compliant changes ship on their own, fixable ones come back fixed with the rule and reason attached, and exceptions go to a manager as a waiver. It runs through your own Git, CI/CD and cloud. Nothing to migrate.",
      "Not for teams that aren't on infrastructure as code yet, or for security teams looking for a scanner.",
    ],
  },
  {
    q: "Does Nimzo use an LLM to decide what ships?",
    a: [
      "No. Nimzo decides with a deterministic policy engine, not a model. A model helps at two steps only: drafting a rule from your plain English or your repos, and drafting the fix when a change fails. You approve every rule with its pass and fail examples, and every fix is checked against the same rules before you see it. Same change, same rules, same verdict, every time, and each one traces back to the rule that produced it.",
    ],
  },
  {
    q: "Can Nimzo govern code written by AI agents?",
    a: [
      "Yes. Nimzo checks every change the same way whoever or whatever wrote it: Copilot, Claude Code, Cursor, an in-house agent or an engineer. The change goes through the same rules and gets the same verdict and the same fix. You do not have to trust the agent. You trust the verdict, and you can trace it to the rule.",
    ],
  },
  {
    q: "We already run Checkov, OPA or Azure Policy. What does Nimzo add?",
    a: [
      "Keep them. Nimzo imports Rego, so existing policies become Nimzo rules without a rewrite. What those tools lack is the part after the check: a scanner reports, and Azure Policy says no at apply time, after the work is done. Nimzo decides whether a change ships before it merges, fixes what failed with the rule and reason attached, and sends exceptions to a manager as a waiver. It also drafts the rules you never codified from your own repos. If your setup already clears most changes without a person reading them, you may not need Nimzo.",
    ],
  },
  {
    q: "Does Nimzo replace Terraform, OpenTofu, our CI/CD or Spacelift?",
    a: [
      "No. Nimzo replaces the person reading every change, not your tools. Terraform or OpenTofu, Git, CI/CD and your state backend stay as they are, and so do Spacelift, Scalr or HCP Terraform if you run them. Nimzo runs as a check on the pull request, finds your stacks as they are, and clears what passes to merge through your own pipeline. No wrappers, no new folder structure, no Nimzo syntax in your Terraform.",
    ],
  },
  {
    q: "What does Nimzo need access to?",
    a: [
      "Read access to your Git repositories, so it can see every change and run the checks, and write access only to commit the fix to the pull request. Cloud access is optional and read-only, used to compare your code with what is running. Nimzo never needs write access to your cloud to give a verdict. If you let it run delivery, it needs the permissions your CI/CD has today, no more.",
    ],
  },
  {
    q: "What happens when a blocked change has to ship?",
    a: [
      "Whoever hit the block requests a waiver, and a manager reviews the waiver, not the change. Every waiver is recorded with who approved it and why, so exceptions do not become permanent. If the rule itself is wrong, change the rule and it applies the same way everywhere. Governance that blocks everything gets switched off; waivers keep it on.",
    ],
  },
];

function Item({ q, a, open, onToggle, id }: { q: string; a: string[]; open: boolean; onToggle: () => void; id: string }) {
  const panel = useRef<HTMLDivElement>(null);

  // Height follows content; opening is longer and softer than closing.
  useGSAP(
    () => {
      const el = panel.current!;
      if (open) {
        gsap.fromTo(el, { height: el.offsetHeight }, { height: "auto", duration: DUR.short, ease: EASE.swap });
        gsap.fromTo(el.firstElementChild, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: DUR.short, ease: EASE.enter, delay: 0.08 });
      } else {
        gsap.to(el, { height: 0, duration: DUR.leave, ease: EASE.swap });
        gsap.to(el.firstElementChild, { autoAlpha: 0, duration: DUR.micro, ease: EASE.leave });
      }
    },
    { dependencies: [open], scope: panel },
  );

  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-[26px] text-left"
        >
          <span className="text-[18px] font-medium tracking-[-0.015em] sm:text-[20px]">{q}</span>
          <span
            className={`relative grid size-[30px] shrink-0 place-items-center rounded-full border transition-colors duration-500 ease-[var(--ease-out-soft)] ${open ? "border-inverse bg-inverse text-on-inverse" : "border-line-strong text-fg group-hover:border-fg"}`}
          >
            <span className="absolute h-0.5 w-2.5 rounded-full bg-current" />
            <span
              className={`absolute h-2.5 w-0.5 rounded-full bg-current transition-transform duration-500 ease-[var(--ease-out-soft)] ${open ? "scale-y-0 rotate-90" : ""}`}
            />
          </span>
        </button>
      </h3>
      <div id={id} ref={panel} role="region" className="h-0 overflow-hidden">
        <div className="flex max-w-[620px] flex-col gap-3 pb-[26px] text-[16px] leading-[1.55] text-muted">
          {a.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" data-theme="paper" className="relative bg-white py-24 xl:py-[150px]">
      <Guides />
      <Frame>
        <div className="grid gap-12 lg:grid-cols-[420px_1fr] lg:gap-24">
          <div className="flex flex-col gap-7">
            <div data-reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-inverse py-[5px] pl-2.5 pr-3 text-white">
                <span className="size-1.5 rounded-full bg-accent" />
                <span className="mono-label">FAQ</span>
              </span>
            </div>
            <h2 data-split className="display text-[40px] leading-[1.02] sm:text-[52px] xl:text-[60px]">
              Questions, <em>answered.</em>
            </h2>
          </div>
          <div data-reveal className="border-t border-line-strong">
            {ITEMS.map((it, i) => (
              <Item key={it.q} id={`faq-${i}`} q={it.q} a={it.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
            ))}
          </div>
        </div>
      </Frame>
    </section>
  );
}
