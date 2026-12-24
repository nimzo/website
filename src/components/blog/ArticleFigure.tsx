import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { TILE } from "@/components/ui/primitives";

const HEAD = "absolute size-[7px] border-b border-r border-subtle"; // an arrowhead: two sides of a small box, turned

/** An arrow from a box to the next one: a line and its head. `className` sets its display and its length. */
function Arrow({ to = "down", dashed = false, className }: { to?: "down" | "right"; dashed?: boolean; className: string }) {
  return (
    <span aria-hidden className={`relative justify-center ${className}`}>
      <span className={to === "down" ? "w-px bg-subtle" : `w-full self-center border-t border-subtle ${dashed ? "border-dashed" : ""}`} />
      <span className={`${HEAD} ${to === "down" ? "bottom-[1.5px] rotate-45" : "right-[1.5px] top-1/2 -translate-y-1/2 -rotate-45"}`} />
    </span>
  );
}

/** The words on an arrow. They stand on the figure's own ground, which breaks the line behind them. */
const LABEL = "mono-label whitespace-nowrap bg-tile px-1.5 py-0.5 text-muted";
/** A short name in a box of its own: who asks, where it runs. */
const NAME = "flex items-center justify-center rounded-xl border border-line bg-card px-1.5 py-2.5 text-center text-[13px] leading-[1.4] text-fg";

/** What a box says: its title, and a line under it. */
const Words = ({ title, body }: { title: string; body: string }) => (
  <>
    <p className="text-[15px] font-medium leading-[1.4] text-fg">{title}</p>
    <p className="text-balance text-[13px] leading-[1.45] text-muted">{body}</p>
  </>
);

/* A request on its way to the cloud. With 448px or more, the steps go down on the left and the decision record stands
   beside them, each entry level with its step. On a phone the entries close the steps' own boxes, and the three outcomes
   are three rows of one box. */

const ROW = "@md:col-span-3 @md:grid @md:grid-cols-subgrid"; // the step, a dashed arrow, its entry
const STEP = "rounded-t-xl px-4 py-3.5 text-center @md:rounded-xl";
const ON_RECORD = <Icon name="article" size={14} className="mr-1.5 inline-block align-[-2.5px] @md:hidden" />;

/** What a step leaves in the record. `low`: level with the outcomes' boxes, which stand under 88px of arrows. */
const Entry = ({ low = false, children }: { low?: boolean; children: string }) => (
  <>
    <Arrow to="right" dashed className={`hidden h-3 self-center @md:flex ${low ? "mt-[88px]" : ""}`} />
    <p className={`text-balance rounded-b-xl border border-t-0 border-line bg-sunken px-4 py-2 text-center text-[13px] leading-[1.45] text-muted @md:self-center @md:border-0 @md:bg-transparent @md:px-2.5 @md:py-0 @md:text-left ${low ? "@md:mt-[88px]" : ""}`}>
      {ON_RECORD}
      <span className="sr-only">On record: </span>
      {children}
    </p>
  </>
);

const OUTCOMES = [
  { when: "compliant", title: "Cleared", body: "No review needed" },
  { when: "can be fixed", title: "Auto-fixed", body: "Goes back to the check" },
  { when: "needs a decision", title: "Person or team", body: "Approves the exception or sends it back" },
];

