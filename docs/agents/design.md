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

## Components to reuse

- `PrimaryButton` (orange pill with an arrow well; `onDark` gives a white label and a black well with a white arrow,
  used in the nav and the hero), `Eyebrow`, `Frame`, `Guides`, `Logo` in `src/components/ui/primitives.tsx`.
- `Nav` and `Footer` take `home={false}` on every other page (the blog and the 404, through `BlogShell`): their
  section links become `/#how-it-works`, `/#faq` and `/#join`, back to the home page in a new tab, and the footer
  drops its reveal. A bare `#faq` there would point at the current page (an article has its own `#faq`).
- The nav's Resources menu (`ResourcesMenu`): a 340px paper card below the pill (`rounded-2xl`, hairline border,
  soft shadow), rows of an orange Phosphor Light icon and a label. Blog first, then a hairline, the "Compare" mono
  label and the "Nimzo vs …" articles (`git-diff` icon). It exists from 768px, where the nav links show.
- `Icon` (Phosphor Light paths) in `src/components/ui/Icon.tsx`. Brand marks come from `simple-icons`.
- Icons in app mock-ups are the exported Figma SVGs in `public/mocks/icons/`.

## Links

Every link that leaves the page opens in a new tab, on every page, so the page the reader is on stays open: the nav
and its Resources menu, the footer, the buttons, the article cards, the "↩ Blog" breadcrumb, and the links inside
articles (to other articles and to other sites). A link to a section of the page it is on scrolls there in place:
the nav, hero and footer links on the home page (`#how-it-works`, `#faq`, `#join`, `#top`) and "In this article".

- Put `newTab(href)` from `src/lib/links.ts` on every `<a>` and `<Link>`: `<a href={href} {...newTab(href)}>`. It
  adds nothing to a `#section` link. `PrimaryButton` does it itself.
- Links in article markdown get it when the article is rendered (`newTabLinks`); nothing is written in the markdown.
- A `<Link>` that opens a new tab takes `prefetch={false}`: a new tab cannot use a prefetched page.
- Links to other sites also send no referrer (`rel="noopener noreferrer"`); links within the site keep it.

## Responsive

Check every visual change at 390px, 768px, 1280px and 1440px at least, and run `npm run check:layout`. Mock-ups are
drawn on a 676×626 canvas and scaled to their card (`fitCanvas` in `src/components/mocks/fit.ts`), so they never
reflow; their card must keep that aspect or crop them deliberately.

## Blog article page

`src/app/blog/[slug]/page.tsx`, modelled on the Infisical blog's article layout, in this site's tokens and type.

- **Header:** "↩ Blog" breadcrumb, the title (`display`), then a byline (avatar, author, date, reading time); no
  description under the title (it stays in the meta tags, structured data and feeds). Centred over the reading column.
- **From 1280px (`xl`), three columns:** a 680px reading column between two sticky rails (`minmax(220px, 1fr)`,
  at most 240px). Left: "In this article", the h2 sections with the one being read marked by an orange left border
  (`ArticleToc`). Right: the call-to-action card (`ArticleCta`, the closing card's words) and the share links (X,
  LinkedIn, Hacker News). At 1280px the reading column narrows to about 536px so the rails fit.
- **Below 1280px:** one column; no rails, no call-to-action card; the share links follow the article. The grid is
  `grid-cols-1` so long code lines scroll inside their block instead of widening the column (the page clips sideways
  overflow, so a too-wide column would be cut off, not scrolled).
- **End of the article:** the FAQ (h2 "FAQ", the landing page's accordion), then the author card (`AuthorCard`; for
  "Nimzo team" the avatar is the Nimzo mark).
- **Read next:** a band across the page section, ruled by two hairlines 40px apart (`inset-x-0`), a mono label with
  an orange tick, and three related articles as cards (`PostCards`: bordered, square-cornered cards with a 16px gap,
  20px from 1024px; 3, 2 or 1 columns; date, title, author). The blog index lists every article with the same cards.
- Tables in articles: cells wrap between words only (never inside a word), the first column (row labels) stays on
  one line, and a table wider than the reading column scrolls sideways inside its own box. Up to 640px the labels
  wrap between words (at least 7.5rem wide) and the other columns keep at least 10.5rem, so a comparison scrolls
  sideways instead of shrinking to a word or two per line.
- Share icons: X and Y Combinator come from `simple-icons`; LinkedIn is not in `simple-icons`, so `ShareLinks.tsx`
  carries Phosphor's LinkedinLogo path (fill weight, MIT).
