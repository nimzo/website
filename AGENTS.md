# Nimzo homepage: instructions for agents and people

This is the marketing homepage for Nimzo (a cloud infrastructure factory with governance for platform teams). It is
one page, built with Next.js 16, React 19, Tailwind CSS v4, GSAP and Lenis. Every section is designed in Figma first,
and most of the motion and copy decisions below were made deliberately with the design owner. Follow them. If a
request conflicts with a rule here, say so and ask before going ahead; do not quietly break a rule.

## Before you change anything

1. Read this file to the end.
2. Read the doc for the area you are touching:

   | You are changing | Read first |
   | --- | --- |
   | Any text on the page | [docs/agents/copy.md](docs/agents/copy.md) and [docs/agents/product.md](docs/agents/product.md) |
   | Colours, type, spacing, layout, a section's structure | [docs/agents/design.md](docs/agents/design.md) |
   | Anything that moves (scroll, load, hover, loops) | [docs/agents/motion.md](docs/agents/motion.md) |
   | The isometric line drawings | [docs/agents/illustrations.md](docs/agents/illustrations.md) |
   | The product mock-ups in "How it works" or the hero window | [docs/agents/mockups.md](docs/agents/mockups.md) |
   | Deploying, analytics, moving the project, handing it over | [docs/agents/workflow.md](docs/agents/workflow.md) |
   | Titles, descriptions, structured data, sitemap, feeds, llms.txt, share images, blog articles | [docs/agents/seo.md](docs/agents/seo.md) |
| The waitlist form: what it asks, what it records, where sign-ups go | "The waitlist" in [docs/agents/product.md](docs/agents/product.md) and [docs/agents/workflow.md](docs/agents/workflow.md) |

3. Look at the code you will touch and at what already exists in `src/components/ui/primitives.tsx`,
   `src/lib/gsap.ts` and `src/app/globals.css`. Reuse them; do not add a second way of doing the same thing.

## Rules that always apply

- **Never fabricate proof.** No customer names or logos, testimonials, case studies, metrics, certifications or
  pricing. Example data (Korva, `korva/infra`, PR #1287, commit hashes) is illustrative and the footer says so.
- **Never imply a model decides what ships.** A deterministic policy engine decides; a model only drafts rules and
  fixes, and a person approves every rule.
- **The page must never scroll sideways**, at any width from 320px up. Nothing may extend past its section
  (no `-100vw` tricks). `npm run check:layout` checks this.
- **Respect reduced motion.** Every animation has a still state that shows the final frame, with nothing hidden.
- **App mock-ups: change words only.** Never swap status icons, chips or status colours by hand. See
  [mockups.md](docs/agents/mockups.md).
- **One motion system.** Use the named eases and durations in `src/lib/gsap.ts`; page-level scroll motion lives in
  `src/components/motion/Choreography.tsx`.
- **Generated files are generated.** Never hand-edit `src/components/illos/data.ts`, `lane-data.ts` or
  `bento-data.ts`; change the scripts in `scripts/` and run `npm run illos`.
- **Colours come from tokens** (`globals.css`, themes `paper` and `graphite`). Blacks and greys are neutral, never
  blue-tinted. Orange `#e67445` is the only accent.
- **No AI attribution** in commits, code comments or docs (no "Co-Authored-By" AI lines, no "generated with").
- **Keep this documentation true.** When a decision changes, update the doc that records it in the same change.

## After every change

Run these, in order, and fix what fails before you call the work done:

```bash
npm run check          # eslint + production build (TypeScript included)
npm run check:layout   # home, blog index and an article: no sideways scroll at 14 widths, nothing cut off by the
                       # screen's edge, no page errors, the waitlist form fits, reduced motion too
```

Then look at it. Start `npm run dev` and check the section you changed at 1440×900 and at 390px wide, scrolling
into it from above and back out, and once with reduced motion on (macOS: System Settings > Accessibility > Display >
Reduce motion). Animations only show their problems in motion: watch them, or record them.

## Map

```
src/app/            layout.tsx (fonts, metadata defaults, analytics, the waitlist dialog), page.tsx (section order),
                    globals.css (tokens, themes, deck layout, form fields), blog/ (index, articles, RSS), api/waitlist
                    (the form posts here), robots, sitemap, manifest, llms.txt, share images, not-found
src/components/
  sections/         one file per page section, in page order: Nav, Hero, WorksWith, Statement, FastLane, Bento,
                    Faq, Closing, Footer; LaneRail is the page-long orange line; ResourcesMenu is the nav's
                    Resources panel
  motion/           Choreography (all page-level scroll motion), SmoothScroll (Lenis), NavHide (the nav hiding on
                    scroll, shared by the home page and blog articles)
  mocks/            animated product mock-ups for the five "How it works" stations, plus fit.ts (scaling, playback)
  illos/            isometric drawings: Illo (static), LaneAnimated (hero), BentoIllo (bento), generated data files
  ui/               primitives (Frame, Guides, Eyebrow, PrimaryButton, Logo), Icon
  waitlist/         the waitlist form: JoinButton (every "Join the waitlist" button), WaitlistDialog (the form),
                    visit.ts (what the browser adds to a sign-up)
src/lib/            gsap.ts (plugins, named eases and durations), lenis.ts (shared Lenis instance), site.ts (site facts,
                    page metadata, JSON-LD), posts.ts (blog articles), og.tsx (share images), llms.ts, waitlist.ts
                    (the form's questions and checks), waitlist-store.ts (saves a sign-up), device.ts (device, system
                    and browser from a request)
content/blog/       the blog articles, one markdown file each (see docs/agents/seo.md)
assets/fonts/       TTF copies of the site fonts for the share images
scripts/            illustration generators, check-layout.mjs
public/             brand logos, product shots (webp), mock-up icons
docs/agents/        the docs listed above
```

## Commands

```bash
npm install
npm run dev            # http://localhost:3000
npm run check          # lint + build
npm run check:layout   # after a build: sideways scroll, cut-off content, page errors, the waitlist form
npm run illos          # regenerate the drawing data from scripts/
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
