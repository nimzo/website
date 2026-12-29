# Nimzo homepage: instructions for agents and people

This is the marketing homepage for Nimzo (a cloud infrastructure factory with governance for platform teams), built
with Next.js 16, React 19, Tailwind CSS v4, GSAP and Lenis. Every section is designed in Figma first, and most of the
motion and copy decisions below were made deliberately with the design owner. Follow them. If a request conflicts with
a rule here, say so and ask before going ahead; do not quietly break a rule.

The site also has a blog (`/blog`) and a 404 page. They have no design of their own: every page is made of the home
page's parts, and [.claude/skills/nimzo-ui/SKILL.md](.claude/skills/nimzo-ui/SKILL.md) says how. Claude Code loads it
as a skill; anyone else can read it as a doc.

## Before you change anything

1. Read this file to the end.
2. Read the doc for the area you are touching:

   | You are changing | Read first |
   | --- | --- |
   | A new page, section or component, or how an existing one is built | [the nimzo-ui skill](.claude/skills/nimzo-ui/SKILL.md) |
   | Any text on the page | [docs/agents/copy.md](docs/agents/copy.md) and [docs/agents/product.md](docs/agents/product.md) |
   | Colours, type, spacing, layout, a section's structure | [docs/agents/design.md](docs/agents/design.md) |
   | Anything that moves (scroll, load, hover, loops) | [docs/agents/motion.md](docs/agents/motion.md) |
   | The isometric line drawings | [docs/agents/illustrations.md](docs/agents/illustrations.md) |
   | The product mock-ups in "How it works" or the hero window | [docs/agents/mockups.md](docs/agents/mockups.md) |
   | Deploying, how many requests a page makes, analytics, moving the project, handing it over | [docs/agents/workflow.md](docs/agents/workflow.md) |
   | Titles, descriptions, structured data, sitemap, feeds, llms.txt, share images, blog articles | [docs/agents/seo.md](docs/agents/seo.md) |
   | The waitlist form: what it asks, what it records, where sign-ups go | "The waitlist" in [docs/agents/product.md](docs/agents/product.md) and [docs/agents/workflow.md](docs/agents/workflow.md) |

3. Look at the code you will touch and at what already exists in `src/components/ui/primitives.tsx`,
   `src/lib/gsap.ts` and `src/app/globals.css`. Reuse them; do not add a second way of doing the same thing.

## Rules that always apply

- **Never fabricate proof.** No customer names or logos, testimonials, case studies, metrics, certifications or
  pricing. Example data (Korva, `korva/infra`, PR #1287, commit hashes) is illustrative and the page says so: the home
  page in its footer, any other page in a line under the picture.
- **Never imply a model decides what ships.** A deterministic policy engine decides; a model only turns a request into
  code and drafts rules and fixes. The engine checks all the code it writes, and a person approves every rule.
- **The page must never scroll sideways**, at any width from 320px up. Nothing may extend past its section
  (no `-100vw` tricks). `npm run check:layout` checks this.
- **Respect reduced motion.** Every animation has a still state that shows the final frame, with nothing hidden.
- **App mock-ups: change words only.** Never swap status icons, chips or status colours by hand. See
  [mockups.md](docs/agents/mockups.md).
- **One way to build a page.** `PageShell`, `Section`, `SectionHead`, `Card` and the other shared parts, in the home
  page's sizes, colours and spacing. `npm run check:design` checks it.
- **One motion system.** Use the named eases and durations in `src/lib/gsap.ts`; page-level scroll motion lives in
  `src/components/motion/`: `PageMotion.tsx` has what every page shares, `Choreography.tsx` the home page's own scenes.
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
npm run check:design   # made of the home page's sizes and colours, headings and names in order, nothing hidden until a
                       # script runs or after the Back button, a complete <head>
npm run check:layout   # no sideways scroll at 14 widths, nothing cut off by the screen's edge, no page errors, the
                       # waitlist form fits, reduced motion too
```

Both open one page of each kind: the list is `PATHS` at the top of each script.

Then look at it. Start `npm run dev` and check the section you changed at 1440×900 and at 390px wide, scrolling
into it from above and back out, and once with reduced motion on (macOS: System Settings > Accessibility > Display >
Reduce motion). Animations only show their problems in motion: watch them, or record them. The other sizes to look at
are in [workflow.md](docs/agents/workflow.md).

## Map

```
src/app/            layout.tsx (fonts, metadata defaults, analytics, the waitlist dialog), page.tsx (section order),
                    globals.css (tokens, themes, deck layout, form fields), blog/ (index, articles, RSS), api/waitlist
                    (the form posts here), robots, sitemap, manifest, llms.txt, share images, not-found
src/components/
  sections/         one file per page section, in page order: Nav, Hero, WorksWith, Statement, FastLane, Bento,
                    Faq, Closing, Footer; LaneRail is the page-long orange line; ResourcesMenu is the nav's
                    Resources panel; PageShell puts the nav, the closing card, the footer and the motion around
                    every page but the home page
  blog/             the blog's own parts: PostCards (article cards), ReadNext, Author, ArticleFigure (the diagrams in an
                    article), ArticleToc, ArticleCta, ShareLinks
  motion/           PageMotion (the scroll motion every page shares, and what runs it outside the home page),
                    Choreography (the home page's), SmoothScroll (Lenis, home page only)
  mocks/            animated product mock-ups for the five "How it works" stations, plus fit.ts (scaling, playback) and
                    icons.ts (their icons)
  illos/            isometric drawings: Illo (static), LaneAnimated (hero), BentoIllo (bento), generated data files
  ui/               primitives (Section, SectionHead, Card, TILE, StageCard, Frame, Guides, Eyebrow, PrimaryButton,
                    ArrowLink, Logo), Icon, FaqList
  seo/              JsonLd (the structured data of a page)
  waitlist/         the waitlist form: JoinButton (every "Join the waitlist" button), WaitlistDialog (the form),
                    visit.ts (what the browser adds to a sign-up)
src/lib/            gsap.ts (plugins, named eases and durations), lenis.ts (shared Lenis instance), site.ts (site facts,
                    page metadata, JSON-LD), posts.ts (blog articles), og.tsx (share images), llms.ts, waitlist.ts
                    (the form's questions and checks), waitlist-store.ts (saves a sign-up), device.ts (device, system
                    and browser from a request), strip-utm.ts (takes the utm_* tags out of the address), svg.ts (writes a
                    small SVG into the page)
content/blog/       the blog articles, one markdown file each (see docs/agents/seo.md)
assets/fonts/       TTF copies of the site fonts for the share images
scripts/            illustration generators, check-design.mjs, check-layout.mjs, browser.mjs (what both checks share)
public/             brand logos, product shots (webp), mock-up icons, authors' pictures
docs/agents/        the docs listed above
.claude/skills/     nimzo-ui: how a page, a section or a component is built, and the home page's measurements
```

## Commands

```bash
npm install
npm run dev            # http://localhost:3000
npm run check          # lint + build
npm run check:design   # after a build: one page of each kind against the rules of the nimzo-ui skill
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
