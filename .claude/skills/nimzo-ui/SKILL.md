---
name: nimzo-ui
description: How pages, sections and components of the Nimzo website are built so that they look, read and move like the home page - the page shell, the section recipe, the type scale, colour roles, cards and other surfaces, the parts to reuse, motion, accessibility, search, and a check that measures a page against all of it. Use it whenever you add a page (pricing, security, privacy, changelog, a landing page), a section, a card, a button, a form or any other UI to this repo, change how an existing one looks or moves, restyle something to match the home page, or are asked whether a page is consistent or on brand, even when the request is only "add a page about X" and says nothing about design.
---

# Building pages and components for nimzo.com

The home page is the reference. There is no other design system: what follows was measured on the home page on 23
December 2026 and turned into shared parts, so a new page is made of the same pieces. When this file and the home page
disagree, the home page is right: fix this file.

Two things make a page look like Nimzo:

- **It is made of the shared parts.** `Section`, `SectionHead`, `Card` and the others carry the spacing, the type, the
  theme and the motion. A part written by hand is close on the day and then goes its own way. The blog was made like
  that: two weeks later its title sizes, its cards and its greys were its own, and it read as another site.
- **It is calm.** One idea per section, one orange accent per heading, one call to action, a lot of room. When a page
  feels busy, take something out before you restyle it.

## Before you write code

1. Read `AGENTS.md`, then the doc in `docs/agents/` for what you touch. This file says how to build; those say what was
   decided and why.
2. Find the design. If there is a Figma frame (`docs/agents/design.md`), it wins. If there is none, build from the
   parts below and say so in your summary.
3. Get the words. Use the ones in the request as they are. Write the rest from `docs/agents/product.md`, in the voice
   of `docs/agents/copy.md`, and list in your summary the words and the accents you chose yourself: the owner reviews
   them. Never invent a customer, a number, a certification, a price or a date. If the page needs one, leave it out and
   say what is missing.
4. Open the part of the home page closest to what you need (`src/components/sections/`) and start from it.

## A new page

