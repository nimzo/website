import Image, { type StaticImageData } from "next/image";
import s1 from "../../../public/shots/station-1-intention.webp";
import s2 from "../../../public/shots/station-2-rules.webp";
import s3 from "../../../public/shots/station-3-verdict.webp";
import s4 from "../../../public/shots/station-4-fix.webp";
import s5 from "../../../public/shots/station-5-production.webp";
import { Illo } from "@/components/illos/Illo";
import type { IlloName } from "@/components/illos/data";
import { Eyebrow, Frame, Guides } from "@/components/ui/primitives";
import { IntentionMock } from "@/components/mocks/IntentionMock";
import { RulesMock } from "@/components/mocks/RulesMock";
import { VerdictMock } from "@/components/mocks/VerdictMock";
import { FixMock } from "@/components/mocks/FixMock";
import { ProductionMock } from "@/components/mocks/ProductionMock";

type Station = {
  key: string;
  label: string;
  title: string;
  body: string;
  illo: IlloName;
  illoW: number;
  shot: StaticImageData;
  /** a live, animated rebuild of the shot (replaces the image) */
  mock?: "intention" | "rules" | "verdict" | "fix" | "production";
  alt: string;
  /** The two orange glows inside the card, in the 1106 x 430 core's coordinates (from Figma). */
  glows: [number, number, number, number][];
};

const STATIONS: Station[] = [
  {
    key: "intention",
    label: "Intention",
    title: "It starts with a request.",
    body: "A developer or an agent requests infrastructure. An IaC stack is created, as usual. Nothing new to learn.",
    illo: "change",
    illoW: 143,
    shot: s1,
    mock: "intention",
    alt: "Claude Code opens pull request #1287 on korva/infra and Nimzo starts evaluating 16 policies against it.",
    glows: [[2, 170, 785, 597], [785, 351, 785, 597]],
  },
  {
    key: "rules",
    label: "Rules",
    title: "Checked against rules you can read.",
    body: "Your standards in plain English, imported from Rego, or drafted by Nimzo from your own repos, turned into policies. You approve each rule with a passing and a failing example.",
    illo: "rules",
    illoW: 160,
    shot: s2,
    mock: "rules",
    alt: "Korva's rules, each saying whether a failure blocks the merge or only warns; “S3 buckets are not public” is open with its source.",
    glows: [[-93, 96, 880, 669], [701, 427, 875, 665]],
  },
  {
    key: "verdict",
    label: "Verdict",
    title: "The same verdict, every time.",
    body: "A deterministic policy engine decides, not a model. The same change gets the same answer, whoever or whatever wrote it.",
    illo: "machine",
    illoW: 168,
    shot: s3,
    mock: "verdict",
    alt: "Two runs check modules/billing/s3.tf against “S3 buckets are not public”: run #1 sets the ACL to public-read, run #2 to authenticated-read. The values differ; the reason and the verdict are the same, blocked.",
    glows: [[-147, 54, 989, 752], [544, 567, 1042, 793]],
  },
  {
    key: "fix",
    label: "Fix",
    title: "The fix comes with it.",
    body: "A change that breaks a rule gets a committable fix that names the rule. Nimzo checks its own fix before offering it.",
    illo: "fix",
    illoW: 162,
    shot: s4,
    mock: "fix",
    alt: "A suggested fix for “S3 buckets are not public” on modules/billing/s3.tf: the ACL becomes private and public ACLs are blocked; once accepted, run #3 re-checks the commit and KV-S3-01 passes.",
    glows: [[-42, -240, 1084, 883], [363, 730, 1235, 940]],
  },
  {
    key: "production",
    label: "Production",
    title: "Cleared, merged, shipped.",
    body: "The check passes, the pull request merges, and your own pipeline applies it. Nobody waited on a review.",
    illo: "verdict",
    illoW: 170,
    shot: s5,
    mock: "production",
    alt: "Resolved: all 16 policies pass, pull request #1287 is merged and applied to billing/prod, three findings fixed in one commit.",
    glows: [[-65, -384, 1182, 963], [235, 705, 1235, 1070]],
  },
];

const glowStyle = ([x, y, w, h]: number[]) => ({
  left: `${(x / 1106) * 100}%`,
  top: `${(y / 430) * 100}%`,
  width: `${(w / 1106) * 100}%`,
  height: `${(h / 430) * 100}%`,
  background: "radial-gradient(closest-side, rgb(255 86 17 / 0.4), rgb(230 116 69 / 0))",
});

