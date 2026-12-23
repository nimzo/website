# Design

## Source

Figma file "Nimzo.com" (`ehIJfBJlUor8ZlB5R7SpE9`). The page is option **C, "Fast lane, paper"** (frame `52:1144`).
The mock-up content lives in the duplicate **"C2 - Realistic story"** (frame `115:5576`). Design first, code second:
when a change is visual, check the Figma frame; if code and Figma disagree, ask which one wins.

## Tokens and themes

- All colours are CSS variables in `src/app/globals.css`, from the Figma variable collection "Site v3".
- A section picks a theme with `data-theme="paper"` (light) or `data-theme="graphite"` (dark). Components use role
  names only (`bg`, `card`, `sunken`, `fg`, `muted`, `subtle`, `line`, `accent`, `pass`, `block`, …), so the same
  component works in both. Add a role to both themes rather than hard-coding a colour.
- Accent orange `#e67445` is the only accent. Blacks and greys are neutral (Tailwind "neutral" family), never
  blue-tinted; the graphite theme is `#171717` / `#262626` / `#0a0a0a`.
- Section backgrounds: hero, bento, FAQ and closing are white; works-with, statement and footer use paper
  (`#f4efe8`); "How it works" is graphite. Bento cards are `#f7f6f4`.
- Contrast has not been audited yet, by decision during design. Do not change colours just to raise contrast
  without asking, but do not lower readability either.

## Type

- Geist (UI and headings), Geist Mono (small uppercase labels, `mono-label` class), Instrument Serif italic (one
  accent phrase per heading, via `<em>` inside `.display`). Loaded with `next/font` in `layout.tsx`.
- Headings use the `display` class (weight 500, tight tracking). Do not animate font weight.

## Layout

- Content sits in `<Frame>` (max 1440px, side padding 20 / 32 / 56 / 120px by breakpoint).
- `<Guides>` draws the blueprint hairlines: two verticals 72px in from the 1440 frame, and a top rule. Guides and the
  orange lane only show from 1280px (`xl`).
- Nothing may extend past its section horizontally. Full-bleed lines span their section (`inset-x-0`), never the
  viewport with `-100vw`. `html` has `overflow-x: clip` as a safety net, but fix the cause, don't rely on it.
- Breakpoints that change behaviour: 1280px with motion allowed turns "How it works" into the pinned stage (below
  that, or with reduced motion, it is a plain list of cards).