```tsx
// src/app/security/page.tsx
import { PageShell } from "@/components/sections/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { Card, Section, SectionHead } from "@/components/ui/primitives";
import { ORG_ID, WEBSITE_ID, abs, breadcrumbLd, organizationLd, pageMetadata, websiteLd } from "@/lib/site";

const TITLE = "…"; // 60 characters at most
const DESCRIPTION = "…"; // 140 to 160 characters: what the page answers

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/security" });

export default function Security() {
  return (
    <PageShell>
      <Section first>
        <SectionHead as="h1" eyebrow="Security" lead="One or two sentences." className="max-w-[700px]">
          What the page says, with <em>one accent.</em>
        </SectionHead>
        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card heading="h2" title="A short claim." body="One or two sentences that explain it." />
        </div>
      </Section>
      {/* then one <Section> per idea */}
      <Section id="access" aria-labelledby="access-title">
        <SectionHead eyebrow="Access" id="access-title" className="max-w-[700px]">
          The next <em>idea.</em>
        </SectionHead>
      </Section>
      <JsonLd
        graph={[
          organizationLd,
          websiteLd,
          { "@type": "WebPage", "@id": `${abs("/security")}#webpage`, url: abs("/security"), name: TITLE, description: DESCRIPTION, isPartOf: { "@id": WEBSITE_ID }, about: { "@id": ORG_ID }, inLanguage: "en" },
          breadcrumbLd([["Home", "/"], ["Security", "/security"]]),
        ]}
      />
    </PageShell>
  );
}
```

`PageShell` adds the nav, the closing card, the footer and the motion. `navHides` is for long reads, where the nav gets
out of the way; `closing={false}` is for a page with nothing to conclude (the 404). A page of plain text (privacy,
terms) is one `<Section first>` with `<div className="prose-nimzo mt-16 max-w-[680px]">` under its heading.

Every page is static, and `next.config.ts` turns on `cacheComponents`, which changes what a page may do. `params` is a
promise. A route with a parameter lists its pages in `generateStaticParams` (one at least) and calls `notFound()` for
any other. What waits for the visitor's request, such as `searchParams` or a cookie, stops the build unless a
`<Suspense>` is around it: a list to filter is better as one page per choice, which can also be shared and found.
`/blog/[slug]` is the example to follow.

Then tell the rest of the site about it:

- `src/app/sitemap.ts`, unless the page is `noindex`.
- `opengraph-image.tsx` beside the page, for shared links: copy `src/app/blog/opengraph-image.tsx`, or the one in
  `src/app/blog/[slug]/` for a route with a parameter.
- `src/lib/llms.ts`, under "Pages", when the page says something about the product.
- `PATHS` in `scripts/check-design.mjs` and `scripts/check-layout.mjs`, when it is a new kind of page.
- Links to it. What the nav and the footer list is the owner's choice (`docs/agents/copy.md`): do not add an entry
  unasked, and say in your summary that nothing links to the page yet.

## A section

One `<Section>`, one `<SectionHead>`, then the content 64px below it (`mt-16`).

- **Ground.** `white` is the default, and the ground cards sit on. `paper` is for a quiet moment without cards, such as
  a statement or a row of logos. `graphite` is the product on stage: one at most per page, right after a `paper` section
  (while the dark sheet opens, the page's cream shows on both sides of it: next to white that reads as stripes). A page
  starts white and ends with the closing card.
- **Space.** `Section` sets it (96px above and below, 150 from 1280px). Do not add padding to get more: two ideas are
  two sections.
- **Width.** Everything sits in the frame that `Section` includes. Inside it, keep a heading to about 700px, a lead to
  520 and running text to 680.
- **Name.** From the second section on, give the section `aria-labelledby` and its heading the matching `id`. (The first
  one is named by the page's own title.) A link goes to the section's own `id`: the space above its heading clears the
  nav.

Use an arrangement that exists before you invent one:

| Arrangement | Seen in | Classes |
| --- | --- | --- |
| Cards | `Bento` | `grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3`; words alone fit sooner: `sm:` and `lg:`, as in `PostCards` |
| Heading beside a list | `Faq` | `grid gap-12 lg:grid-cols-[420px_1fr] lg:gap-24` |
| Words beside a picture | `Hero`, the stations | `grid grid-cols-1 gap-10 lg:grid-cols-2` |
| Running text | articles | `prose-nimzo max-w-[680px]` |
| One object on show | hero window, `Closing` | a double bezel (see Surfaces) |
| The product on stage | `FastLane` | a `StageCard` on graphite (below) |

A grid of cards ends flush. If the count leaves a hole in the last row, let the first card take the spare columns
(`PostCards` does) or change the number of columns.

The product on stage, with words beside a mock-up:

```tsx
<Section ground="graphite" aria-labelledby="decision-title">
  <SectionHead eyebrow="The decision" id="decision-title" tone="card" size="lg" className="max-w-[700px]">
    A policy engine decides, <em>not a model.</em>
  </SectionHead>
  <StageCard data-reveal glows={GLOWS} className="mt-14" cells="grid-cols-1 lg:grid-cols-[minmax(430px,1fr)_minmax(0,676px)]">
    <div className="relative flex flex-col gap-4 p-8 sm:p-10">
      <h3 className="display text-[28px] leading-[1.06] sm:text-[34px]">A short claim.</h3>
      <p className="max-w-[420px] text-[16px] leading-[1.5] text-muted">One or two sentences.</p>
    </div>
    <div role="img" aria-label="What the picture shows, in a sentence." className="relative aspect-[676/626]">
      <VerdictMock />
    </div>
  </StageCard>
  <p className="mt-6 text-[13px] text-muted">Example data on this page is illustrative.</p>