function Factory() {
  return (
    <div className="relative isolate mt-7 [--record:max(124px,23cqw)]">
      <ol className="@md:grid @md:grid-cols-[minmax(0,1fr)_5cqw_var(--record)]">
        <li>
          <ul className="grid grid-cols-2 gap-1.5 @md:flex">
            {["Developer", "AI agent", "Ticket", "Slack or Teams"].map((name) => (
              <li key={name} className="@md:flex-auto">
                <span className={NAME}>{name}</span>
                <Arrow className="hidden h-8 @md:flex" />
              </li>
            ))}
          </ul>
          <Arrow className="flex h-7 @md:hidden" />
        </li>

        <li className={ROW}>
          <div className={`border border-line bg-card ${STEP}`}>
            <Words title="Request captured" body="One way in, whoever or whatever is asking" />
          </div>
          <Entry>Who asked for what</Entry>
          <Arrow className="flex h-7 @md:col-start-1" />
        </li>

        {/* the one step that leaves nothing in the record, so its box closes by itself on a phone too */}
        <li className={ROW}>
          <div className={`rounded-b-xl border border-line bg-card ${STEP}`}>
            <Words title="Code written" body="By a person, an agent or a model" />
          </div>
          <Arrow className="flex h-7 @md:col-start-1" />
        </li>

        <li className={ROW}>
          {/* what decides is the one dark box, with the shield of the home page's gate */}
          <div data-theme="graphite" className={`bg-tile ${STEP}`}>
            <span className="mx-auto mb-1 block w-fit text-accent">
              <Icon name="shieldCheck" size={20} />
            </span>
            <Words title="Governance engine" body="Checks the change against your rules and policies: security, cost and compliance" />
          </div>
          <Entry>Verdict, rule version and fix</Entry>
          <Arrow className="flex h-7 @md:hidden" />
        </li>

        <li className={ROW}>
          <div className="relative">
            {/* a refused change goes one of two ways: the fork stands over the last two columns */}
            <span aria-hidden className="absolute right-0 top-0 hidden h-9 w-[calc((200%-14px)/3)] @md:block">
              <span className="absolute inset-y-0 left-1/2 w-px bg-subtle" />
              <span className="absolute inset-x-[calc((100%-14px)/4)] bottom-0 h-px bg-subtle" />
              <span className={`absolute left-1/2 top-2 -translate-x-1/2 ${LABEL}`}>not compliant</span>
            </span>
            <ul className="divide-y divide-line overflow-hidden rounded-t-xl border border-line bg-card text-center @md:grid @md:grid-cols-3 @md:gap-3.5 @md:divide-y-0 @md:overflow-visible @md:rounded-none @md:border-0 @md:bg-transparent">
              {OUTCOMES.map(({ when, title, body }, i) => (
                <li key={title} className={`relative flex flex-col px-4 py-3.5 @md:bg-transparent @md:p-0 ${i ? "" : "bg-pass-soft"}`}>
                  <Arrow className={`hidden @md:flex ${i ? "mt-9 h-[52px]" : "h-[88px]"}`} />
                  <p className="mono-label mb-1.5 text-balance text-muted @md:absolute @md:inset-x-0 @md:top-[58px] @md:mx-auto @md:mb-0 @md:w-fit @md:-translate-y-1/2 @md:bg-tile @md:px-1 @md:py-0.5">
                    {i > 0 && <span className="@md:sr-only">not compliant, </span>}
                    {when}
                  </p>
                  {title === "Auto-fixed" && (
                    // out of the box's side, up between the columns, back into the engine
                    <span aria-hidden className="absolute -left-[7px] top-0 hidden h-[110px] w-[7px] border-b border-l border-subtle @md:block">
                      <span className={`${HEAD} -left-1 top-[1.5px] rotate-[225deg]`} />
                      <span className={`absolute left-0 top-2 -translate-x-1/2 ${LABEL}`}>check again</span>
                    </span>
                  )}
                  <div className={`@md:flex @md:flex-1 @md:flex-col @md:justify-center @md:rounded-xl @md:border @md:px-2.5 @md:py-3.5 ${i ? "@md:border-line @md:bg-card" : "@md:border-pass @md:bg-pass-soft"}`}>
                    <Words title={title} body={body} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <Entry low>Exception, reason and who approved</Entry>
          <div className="relative h-12 @md:col-start-1 @md:grid @md:grid-cols-3 @md:gap-3.5">
            <Arrow className="flex h-full" />
            <p className={`absolute left-1/2 top-3.5 -translate-x-1/2 @md:sr-only ${LABEL}`}>cleared or approved</p>
            <span aria-hidden className="relative col-start-3 hidden @md:block">
              <Arrow className="flex h-full" />
              <span className={`absolute left-1/2 top-3.5 -translate-x-1/2 ${LABEL}`}>approved</span>
            </span>
          </div>
        </li>

        <li className={ROW}>
          <div className={`border border-line bg-card ${STEP}`}>
            <Words title="Deployment" body="By the factory, or handed to the CI/CD you already use" />
          </div>
          <Entry>What was deployed and when</Entry>
        </li>

        <li>
          <ul className="grid grid-cols-3 gap-1.5 @md:gap-3.5">
            {["AWS", "Azure", "Google Cloud"].map((name) => (
              <li key={name} className="flex flex-col">
                <Arrow className="flex h-7" />
                <span className={`flex-1 ${NAME}`}>{name}</span>
              </li>
            ))}
          </ul>
        </li>
      </ol>

      <div className="mt-4 rounded-xl bg-sunken px-4 py-3 text-center text-[13px] leading-[1.45] text-muted @md:absolute @md:inset-y-0 @md:right-0 @md:-z-10 @md:mt-0 @md:w-(--record) @md:px-2.5 @md:text-left">
        <p className="text-[14px] font-medium leading-[1.4] text-fg">
          {ON_RECORD}
          Decision record
        </p>
        <p>Tracked and audited</p>
      </div>
    </div>
  );
}

/* Six tools in a line, each with a set of rules of its own: two rows of three, or six rows on a phone. */

const TOOLCHAIN = [
  ["Request", "Ticket, chat message, prompt", "the requester's head or wiki"],
  ["IaC", "Developer or AI coding tool", "a wiki, or a model's guess"],
  ["Check", "Checkov or Conftest, in CI", "built-in checks, some Rego"],
  ["Review", "Platform team, on the PR", "the reviewer's head or wiki"],
  ["Apply", "CI/CD", "the runner's policy step"],
  ["Run", "AWS, Azure, Google Cloud", "the provider's policies"],
];

function Toolchain() {
  return (
    <>
      <p className="mt-1.5 text-balance text-[14px] leading-[1.5] text-muted">From request to running resource: who does each step, and where its rules live</p>
      <ol className="mt-7 grid grid-cols-1 @md:grid-cols-3 @md:gap-x-7">
        {TOOLCHAIN.map(([step, who, rules], i) => (
          // the arrows are drawn from the box they lead to; the 1px is its border
          <li key={step} className={`relative grid grid-cols-[5fr_6fr] rounded-xl border border-line bg-card @md:row-span-2 @md:grid-cols-1 @md:grid-rows-subgrid ${i ? "mt-6" : ""} ${i < 3 ? "@md:mt-0" : "@md:mt-9"}`}>
            {i > 0 && (
              <span className="absolute bottom-[calc(100%+1px)] left-5 @md:hidden">
                <Arrow className="flex h-6" />
              </span>
            )}
            {i % 3 > 0 && (
              <span className="absolute right-[calc(100%+1px)] top-5 hidden w-7 @md:block">
                <Arrow to="right" className="flex h-3" />
              </span>
            )}
            {i === 3 && (
              <span aria-hidden className="absolute bottom-[calc(100%+1px)] left-1/2 hidden h-9 w-[calc(200%+60px)] border-subtle @md:block">
                <span className="absolute inset-x-0 top-0 h-1/2 border-b border-r border-subtle" />
                <span className="absolute bottom-0 left-0 h-1/2 w-px">
                  <Arrow className="flex h-full" />
                </span>
              </span>
            )}
            <div className="px-3 py-3 @md:px-4">
              <Words title={`${i + 1}. ${step}`} body={who} />
            </div>
            <div className="rounded-r-[11px] border-l border-line bg-sunken px-3 py-3 @md:rounded-b-[11px] @md:rounded-tr-none @md:border-l-0 @md:border-t @md:px-4">
              <p className="mono-label text-muted">Rules live in</p>
              <p className="mt-1 text-balance text-[14px] leading-[1.4] text-fg">{rules}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

const FIGURES: Record<string, ReactNode> = { factory: <Factory />, toolchain: <Toolchain /> };

/**
 * A diagram inside an article (articleParts in posts.ts says how an article asks for one). It is text in boxes, not a
 * picture: it takes the width it gets, it is read out in order, and nothing in it moves.
 */
export function ArticleFigure({ figure, title, caption }: { figure: string; title: string; caption: string }) {
  if (!(figure in FIGURES)) throw new Error(`There is no diagram "${figure}": the names are in ArticleFigure.tsx`);
  return (
    <figure className="my-10 break-inside-avoid">
      <div className={`@container ${TILE}`}>
        <p className="text-balance text-[17px] font-medium leading-[1.3] text-fg">{title}</p>
        {FIGURES[figure]}
      </div>
      <figcaption className="mt-3 text-balance text-[13px] leading-[1.5] text-muted">{caption}</figcaption>
    </figure>
  );
}
