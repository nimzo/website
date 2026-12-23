# Motion

The page should feel calm and high-end: things arrive with a long soft landing, leave faster than they came, and
loops are slow and only run while on screen. Every motion must be readable; if it finishes before the eye gets
there, it is not doing its job.

## The system

- **Libraries:** GSAP 3 (ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, `@gsap/react`'s `useGSAP`) and Lenis
  for smooth scrolling, driven by GSAP's ticker. Register plugins only in `src/lib/gsap.ts` and import `gsap`,
  `ScrollTrigger`, `EASE`, `DUR` and `STAGGER` from there.
- **Eases** (`EASE` in `src/lib/gsap.ts`), one per kind of motion:

  | Ease | Curve | For |
  | --- | --- | --- |
  | `enter` | `cubic-bezier(0.32, 0.72, 0, 1)` | things arriving: reveals, cards, slide-ins |
  | `expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | big type, the page intro, short pops of content |
  | `leave` | `cubic-bezier(0.55, 0, 0.85, 0.35)` | things going away; always shorter than the enter |
  | `swap` | `cubic-bezier(0.65, 0, 0.35, 1)` | in-place changes: accordion, switches moving |
  | `pop` | `back.out(1.5)` | small badges and checks landing |
  | `drift` | `sine.inOut` | idle loops |
  | scrub | `none` | anything tied to the scroll (Lenis smooths it) |

- **Durations** (`DUR`): micro 0.25, leave 0.4, short 0.55, base 0.9, long 1.25, intro 1.4 seconds. Stagger
  (`STAGGER`) 0.05 / 0.08 / 0.12.
- `expo` front-loads almost all of its movement into the first 20% of the time. Do not use it for an entrance the
  viewer is meant to watch (a drawing being drawn, a card sliding in); use `enter` or `power2.inOut` with a longer
  duration. This was a real bug: the bento entrances finished while their cards were still fading in.

## Where motion lives

- **What every page shares:** `src/components/motion/PageMotion.tsx`. One function per behaviour: the reveals, the
  headings' lines, the graphite section opening, the closing card, the nav.
- **The home page's own scenes:** `src/components/motion/Choreography.tsx`. It calls the shared functions and adds the
  intro, the statement, the orange lane and the stage.
- **Every other page** gets the shared functions from the `PageMotion` component, which `PageShell` adds. There is one
  difference with the home page: whatever is on the first screen when the page opens is left alone. Whoever comes to
  read an article reads at once; only what is further down is hidden, then shown as it scrolls in.
- Sections only carry `data-*` hooks (`data-reveal`, `data-split`, `data-words-scrub`, `data-sheet`, `data-deck`, …).
  Read the two files before adding anything; most behaviours already have a hook.
- **Self-contained animations** (mock-ups, drawings) live in their own component with `useGSAP` and clean up after
  themselves.

## What moves, and the rules each one depends on

- **Page intro:** nav drops in, the headline lines rise out of a mask, then the lead, button, meta line, drawing,
  chips and product window, in sequence.
- **Reveals:** `[data-reveal]` elements fade up as they enter (`ScrollTrigger.batch`, start `top 88%`) and leave
  quickly when you scroll back above them. `[data-split]` headings rise line by line.
  - They are hidden by opacity, never by `visibility`, so what has not scrolled in yet can still be reached with Tab and
    found with the browser's search. Something Tab moves into shows at once (`[data-reveal]:focus-within`).
  - After a jump down the page (a reload, a link to a section, a resize that builds the motion again) only what is on
    the screen takes its turn. Until 23 December 2026 it waited behind everything above it: at the end of the home page,
    up to three seconds.
  - Each line rises out of a mask 0.15em wider than the line on both sides (`.split-line-mask`). A mask as wide as the
    line cuts the letters that lean out of it: the last "g" of "running", in the closing card, had lost its ear until
    23 December 2026.
- **Statement:** read out word by word with the scroll (`[data-words-scrub]`), in reading order across its three
  lines. The split words are kept `display: inline` (only their opacity moves), so the text wraps exactly as it does
  unsplit. Do not let them be inline blocks again: a line can break between any two inline blocks, and a comma that
  follows the accent then starts a line by itself at some widths (352, 616, 788, 1100 and 1380px on 15 December
  2026).
- **Hero drawing (`LaneAnimated`):** a line of four steps that work at the same time; then the belt moves every
  block one slot on, and it starts again.
  1. A request card lands on one of three docks (a ticketing system, the IDE, a chat). The dock's sign turns black
     and its icon white (the product owner's choice of 23 December 2026; the icon was orange until then), and its
     name and icon light up on the "Request captured" chip. The card slides to the middle dock.
  2. On the build pad the card rises into a block while three lines of code are drawn on it.
  3. Under the gate a beam of light reads the block from top to bottom, and the gate gives its verdict. The gate's
     chip ("Deterministic policy check") says it in words: the verdict's name lights and its tile lands like a
     stamp.
     - A compliant block: the gate turns green and a check badge comes up ("Passed").
     - A block that breaks a rule is rejected: the gate turns red, the block is knocked back and a cross on red
       comes up ("Rejected"). The rest of the line waits, so the rejection is the only thing moving. Then the
       block is fixed where it stands ("Auto-fixed"): the gate goes back to orange, the block turns orange, and
       the cross turns over into a wrench that works while the block's three lines of code are rubbed out and
       written again. The beam reads the block a second time, the gate turns green and the wrench turns over into
       the check ("Passed"): a fix goes through the same gate as everything else.

     Every other new block breaks a rule, so a rejection comes round about every eight seconds. A rejection
     stays 1.4s and a fix 1.5s (`REJECTED`, `FIXING`; about 1.1s each at the loop's speed): long enough to read
     the word on the chip, so do not shorten them. The gate stays green until the belt moves: a cleared block
     leaves through a green gate, which goes back to orange as the next block rides in.
  4. A cleared block is lifted through the production frame, the block that was there fades away, the check
     becomes a cloud and the next cloud's name lights on the "Deployed" chip.

  Starts at once (people scroll fast) and only runs while on screen; the hovering badges pause with it. The still
  frame (reduced motion, no JavaScript) shows one block at each step: a request on a dock, generated code, a block
  under its wrench at the gate (whose chip says "Auto-fixed"), a cleared block, a deployed block. When it starts
  to move, the gate first finishes that fix and then rejects the next block, so both are seen within eight
  seconds of the page loading. The chips are the hero's (`Hero.tsx`); the drawing finds them through `data-lane-*`
  attributes inside `[data-hero-stage]` and changes only their opacity, and the scale of a verdict's tile as it
  lands. The request chip and the "Deployed" chip breathe (`data-float="chip"`, in Choreography); the gate's chip
  stays still, or its leader would come apart from it.
  A `fromTo` or a `set` placed later in one of its timelines needs `immediateRender: false` (or a callback), or
  GSAP shows its start state the moment the round is built.
- **Orange lane:** one line on the left guide from node 00 (statement) to the "How it works" stage, where the
  stage's own rail takes over (`placeLane()` measures the start and end nodes).
- **How it works, desktop (≥1280px, motion allowed):** a full-screen pinned stage, one card per screen of scroll.
  The active node always sits mid-screen level with the card; the nodes slide up under a line filled to the middle,
  and a node lights when it reaches the line's end (read from the nodes' real position, not from rounded scroll
  progress). The card being read lifts away (tips back, shrinks, fades) and the next one rises. There is no scroll
  lock; the user removed it on purpose.
  - The stage is pulled up under its heading and the slack below the last card is removed (`fitDeck` in
    Choreography, re-measured on every refresh), so the first card sits 56px under the heading and the section ends
    at its own padding under card 05.
  - The pin trigger has `refreshPriority: 1`, and `ScrollTrigger.sort()` runs before the first refresh, so triggers
    below the stage account for its pinned scroll length.
  - Each station's mock-up plays when its station becomes active: the stage dispatches `station:active` on
    `[data-deck]`; `bindStation()` in `src/components/mocks/fit.ts` restarts the mock-up or resets it. Elsewhere
    (phone, reduced space) mock-ups play when their card scrolls into view.
- **Light to dark:** the graphite section opens from an inset to full width as it arrives and closes as it leaves.
- **Bento:** each card plays its part when it arrives (`top 82%` plus 0.6s, so the card has faded in first; cards
  in one row start together). Drawings are drawn (floor lines first, then each part drawn while it drops into
  place, then faces fill in) and then loop only while visible: switches cycle Check only, Warn, Block with the
  matching chip lit; an orange scan reads the audit sheet row by row; the gate takes a block in, turns it orange and
  sends it out with a check; the three slabs close into one and open again. The rule card slides in from the corner
  and the access card from the bottom, and both stay.
- **FAQ:** accordion height animates with `swap`; opening is longer and softer than closing, and with reduced motion
  it changes at once. A closed answer is `hidden="until-found"`, so find-in-page still finds it and opens it.
- **Closing card:** rises into place while its orange light comes up from below.
- **Nav:** hides while scrolling down, returns on the way up, on the home page and in blog articles (it stays on
  the blog index and the 404 page). It stays for the first 320px of the page, leaves in `DUR.leave` with
  `EASE.leave` and returns in `DUR.short` with `EASE.enter`. It travels 230% of its height, so its shadow leaves the
  screen with it. Tabbing into a hidden nav brings it back. One function does it everywhere, `hideNavOnScroll` in
  `PageMotion.tsx`: Choreography calls it on the home page, the `PageMotion` component in articles (`<PageShell
  navHides>`). It follows the page's own scroll events and reads the page's range each time (see the pitfall below).
- **Resources menu:** the panel fades in and rises 6px (0.3s, `--ease-out-soft`) and leaves in 0.2s
  (`--ease-in-soft`, the CSS twin of `EASE.leave`); the caret turns over. A mouse opens it after 60ms of hover and
  it closes 160ms after the mouse leaves, so crossing to the panel never drops it. Scrolling closes it.

- **Waitlist form:** the dialog fades in and rises 8px (0.3s, `--ease-out-soft`) while the page behind dims, and
  leaves in 0.2s (`--ease-in-soft`): the Resources menu's motion. It is CSS on the dialog (`dialog.sheet` in
  `globals.css`), because a native dialog enters and leaves the top layer by itself. Safari and Firefox cannot keep
  a closing dialog on top while it fades, so there it closes at once. Lenis is stopped while it is open and started
  when it closes; the form scrolls natively inside it (`data-lenis-prevent`).

## Pitfalls already hit

- GSAP clears CSS `translate`, `rotate` and `scale` properties when it animates transforms. Centre things with flex
  or position, not with a CSS `translate` that GSAP will also animate.
- `[data-card]` is reserved for the stage's station cards; do not reuse the attribute inside a mock-up.
- A pinned element's margins move to its pin spacer; set them before the pin is measured (on `refreshInit`).
- Lenis owns scrolling: to scroll in code use `getLenis()` from `src/lib/lenis.ts`, never `window.scrollTo` with
  smooth behaviour.
- Fonts change line breaks: SplitText runs after `document.fonts.ready`, then `ScrollTrigger.refresh()`.
- A link from another page to `/#section` arrives before the deck's pin spacing exists, so the browser's own jump
  lands screens short of anything below the deck. `SmoothScroll` lands on the section again each time the page
  height changes, until the reader scrolls (not on reload or back/forward, which restore the reader's place).
- Loops must stop when off screen (`onToggle`) and reset cleanly when replayed.
- What a script hides, its clean-up shows by hand (`revealOnScroll` returns the function that does). GSAP 3.15 undoes a
  `matchMedia` branch inside `useGSAP` twice, and the second time leaves a staggered tween at its start, which here is
  hidden. The router keeps the last pages for the Back button, so on the way back the blocks above the screen were
  invisible, among them "Read next" and the closing card's button (found on 23 December 2026). `npm run check:design`
  now leaves every page and comes back to it.
- Those kept pages stay in the document with `display: none`, and a selector finds their elements too. They have no
  size: that is how `PageMotion` leaves them out.
- A `clip-path` tween is given both of its ends (`fromTo`). GSAP pairs the numbers of the two values one by one, and the
  browser shortens the value it is asked for to `inset(0% round 40px)`: the graphite section's corners went square the
  moment it began to close, until 23 December 2026.
- A ScrollTrigger with `end: "max"` measures the end of the page once, and does nothing beyond that point, so it
  goes wrong wherever the page is longer than the measure. The first FAQ answer opens after the page loads and adds
  about 150px. The nav used such a trigger: at the end of the home page it stayed hidden for the first 230px or
  more of a scroll up, and in an article reached with the Back button it stayed hidden half-way down the page.
  Anything that must follow the scroll everywhere reads the range when it needs it (`hideNavOnScroll` does), or
  refreshes after the page has changed height.

## Reduced motion

With `prefers-reduced-motion: reduce`: no smooth scroll, no scrub, no pin, every element visible, the lane drawn in
full, drawings and mock-ups show their final still frame, the nav stays in place, and the waitlist form and its
dimming appear at once. The markup of every animated component is its final frame, and the script hides and plays
it; keep it that way so no-JS and reduced motion both show everything. CSS loops (the mock-ups' spinners and shimmering
rows) stop too: `globals.css` shortens every CSS animation to nothing and lets it run once. Shortening alone left 17 of
them turning, faster, until 23 December 2026.

Paper does not move either: a page is printed in its last frame, whatever had scrolled in (`@media print` in
`globals.css`, see "On paper" in [design.md](design.md)). A new hook that hides something goes in that rule.

The motion branch in Choreography is a `gsap.matchMedia()` with two conditions (`motion` and `wide`), and such a
branch runs when either one matches, so it returns at once when `motion` is false. Without that check, reduced motion
at 1280px and wider still pinned the stage and hid the nav.

## How to check motion

Run it and watch it: scroll in from above, scroll back out, at 1440×900 and at a taller screen (1866×1300), and on a
phone width. For anything subtle, record frames with Playwright (`playwright-core` is installed) and look at them in
sequence; a single screenshot hides timing problems. Playwright can drive the page's clock by hand
(`page.clock.install()`, `pauseAt()` before the page loads, then `runFor(ms)` between pictures), so each frame is
taken at an exact time whatever the machine's speed. A screenshot taken while the page is still scrolling can have a
strip of the page's ground at the top; no frame Chrome draws for a visitor has it, so let the scroll settle first.