</Section>
```

A mock-up comes with its own description and light: `alt` and `glows` in `STATIONS` (`FastLane.tsx`). Export the list
and read them from it; `GLOWS` above stands for them. The last line belongs under anything that shows example data
(Korva, PR #1287): only the home page's footer says it for the whole page.

A new section of the home page itself is added in `src/app/page.tsx`. Which sections it has, and in what order, is the
owner's decision. The orange lane runs down the left guide from the statement to "How it works": nothing goes in its way.

## Type

Three faces: Geist for everything, Geist Mono for small labels, Instrument Serif italic for the accent. Weights 400 and
500 (600 only for `<strong>` in running text). Take a size from this table; a Tailwind default such as `text-2xl` or
`text-4xl` is not on the scale.

| Role | Phone / from 640px / from 1280px | Written as |
| --- | --- | --- |
| Page title, section heading | 40 / 52 / 60, line 1.02 | `SectionHead` (`size="lg"` ends at 64, on graphite) |
| Title inside a section, h2 of an article | 28 / 34, line 1.06 to 1.1 | `display text-[28px] leading-[1.06] sm:text-[34px]` |
| Card title | 22, line 1.25 | `Card` |
| Lead under a heading | 17 / 19, line 1.5, `muted` | `SectionHead lead` |
| Running text | 17, line 1.75, `muted` | `prose-nimzo` |
| Text beside a picture, answers | 16, line 1.5, `muted` | `text-[16px] leading-[1.5] text-muted` |
| Text in a card | 15, line 1.5, `muted` | `Card body` |
| Links, authors, small print | 14 or 13 | |
| Label | 11, mono, capitals | `mono-label` |

A page title and a section heading carry exactly one accent: the words that hold the meaning, in `<em>`, one to three of
them on the home page. Titles inside a section and card titles have none.

Headings go down one level at a time: the page's h1, an h2 per section, an h3 per card. Cards that come right after the
h1 take `heading="h2"`.

## Colour

Use roles, never a hex value: a role follows the section's theme (`data-theme`), a hex does not.

| For | Role |
| --- | --- |
| Titles, names, anything strong | `text-fg` |
| Every sentence a reader needs | `text-muted` |
| Mono labels that repeat what the layout already says | `text-subtle`. It has 3.8:1 on white, too little to read by |
| Orange text at a small size (links in running text, a mono label) | `text-accent-ink`, on white |
| The accent in a heading, a dot, a line, the button | `accent`. At a small size it is decoration, not text |
| A card on white | `bg-tile` |
| A frame around something, a chip | `bg-sunken` |
| Hairlines | `border-line`; `border-line-strong` for the round buttons and the top of a list |
| Allowed, refused | `pass`, `block`, for a verdict only |

Orange is the only accent. Put it on one thing per section besides the heading, or it stops meaning anything.

## Surfaces

- **Card** (`Card`, or the `TILE` classes for a card that is a link): `tile` ground, 16px corners, 26px inside, no
  border, no shadow, 16px apart.
- **Double bezel**, for the one object a section shows: a `sunken` frame with a hairline around a panel, the inner
  corners smaller by the frame's padding (44 and 36, 28 and 21), and the long warm shadow. See `Closing` and `Hero`.
- **Stage card** (`StageCard`), on graphite only: the same bezel in the dark, lit from behind by two orange glows.
- **Dark panel in a light card**: `data-theme="graphite"`, `bg-tile`, 12px corners.
- **Pill**: the nav, buttons, the eyebrow, chips (`rounded-full`).
- **List**: hairlines between rows, no box (`FaqList`). A table sits in a box with 12px corners (`.table-box`).
- **Diagram** (`ArticleFigure`, in articles only): boxes with a hairline and 12px corners in a `tile` panel, `card` for
  a step, `sunken` for what goes with it, one dark box for what decides.

There is no other kind of box. A new shadow, gradient or border style is a design decision: ask.

## Parts

| Part | Use it for |
| --- | --- |
| `Section`, `SectionHead`, `Card`, `TILE`, `StageCard`, `Frame`, `Guides` (`components/ui/primitives.tsx`) | the structure of every page |
| `JoinButton` (`components/waitlist/`) | "Join the waitlist", the only call to action. The closing card has one, so a page rarely needs another. A new place needs a name in `BUTTONS` (`src/lib/waitlist.ts`) and the same option in the list's Button column in Notion, which the owner adds |
| `PrimaryButton` | any other main action, one per screen. There is no second button style |
| `ArrowLink` | a quiet way on, or `back` to a list |
| `Icon` | Phosphor Light. Need another? Add its path there. Never type an arrow or a tick as text |
| `Illo` (`components/illos/`) | the isometric drawings. Choose by what each one shows, in [references/home-page.md](references/home-page.md#drawings): the names mislead. New ones come from `scripts/` (`docs/agents/illustrations.md`) |
| `components/mocks/` | the product's screens, for a `StageCard` (`docs/agents/mockups.md`) |
| `FaqList` | any list that opens and closes |
| `Logo`, `simple-icons` | brand marks |
| `prose-nimzo`, `renderMarkdown` | long text and tables |
| `ArticleFigure` (`components/blog/`) | a diagram inside an article: boxes of text joined by arrows, never a picture. Draw another one with the boxes and arrows it has |

Look for a second use before you make a new shared part. A part used once stays in the file that uses it.

## A new component

- A server component, unless it holds state or moves; then only that piece is `"use client"`.
- Its markup is its final frame: complete and visible with no script and with reduced motion.
- It works in both themes, from 320px, and with a text half again as long.
- When it is on the home page and on others, it takes `home` (true by default) and turns `#faq` into `/#faq` without it.
- It has a hover, a focus and, if it can be off, a disabled state. Hover answers in 0.3s and changes what is there: a
  link's words go from `muted` to `fg`, a card's ground from `bg-tile` to `bg-bg`, its arrow's circle fills with ink.
  The focus ring is global: leave it alone. What is chosen or open is filled with ink (`bg-inverse text-on-inverse`), as
  the FAQ's open button is, and says so (`aria-current`, `aria-expanded`).
