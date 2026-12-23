# Illustrations

The isometric line drawings (hero lane, station headers, bento, and the first card of the blog index, which reuses
them) are computed, not drawn by hand. They match the `Illo/*` components in the Figma file.

## Style

High-tech and holographic, not toy-like. Sharp corners, thin floating plates, see-through faces with faint hidden
edges, grid floors with corner brackets, projection lines, and one glowing orange part per drawing. Solid lines in
a few weights; no dots, no dashes, no rounded "Lego" blocks. Colours come from the `--illo-*` tokens, so drawings
follow the section's theme.

## Files

- `scripts/illo-geometry.cjs`: the geometry. Isometric projection `P(x, y, z)`, and helpers `box`, `slab` (a low
  opaque plate with a right-angled outline, such as the hero's T-shaped track), `floor`, `line`, `seg`, `face`,
  `disc`, `check`, `packet`. `FIGS` holds every static drawing.
- `scripts/gen-illos.cjs` writes `src/components/illos/data.ts` (static drawings, rendered by `<Illo name width />`).
- `scripts/gen-lane.cjs` writes `lane-data.ts`: the hero lane split into layers so its parts can move
  (`LaneAnimated.tsx`). See "The hero lane" below.
- `scripts/gen-bento.cjs` writes `bento-data.ts`: the four bento drawings split into parts, with orange copies of
  parts that change colour (`BentoIllo.tsx`).
- `npm run illos` runs all three. Never edit the generated `*-data.ts` / `data.ts` files by hand.

## Changing a drawing

1. Edit the geometry in the script (keep each drawing's frame size; the generator throws if a drawing does not fit).
   The hero lane is the one drawing whose frame may grow: see "The hero lane" below.
2. Run `npm run illos` and check the diff is what you meant.
3. Look at it in the page in both themes, and in motion if it is animated.
4. If the drawing exists in Figma, update the matching `Illo/*` component too, or tell the design owner.

Strokes keep their weight at any size (`vector-effect: non-scaling-stroke` on `.illo path`). An animated drawing's
moving parts must each be their own layer; move them along the isometric axes with the `unit` vectors the
generators export.

## The hero lane

- The track is a T: a crossbar with three docks (requests arrive there) feeding a straight belt with four slots,
  the build pad, the gate, cleared, and the lift under the production frame, a thin plate with a hole that floats
  above the belt's end. The generator exports where each of them is (`dock`, `slots`, `lift`), so the component
  holds no coordinates.
- One block is drawn once, in parts (sides, top, edges, the request written on it, the code written on it, its
  orange copy and that copy's code, its green spot), and the component draws it six times. A request card is the
  same block pushed down by its own height and cut off at the track (`rise`, `clip`), which is how a card rises
  into a block. The orange copy's code is a layer of its own (`packetHeldCode`) so its lines can be rubbed out and
  written again while the block is fixed.
- The gate's scan plane exists in three colours, each with its outline: orange while it reads (`scanOrange`), green
  when it lets a block through (`scanGreen`), red when it rejects one (`scanRed`). The component cross-fades them.
  Red is the theme's `block` role (`--block`), which `IlloPaths` knows as an ink and as a fill. `scanBeam` is the
  line of light that reads a block: it is drawn at the top of the plane, and the generator exports how far down it
  travels (`beam`).
- Static parts are split by depth: `back` is drawn under the blocks, `front` (near post, lintel) and `frameFront`
  (the frame's near bars) over them, so a block passes behind the lintel and comes up inside the frame.
- The floor is sized from the track. `PAD` in `gen-lane.cjs` says how far the plate reaches past it: behind the
  crossbar, where the signs stand (`back`), beyond the crossbar's two ends (`side`) and past the belt's end (`end`).
  The product owner asked for more padding on 22 December 2026; before that the crossbar almost touched the plate's
  edges. The grid's lines stay where the Figma frame has them.
- This drawing's frame may grow, and a wider floor needs it to. The hero does not place the drawing by its frame's
  corner but by its scale and by the gate's corner (`UNIT` and `GATE` in `Hero.tsx`), so the gate, its leader and
  the chips stay where they are whatever the frame's size. The stage does not grow, though: when the floor gets
  wider, lower `UNIT` by the same proportion, so the floor still starts just inside the stage's left edge and ends
  3% past its right edge. That is why the drawing is 6% smaller than the Figma frame's scale.
- The round signs behind the docks and the badges above the blocks (cross, wrench, check, cloud) are not generated:
  they face the viewer, so the component draws them, with Phosphor Bold icons (Light does not read at 7 to 15px).
- **Figma is behind.** The docks, their signs, the build pad and the production frame were added in code on 22
  December 2026, when the product owner asked for the drawing to show requests coming in and code going to
  production; the gate's red state, its beam and the cross badge the same day, when the owner asked for it to show
  code being rejected and fixed; and the wider floor the same day again. The `Illo/lane` component in Figma (frame
  `47:10773`) still shows the earlier drawing, a straight belt with five blocks. Until the design owner updates it,
  the code is the reference for this drawing.