export function FastLane() {
  return (
    <section
      id="how-it-works"
      data-theme="graphite"
      data-sheet
      className="relative bg-bg py-24 text-fg [border-radius:28px] xl:rounded-[40px] xl:py-[150px]"
    >
      <Guides rule={false} />
      <Frame>
        <header className="flex flex-col gap-6">
          <div data-reveal>
            <Eyebrow tone="card">How it works</Eyebrow>
          </div>
          <h2 data-split className="display text-[40px] leading-[1.02] sm:text-[52px] xl:text-[64px]">
            From intention to <em>production.</em>
          </h2>
        </header>

        {/* the page-long lane hands over here to the stage's own rail */}
        <div data-lane-end aria-hidden className="h-0" />
        {/* desktop with motion: a full-screen stage, one card per scroll step (layout in globals.css); otherwise a plain list */}
        <div data-deck className="relative mt-14">
          {/* the stage's rail: the active node always sits at the middle, level with the card; the nodes slide up past it */}
          <div aria-hidden data-deck-rail className="absolute inset-y-0 left-[-53px] hidden w-44 overflow-clip">
            <span data-deck-fill className="absolute left-1 top-0 h-full w-[3px] origin-top scale-y-0 rounded-full bg-accent" />
            <div data-deck-nodes className="absolute inset-0">
              {/* the faint track moves with the nodes and ends at 05 */}
              <span
                className="absolute left-1 top-0 -z-10 w-[3px] rounded-full bg-accent/20"
                style={{ height: `calc(50% + ${STATIONS.length - 1} * var(--node-gap))` }}
              />
              {STATIONS.map((s, i) => (
                <div
                  key={s.key}
                  data-node-row
                  className="absolute left-0 flex -translate-y-1/2 items-center gap-3.5"
                  style={{ top: `calc(50% + ${i} * var(--node-gap))` }}
                >
                  <span
                    data-node
                    className="relative size-[11px] rounded-full border-2 border-[#5a3a2c] bg-bg transition-[background-color,border-color,box-shadow] duration-500"
                  />
                  <span data-node-label className="mono-label whitespace-nowrap text-[10px] text-subtle transition-colors duration-500">
                    {String(i + 1).padStart(2, "0")} {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        <ol data-stations className="flex flex-col gap-5 [perspective:1800px]">
          {STATIONS.map((s, i) => (
            <li key={s.key} data-station={i} className="relative">
              <article
                data-card
                className="rounded-[30px] border border-line bg-card p-1.5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] will-change-transform"
              >
                <div className="relative grid overflow-hidden rounded-[24px] bg-sunken lg:h-[626px] lg:grid-cols-[430px_1fr]">
                  {s.glows.map((g, k) => (
                    <span key={k} aria-hidden data-card-glow className="pointer-events-none absolute rounded-full" style={glowStyle(g)} />
                  ))}

                  <div className="relative flex flex-col justify-between gap-10 p-8 sm:p-10">
                    <div className="flex items-center gap-3">
                      <span className="mono-label font-medium text-subtle">{String(i + 1).padStart(2, "0")} / 05</span>
                      <span className="h-px w-6 bg-line-strong" />
                      <span className="mono-label tracking-[0.1em] text-accent-ink">{s.label}</span>
                    </div>
                    <div data-card-copy className="flex flex-col gap-4">
                      <div className="pb-2">
                        <Illo name={s.illo} width={s.illoW} />
                      </div>
                      <h3 className="display text-[28px] leading-[1.06] tracking-[-0.028em] sm:text-[34px]">{s.title}</h3>
                      <p className="max-w-[350px] text-[16px] leading-[1.5] text-muted">{s.body}</p>
                    </div>
                  </div>

                  <div className="relative min-h-[320px] sm:min-h-[460px] lg:min-h-0">
                    {s.mock ? (
                      <div data-card-shot role="img" aria-label={s.alt} className="absolute inset-0">
                        {s.mock === "intention" ? (
                          <IntentionMock />
                        ) : s.mock === "rules" ? (
                          <RulesMock />
                        ) : s.mock === "verdict" ? (
                          <VerdictMock />
                        ) : s.mock === "fix" ? (
                          <FixMock />
                        ) : (
                          <ProductionMock />
                        )}
                      </div>
                    ) : (
                    <Image
                      data-card-shot
                      src={s.shot}
                      alt={s.alt}
                      sizes="(min-width: 1024px) 676px, 92vw"
                      className="absolute inset-0 h-full w-full object-cover object-left-top"
                    />
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
        </div>
      </Frame>
    </section>
  );
}