- A card is one link or holds links, never both.
- Controls are real `<a>` and `<button>`, 24px or more each way.
- It adds no request it can do without: a link to a page of the site has `prefetch={false}`, and a small SVG is written
  into the page ("Requests" in `docs/agents/workflow.md`).
- A comment says what the part is for and what is not obvious in it. It does not repeat the code.

## Motion

`PageMotion` (every page but the home page) and `Choreography` (the home page) read attributes in the markup:

| Attribute | What it does | Put it on |
| --- | --- | --- |
| `data-reveal` | fades up as it scrolls in, neighbours one after the other | each card or block, never the grid. `Card` and `SectionHead` have it |
| `data-split` | a heading's lines rise out of a mask | headings. `SectionHead` has it |
| `data-sheet` | a graphite section opens to full width | `Section` sets it |

Outside the home page nothing on the first screen moves or waits for a script: whoever comes to read, reads at once.
`PageMotion` looks at the page once, when it opens, so what a click brings in later is simply there. Never animate an
element that has one of these attributes: two animations fight over it. Move something inside it.

A component that moves by itself uses `useGSAP` with a scope, `EASE`, `DUR` and `STAGGER` from `src/lib/gsap.ts`, a
`gsap.matchMedia()` branch for `(prefers-reduced-motion: no-preference)`, and loops only while on screen. The router
keeps the last pages for the Back button and runs their scripts again: what a script hides, its clean-up shows. Read
`docs/agents/motion.md` first: its list of pitfalls is long because each one happened.

## Traps

- **`display` and `mono-label` beat Tailwind classes.** They are plain CSS outside the layers, so `mono-label
  text-[10px]` stays 11px and `display tracking-[…]` or `font-semibold` changes nothing. The home page still has a few
  of these dead classes; do not copy them.
- **`data-theme` changes what the roles mean, not the colour already inherited.** A graphite box inside a light page
  needs `bg-bg text-fg` too, or its text stays dark. (`Section` does this.)
- **`main` clips what is too wide.** A drawing or a mock-up with a fixed width is cut off, not scrolled, which is easy to
  miss (`check:layout` finds it): the grid needs `grid-cols-1` on a phone and the drawing `h-auto max-w-full`.
- **Ids of the home page** (`#faq`, `#join`, `#how-it-works`) do not exist elsewhere: link to `/#faq`.
- **The nav floats over the first 82px.** `Section first` clears it, and so does a link to a section's `id`. A link to a
  heading does not, except in `prose-nimzo`: give that heading `scroll-mt-[110px]`.
- **`SectionHead` splits its props**: `className` goes to the block, `id` to the heading.
- **A mock-up is drawn 676px wide and scaled by a script.** In a narrower box it is cut off until the script runs: give
  it its full width on a desktop, in the drawing's shape (`aspect-[676/626]`).

## Check it, then look at it

```bash
npm run check          # lint and build
npm run check:design   # this file, measured: sizes, colours, accents, frame, names, first screen, Back button, <head>
npm run check:layout   # no sideways scroll or cut-off content from 320 to 1920px, no errors
```

While you work, check one page on the server you have running; both checks take the same two variables:
`ORIGIN=http://localhost:3000 PATHS=/security npm run check:design`.

The checks know whether a page is made of the right things, not whether it is good. Look at it beside the home page, at
1440×900 and 390px; scroll in from above and back out; hover and press Tab; turn on reduced motion. Would a visitor
coming from the home page notice that someone else made this one?

When a decision changed, update the doc that records it in the same commit. Pushing to `main` deploys the site: that is
the owner's call.

Exact measurements of every section, of the contrast and of the breakpoints:
[references/home-page.md](references/home-page.md). Read it when you build something the parts do not cover.
