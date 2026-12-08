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
- `Icon` (Phosphor Light paths) in `src/components/ui/Icon.tsx`. Brand marks come from `simple-icons`.
- Icons in app mock-ups are the exported Figma SVGs in `public/mocks/icons/`.

## Responsive

Check every visual change at 390px, 768px, 1280px and 1440px at least, and run `npm run check:layout`. Mock-ups are
drawn on a 676×626 canvas and scaled to their card (`fitCanvas` in `src/components/mocks/fit.ts`), so they never
reflow; their card must keep that aspect or crop them deliberately.
