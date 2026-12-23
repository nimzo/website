# The home page, measured

Measured in the browser on 23 December 2026, at 390, 640, 768, 1024, 1280 and 1440px. Read this when you build something
the shared parts do not cover, or to check that they still match. The code is the reference: a value that has moved
there is out of date here.

- [Page](#page)
- [Sections, in order](#sections-in-order)
- [Type](#type)
- [Surfaces](#surfaces)
- [Contrast](#contrast)
- [Motion](#motion)
- [Drawings](#drawings)

## Page

| | Under 640px | From 640px | From 1024px | From 1280px |
| --- | --- | --- | --- | --- |
| Side margin (`Frame`) | 20 | 32 | 56 | 120 |
| Section, above and below | 96 | 96 | 96 | 150 |
| First section, above | 104 | 146 | 146 | 146 |
| Guides and orange lane | no | no | no | yes |

The frame is 1440px at most, so the content is 1200px at most. The nav's pill is 58px high, 16px from the top on a phone
and 24px from 640px; its links show from 768px.

## Sections, in order

| Section | Ground | Above / below, phone | Above / below, from 1280px | Inside |
| --- | --- | --- | --- | --- |
| `Hero` | white, no top rule | 104 / 80 | 146 / 112 | words and drawing side by side from 1024px, then the product window |
| `WorksWith` | paper | 34 / 34 | 34 / 34 | a mono label and a row of logos |
| `Statement` | paper | 112 / 112 | 168 / 168 | a mono label (240px column) beside the statement, 940px wide at most |
| `FastLane` | graphite, corners 28 then 40 | 96 / 96 | 150 / 150 | heading at 64, then the stage 56px below |
| `Bento` | white | 112 / 96 | 150 / 130 | heading, then six cards 64px below |
| `Faq` | white | 96 / 96 | 150 / 150 | heading in a 420px column, 96px from the list |
| `Closing` | white | 48 / 96 | 48 / 130 | the dark card in its double bezel |
| `Footer` | paper | 88 / 40 | 88 / 40 | |

A section opens with its eyebrow, its heading and, on a page's first section only, a lead, 24px apart.

## Type

Line height and tracking follow the size. All headings are weight 500.

| Role | Phone | From 640px | From 1280px | Line | Tracking |
| --- | --- | --- | --- | --- | --- |
| Page title, section heading (`display`) | 40 | 52 | 60 (64 on graphite) | 1 to 1.02 | -0.035em |
| Closing card heading (`display`) | 42 | 60 | 76 | 0.98 | -0.035em |
| Statement (`display`) | 30 | 38 | 46 | 1.18 | -0.035em |
| Station title (`display`) | 28 | 34 | 34 | 1.06 | -0.035em |
| Card title | 22 | 22 | 22 | 1.25 | -0.02em |
| FAQ question | 18 | 20 | 20 | 1.5 | -0.015em |
| Lead | 17 | 19 | 19 | 1.5 | 0 |
| Station text, FAQ answer | 16 | 16 | 16 | 1.5, 1.55 | 0 |
| Card text | 15 | 15 | 15 | 1.5 | 0 |
| Nav link, logo name | 14 | 14 | 14 | 1.5 | 0 |
| Chip title, small print | 13 | 13 | 13 | 1.3, 1.5 | 0 |
| Chip text | 12 | 12 | 12 | 1.33 | 0 |
| Label (`mono-label`) | 11 | 11 | 11 | 1.3 | 0.08em |

The accent (`.display em`) is Instrument Serif italic at 1.06 times the heading's size.

## Surfaces

| Surface | Corners | Padding | Ground, border, shadow |
| --- | --- | --- | --- |
| Card | 16 | 26 | `tile`, none, none |
| Hero window: frame, inner panel | 28, 21 (phone 20, 14) | 8 (phone 6) | `sunken` with a hairline; `0 40px 90px -8px rgb(41 26 13 / 0.18), 0 2px 6px rgb(41 26 13 / 0.11)` |
| Closing card: frame, inner panel | 44, 36 (phone 32, 26) | 8 (phone 6) | `sunken` with a hairline; `0 40px 90px -8px rgb(41 26 13 / 0.16)` |
| Stage card (`StageCard`): frame, inner panel | 30, 24 | 6 | graphite `card` with a hairline, `sunken` inside with two orange glows; `0 30px 60px -30px rgb(0 0 0 / 0.6)` |
| Dark panel in a card | 12 | 18 across | graphite `tile`; `0 -16px 28px -7px rgb(41 26 13 / 0.22)` |
| Hero chip | 14 | 10, 16 on the right | `card` with a hairline; `0 18px 40px -8px rgb(41 26 13 / 0.1), 0 2px 6px rgb(41 26 13 / 0.06)` |
| Bento chip | pill, 32 high | 11 and 13 | `sunken` with a hairline |
| Eyebrow | pill | 5, 10 and 12 | black, an orange dot, a white label |
| Button | pill, 40, 48 or 52 high | 20 left, 6 right | `accent`; the arrow sits in a round well of its own |
| Round button (FAQ, article cards) | 30 across | | `border-line-strong`; filled with ink when open or hovered |

On a light ground shadows are the warm brown of `--shadow-warm`, never grey or black; on graphite the stage card's is
black. They belong to objects that float (chips, windows, the closing card), not to cards.

## Contrast

WCAG asks for 4.5 to 1, and 3 to 1 for large text (24px, or 19px in bold).

| On | white | paper | tile |
| --- | --- | --- | --- |
| `muted` | 7.3 | 6.4 | 6.7 |
| `subtle` | 3.8 | 3.3 | 3.5 |
| `accent-ink` | 4.6 | 4.0 | 4.2 |
| `accent` | 3.0 | 2.6 | 2.8 |

On the orange button a dark label (`accent-on`) has 6.0, a white one 3.0. The white label belongs to the nav and the
hero (`onDark`), by the design owner's choice: use the dark one elsewhere.

## Motion

| What | How |
| --- | --- |
| Reveal | 36px up and from transparent, 0.9s `EASE.enter`, 0.08s between neighbours, when the top passes 88% of the screen; back out in 0.4s |
| Heading | lines rise out of a mask, 1.25s `EASE.expo`, 0.12s apart, at 86% |
| Graphite section | opens from 4.5% inset to full width with the scroll, from 1280px |
| Closing card | grows from 0.92 and rises 70px with the scroll |
| Hover | colours 0.3s; what moves (the button's arrow, the round button) 0.5s, `ease-out-soft` |

## Drawings

`<Illo name width />`, drawn in the section's theme. Widths on the home page: 143 to 170 in the stations, 275 to 306 in
the bento. Strokes keep their weight at every size. Choose by the picture, not by the name: `machine` is the gate, and
`verdict` is not.

| Name | The picture | On the home page |
| --- | --- | --- |
| `change` | an orange block arriving on a belt | station 01, a request |
| `rules` | sheets of rules standing on a plate, one of them orange | station 02, the rules |
| `machine` | an orange block inside a glass box, with parts coming out of it: the gate | station 03, the verdict, and the bento |
| `fix` | an orange block lifted over the hole it fits | station 04, the fix |
| `verdict` | a sheet stamped with a check | station 05, production |
| `modes` | a plate with three switches | the bento: Check only, Warn, Block |
| `audit` | a sheet with rows and boxes to tick | the bento |
| `stack` | three slabs that fit together | the bento |

`lane` is an older drawing of the whole line, used nowhere: the hero has its own (`LaneAnimated`). In the bento the
drawings move (`BentoIllo`), and they belong to its cards.
