import { FaqList, type FaqEntry } from "@/components/ui/FaqList";
import { Frame, Guides } from "@/components/ui/primitives";

// From the "Nimzo's Homepage FAQ" page in Notion (Marketing). Each answer opens with a complete answer on its own.
export const ITEMS: FaqEntry[] = [
  {
    q: "What is Nimzo?",
    a: [
      "Nimzo is a cloud infrastructure factory with governance for platform teams that let developers and AI agents build infrastructure without reviewing every change. Write your rules in plain English, import the Rego you already have, or let Nimzo find the rules your repos already follow. Every infrastructure change is checked against them, whoever or whatever wrote it. Compliant changes ship on their own, fixable ones come back fixed with the rule and reason attached, and exceptions go to a manager as a waiver. It runs through your own Git, CI/CD and cloud. Nothing to migrate.",
      "Not for teams that don't want to use infrastructure as code yet, or for security teams looking for a scanner.",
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
      "What those tools lack is the part after the check: a scanner reports, and Azure Policy says no at apply time, after the work is done. Nimzo decides whether a change ships before it merges, fixes what failed with the rule and reason attached, and sends exceptions to a manager as a waiver. It also drafts the rules you never codified from your own repos. If your setup already clears most changes without a person reading them, you may not need Nimzo.",
      "Nimzo can import Rego, and cloud provider policies, so they become Nimzo rules without a rewrite.",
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

export function Faq() {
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
            <FaqList items={ITEMS} />
          </div>
        </div>
      </Frame>
    </section>
  );
}