- The hero drawing sits in a stage with the Figma frame's 600 × 520 proportions, never wider than 600px. Everything
  on it is placed in percent of the stage: the drawing (`ILLO` in `Hero.tsx`), the three leaders (each put on a
  point the generator exports, `LANE.anchors`, with a line whose length follows the stage's width) and the three
  chips, which keep their size at every width.
  - The drawing is placed by its scale and by its gate (`UNIT` and `GATE` in `Hero.tsx`), not by a corner of its
    frame. Its floor starts just inside the stage's left edge and ends 3% past the right edge, into the page's
    margin; it must not reach further either way (the headline is on the left, a phone's edge on the right).
  - The gate's chip is the one dark chip, so the eye goes to it first. It sits at the end of the gate's leader,
    against the stage's right edge, and does not float.
  - On a stage of 512px or more the request chip sits beside it, on the left. A narrower stage (a phone, and the
    two-column hero on screens under about 1136px) has no room for both in a row: the two stack above the
    drawing, the request chip first on the left and the gate's chip under it on the right, and the stage is pulled
    up under them so the leader still meets the gate's chip (`TOP_CHIPS` in `Hero.tsx`).
  - The "Deployed" chip is pinned to the stage's right edge under the drawing; on a stage under 384px it sits in
    the bottom right corner, where it would otherwise hang below the stage.

  These arrangements follow the stage's own width (container queries on `[data-hero-stage]`), not the screen's.

## Components to reuse

- `PrimaryButton` (orange pill with an arrow well; `onDark` gives a white label and a black well with a white arrow,
  used in the nav and the hero; without `href` it is a real `<button>`, the form's submit), `Eyebrow`, `Frame`,
  `Guides`, `Logo` in `src/components/ui/primitives.tsx`.
- `JoinButton` in `src/components/waitlist/` for every "Join the waitlist" button: a `PrimaryButton` linking to
  `/#join`, which the waitlist dialog turns into "open the form" (it listens for clicks on any link to `/#join`,
  so a link in an article's text, `[join it here](/#join)`, opens the form too). Use it rather than a hand-made link:
  it also says which button was clicked, and falls back to the old link where the form is off.
- `Nav` and `Footer` take `home={false}` on every other page (the blog and the 404, through `BlogShell`): their
  section links become `/#how-it-works` and `/#faq`, back to the home page, and the footer drops its
  reveal and the "Example data on this page is illustrative." note (those pages show no example data). A bare `#faq` there would point at the current page (an article has its own `#faq`).
- The nav hides while the page scrolls down on the home page and in blog articles (`<BlogShell navHides>`, which
  gives `Nav` its `hides` prop); on the blog index and the 404 page it stays. See [motion.md](motion.md).
- The nav's Resources menu (`ResourcesMenu`): a 340px paper card below the pill (`rounded-2xl`, hairline border,
  soft shadow), rows of an orange Phosphor Light icon and a label. Blog first, then a hairline, the "Compare" mono
  label and the "Nimzo vs …" articles (`git-diff` icon). It exists from 768px, where the nav links show.
- `Icon` (Phosphor Light paths) in `src/components/ui/Icon.tsx`. Brand marks come from `simple-icons`.
- Icons in app mock-ups are the exported Figma SVGs in `public/mocks/icons/`.

## Links

A link opens in the same tab: the nav and its Resources menu, the footer, the buttons, the article cards, the
"↩ Blog" breadcrumb. Two exceptions:

- **Inside a blog article** (its text and its FAQ answers) every link that leaves the page opens in a new tab, so
  the reader keeps the article open: links to other articles, to the home page and to other sites. A `#section`
  link scrolls in place. `renderMarkdown` in `src/lib/posts.ts` adds this when the article is rendered
  (`newTabLinks`); nothing is written in the markdown.
- **A link to another site** opens in a new tab wherever it is: "Brainboard" in the footer and the share links.

A link to `/#join` is not a link in practice: it opens the waitlist form over the page, in an article too (see
"Waitlist form"). Asking for a new tab (Cmd or Ctrl-click) still opens the home page at its closing card.

New tabs for every link were tried on 10 December 2026 and taken back the same day. Do not widen this without
asking.

## Waitlist form

`src/components/waitlist/WaitlistDialog.tsx`. There is no Figma frame for it: it was built in code on 11 December
2026 from the tokens and components above. If a frame is drawn, the frame wins.

- A native `<dialog>`, one per page (mounted in `layout.tsx`), opened by every `JoinButton`. Up to 612px wide, 12px
  from the screen edges, never taller than the screen: the form scrolls inside it and the page behind does not move.
- The same double bezel as the closing card and the hero window: a `sunken` frame with a hairline border and 28px
  corners around a `card` panel with 22px corners. The page behind is dimmed (the warm shadow colour at 50%) and
  slightly blurred.
- Heading in `display` with one accent. Eight questions in one grid, two columns from 640px and one below; the last
  two (Cloud and "How you heard about Nimzo") take the whole row. Every question is required, so none is marked: one
  left empty says so under itself when the form is sent.
- A question with several answers (Cloud) is a row of boxes to tick (`.choice` in `globals.css`), not a list: each
  choice is the size and finish of a field, with a small square that fills with the accent and a tick when chosen,
  and an accent border around the choice. The choices share the row's width: four across where the form has two
  columns, two across on a phone (below about 330px the longer ones take a row each). Keep such a question to a
  handful of short choices.
- Fields (`.field` in `globals.css`): 44px high, `bg` fill, hairline border, 10px corners; `line-strong` border on
  hover, accent border and ring on focus, `block` border in error with the message under the field. Field text is
  16px, or iOS zooms the page on focus.
- The send button is `PrimaryButton` as a button, full width on a phone.
- After sending, the panel shows the confirmation in place: a `pass` check, a heading, one sentence and "Close".
- Closing: the cross, Escape, or a click on the dimmed page. What was typed is kept until the page reloads.

## Responsive

Check every visual change at 390px, 768px, 1280px and 1440px at least, and run `npm run check:layout`. A grid whose
children have a fixed width (a drawing, a mock-up, a long code line) needs `grid-cols-1` on a phone: without it the
one column is as wide as its widest child and runs off the screen, cut off rather than scrolled. The bento cards did
this under 398px until 23 December 2026. Mock-ups are
drawn on a 676×626 canvas and scaled to their card (`fitCanvas` in `src/components/mocks/fit.ts`), so they never
reflow; their card must keep that aspect or crop them deliberately.

## Blog article page

`src/app/blog/[slug]/page.tsx`, modelled on the Infisical blog's article layout, in this site's tokens and type.

- **Header:** "↩ Blog" breadcrumb, the title (`display`), then a byline (avatar, author, date, reading time); no
  description under the title (it stays in the meta tags, structured data and feeds). Centred over the reading column.
- **Floating nav:** slides away while the reader scrolls down and returns on the way up, as on the home page. The
  two rails keep their place (112px from the top) whether the nav is there or not, so nothing beside the text moves.
- **From 1280px (`xl`), three columns:** a 680px reading column between two sticky rails (`minmax(220px, 1fr)`,
  at most 240px). Left: "In this article", the h2 sections with the one being read marked by an orange left border
  (`ArticleToc`). Right: the call-to-action card (`ArticleCta`, the closing card's words) and the share links (X,
  LinkedIn, Hacker News). At 1280px the reading column narrows to about 536px so the rails fit.
- **Below 1280px:** one column; no rails, no call-to-action card; the share links follow the article. The grid is
  `grid-cols-1` so long code lines scroll inside their block instead of widening the column (the page clips sideways
  overflow, so a too-wide column would be cut off, not scrolled).
- **End of the article:** the FAQ (h2 "FAQ", the landing page's accordion), then the author card (`AuthorCard`: the
  avatar with the name centred beside it, no tagline). For "Nimzo team" the avatar, here and in the byline, is
  `nimzo-mark-light.svg`: the mark in the footer logo's colours, for light backgrounds.
- **Read next:** a band across the page section, ruled by two hairlines 40px apart (`inset-x-0`), a mono label with
  an orange tick, and three related articles as cards (`PostCards`: bordered cards with `rounded-2xl` corners and a 16px gap,
  20px from 1024px; 3, 2 or 1 columns; date, title, author). The blog index lists every article with the same cards.
- Tables in articles: cells wrap between words only (never inside a word), the first column (row labels) stays on
  one line, and a table wider than the reading column scrolls sideways inside its own box. Up to 640px the labels
  wrap between words (at least 7.5rem wide) and the other columns keep at least 10.5rem, so a comparison scrolls
  sideways instead of shrinking to a word or two per line.
- Share icons: X and Y Combinator come from `simple-icons`; LinkedIn is not in `simple-icons`, so `ShareLinks.tsx`
  carries Phosphor's LinkedinLogo path (fill weight, MIT).
