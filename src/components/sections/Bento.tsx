import type { ReactNode } from "react";
import { siClaude, siCursor, siGithubcopilot } from "simple-icons";
import { AuditFigure, BentoSlide, MachineFigure, ModesFigure, StackFigure } from "@/components/illos/BentoIllo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Eyebrow, Frame, Guides } from "@/components/ui/primitives";

function Card({ id, title, body, children, className = "" }: { id?: string; title: string; body?: string; children: ReactNode; className?: string }) {
  return (
    <article id={id} data-reveal className={`relative flex flex-col gap-7 overflow-hidden rounded-2xl bg-[#f7f6f4] p-[26px] ${className}`}>
      <div className="flex flex-col gap-2.5">
        <h3 className="text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">{title}</h3>
        {body && <p className="text-[15px] leading-[1.5] text-muted">{body}</p>}
      </div>
      {children}
    </article>
  );
}

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-sunken pl-[11px] pr-[13px] text-[12px] text-muted">
      {icon}
      {children}
    </span>
  );
}

const ico = (name: IconName) => <Icon name={name} size={13} />;
const brand = (path: string) => (
  <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden fill="currentColor">
    <path d={path} />
  </svg>
);

export function Bento() {
  return (
    <section id="rules" data-theme="paper" className="relative bg-white pb-24 pt-28 xl:pb-[130px] xl:pt-[150px]">
      <Guides />
      <Frame>
        <header className="flex max-w-[700px] flex-col gap-6">
          <div data-reveal>
            <Eyebrow>What it runs on</Eyebrow>
          </div>
          <h2 data-split className="display text-[40px] leading-[1.02] sm:text-[52px] xl:text-[60px]">
            The <em>assembly</em> line.
          </h2>
        </header>

        {/* grid-cols-1 (minmax(0,1fr)): without it a phone's one column is as wide as the widest drawing and leaves the screen */}
        <div data-reveal-group data-bento className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="flex flex-col gap-4">
            <Card title="Rules from what you already have." body="Write a rule in a sentence, bring your Rego, or let Nimzo draft rules from what your repos already do." className="min-h-[411px]">
              {/* a rule Nimzo drafted from Korva's pull request comments: anchored bottom right, cropped by the card */}
              <BentoSlide
                from="corner"
                data-theme="graphite"
                className="absolute left-[51px] top-[196px] flex h-[290px] w-[440px] flex-col gap-2.5 rounded-xl bg-[#202020] px-[18px] py-4 shadow-[0_-16px_28px_-7px_rgb(41_26_13/0.22)]"
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden className="flex items-end gap-[1.5px]">
                    {[8, 12, 16].map((h) => (
                      <span key={h} className="w-[3.5px] rounded-[1px] bg-[#ef4444]" style={{ height: h }} />
                    ))}
                  </span>
                  <span className="text-[17px] font-medium leading-[1.3] text-fg">No SSH open to the internet</span>
                </div>
                <div className="flex flex-col gap-1 text-[14px] leading-[1.45]">
                  <p className="whitespace-nowrap text-fg">
                    Source: <span className="text-muted">Pull request comments</span>
                  </p>
                  <p className="whitespace-nowrap text-muted">
                    <span className="font-medium text-fg">Ask:</span> “Nobody opens SSH to the internet.”
                  </p>
                </div>
              </BentoSlide>
            </Card>
            <Card title="Block, Warn or Check only. Per stack." body="Start by watching. Turn on blocking stack by stack, when you are ready." className="xl:min-h-[404px]">
              <ModesFigure width={300} />
            </Card>
          </div>

          <div className="flex flex-col gap-4">
            <Card title="An audit of the code you already have." body="Connect a repo and see what breaks your rules today, by stack and by policy." className="xl:min-h-[352px]">
              <div className="flex justify-center">
                <AuditFigure width={306} />
              </div>
            </Card>
            <Card title="Nothing to migrate." body="Terraform, OpenTofu, CI/CD and the tools around them stay as they are." className="xl:min-h-[463px] xl:flex-1">
              <div className="flex flex-1 items-center justify-center">
                <StackFigure width={275} />
              </div>
            </Card>
          </div>

          <div className="flex flex-col gap-4 md:col-span-2 md:grid md:grid-cols-2 xl:col-span-1 xl:flex">
            <Card id="for-agents" title="One gate for people and agents." body="A developer and an agent get the same check and the same answer." className="xl:min-h-[511px]">
              <div className="flex flex-1 flex-col items-center justify-end gap-5">
                <MachineFigure width={286} />
                <div className="flex w-full flex-col items-center">
                  <div className="flex max-w-[337px] flex-wrap justify-center gap-1.5">
                    <Chip icon={ico("user")}>A developer</Chip>
                    <Chip icon={brand(siClaude.path)}>Claude Code</Chip>
                    <Chip icon={brand(siGithubcopilot.path)}>Copilot</Chip>
                    <Chip icon={brand(siCursor.path)}>Cursor</Chip>
                  </div>
                  <span className="h-[22px] w-px bg-line-strong" />
                  <div className="flex h-[41px] w-full max-w-[337px] items-center justify-center gap-[5px] rounded-[54px] bg-inverse text-[13px] font-medium text-on-inverse">
                    <span className="text-accent">
                      <Icon name="shieldCheck" size={17} />
                    </span>
                    One gate. Same rules, same verdict.
                  </div>
                </div>
              </div>
            </Card>
            <Card title="Only the access the job needs." className="min-h-[304px] xl:flex-1">
              <BentoSlide from="bottom" data-theme="graphite" className="absolute inset-x-[26px] top-[125px] rounded-xl bg-[#202020] px-[18px] py-1.5 shadow-[0_-16px_28px_-7px_rgb(41_26_13/0.22)]">
                {[
                  ["Git", "Read"],
                  ["Pull request", "Write, only to commit a fix"],
                  ["Cloud", "Optional, read-only"],
                ].map(([k, v], i) => (
                  <div key={k} className={`flex items-center justify-between gap-3 py-3 ${i ? "border-t border-line" : ""}`}>
                    <span className="mono-label text-[10px] font-medium tracking-[0.06em] text-subtle">{k}</span>
                    <span className="text-[14px] font-medium leading-[1.4] text-fg">{v}</span>
                  </div>
                ))}
              </BentoSlide>
            </Card>
          </div>
        </div>
      </Frame>
    </section>
  );
}
