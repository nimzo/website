# Product mock-ups

The app screens on the page (the hero window and the five "How it works" stations) show the real Nimzo interface
with made-up but realistic data. They exist to create empathy for a real use case, so they must stay believable,
consistent with each other, and true to the product.

## The story

One example workspace, followed through the whole page:

- Company **Korva** (illustrative). Repository `korva/infra`. Pull request **#1287 "Add invoice export bucket"**,
  opened by **Claude Code** for Maya Chen, on the `billing` stack, 16 policies.
- The policy in focus is **"S3 buckets are not public" (KV-S3-01, Blocks merge)**, drafted from Korva's review
  comments and handbook.
- Station 01, Intention: a toast "Claude Code opened pull request #1287 on korva/infra" turns into the pull request
  thread, with the scan and the policy evaluation running.
- Station 02, Rules: Korva's rules turn over as a stack; each shows its severity, source and the ask.
- Station 03, Verdict: the same policy evaluated twice. Run #1 (`7c2e1f4`, `acl = "public-read"`) and Run #2
  (`9b81d0c`, `acl = "authenticated-read"`): different values, same reason, same verdict.
- Station 04, Fix: the fix for KV-S3-01 types itself out (`acl = "private"`, public ACLs blocked), is accepted and
  committed (`a41c9e2`), and Run #3 re-checks it: KV-S3-01 passes.
- Station 05, Production: Resolved. All 16 policies pass; #1287 is merged into main and applied to `billing/prod`
  by Korva's pipeline. Findings: 3 of 3 resolved, fixed in `a41c9e2`.
- Known gap: station 05 lists three findings fixed in `a41c9e2`, while station 04 shows the fix for KV-S3-01 only.
  Ask the design owner before "fixing" either side.

## Rules

- **Change words only.** Each status in the app (Blocked, Needs confirmation, Passed, Warned, Fixed, …) is a design
  system variant with its own icon and colour. Never swap a status icon, chip or colour by hand to make the story
  fit. If a row's state must change, use the matching variant from the Figma file, or list the change for the
  design owner.
- A card's header is always a policy (its name and ID), never a summary such as "Fixes both blockers".
- Keep data short and plausible: no lorem ipsum, no walls of text, nothing that reads as a real customer.
- Build mock-ups from the Figma frame "C2 - Realistic story" (`115:5576`), using the exported icons in
  `public/mocks/icons/`, by file name: `src={mockIcon("box")}`, never the file's address (see "Requests" in
  [workflow.md](workflow.md)). Use the exact sizes and colours from the frame.

## How a mock-up is built

- One component per station in `src/components/mocks/`: `IntentionMock`, `RulesMock`, `VerdictMock`, `FixMock`,
  `ProductionMock`. The fifth is wired in `FastLane.tsx` through each station's `mock` field.
- Drawn on a 676×626 canvas and scaled to the card with `fitCanvas()`; played and reset with `bindStation(el, index,
  timeline)` (see [motion.md](motion.md)).
- The markup is the final frame. The script sets the start state and plays the sequence; reduced motion shows the
  final frame.
- Mock-ups are `aria-hidden`; the box around them is an image to a screen reader, named by the station's `alt` text in
  `FastLane.tsx`, which describes what the mock-up shows. Update it when the content changes: it is not visible on
  the page, so nothing else will tell you it is out of date.

`public/shots/*.webp` are 2× exports of the same screens from Figma (the hero window, the bento rule card's older
version, and still fallbacks). Re-export them from Figma rather than editing them.
