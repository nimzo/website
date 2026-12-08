# Illustrations

The isometric line drawings (hero lane, station headers, bento) are computed, not drawn by hand. They match the
`Illo/*` components in the Figma file.

## Style

High-tech and holographic, not toy-like. Sharp corners, thin floating plates, see-through faces with faint hidden
edges, grid floors with corner brackets, projection lines, and one glowing orange part per drawing. Solid lines in
a few weights; no dots, no dashes, no rounded "Lego" blocks. Colours come from the `--illo-*` tokens, so drawings
follow the section's theme.

## Files

- `scripts/illo-geometry.cjs`: the geometry. Isometric projection `P(x, y, z)`, and helpers `box`, `floor`, `line`,
  `seg`, `face`, `disc`, `check`, `packet`. `FIGS` holds every static drawing.
- `scripts/gen-illos.cjs` writes `src/components/illos/data.ts` (static drawings, rendered by `<Illo name width />`).
- `scripts/gen-lane.cjs` writes `lane-data.ts`: the hero lane split into layers so blocks can move
  (`LaneAnimated.tsx`).
- `scripts/gen-bento.cjs` writes `bento-data.ts`: the four bento drawings split into parts, with orange copies of
  parts that change colour (`BentoIllo.tsx`).
- `npm run illos` runs all three. Never edit the generated `*-data.ts` / `data.ts` files by hand.

## Changing a drawing

1. Edit the geometry in the script (keep each drawing's frame size; the generator throws if a drawing does not fit).
2. Run `npm run illos` and check the diff is what you meant.
3. Look at it in the page in both themes, and in motion if it is animated.
4. If the drawing exists in Figma, update the matching `Illo/*` component too, or tell the design owner.

Strokes keep their weight at any size (`vector-effect: non-scaling-stroke` on `.illo path`). An animated drawing's
moving parts must each be their own layer; move them along the isometric axes with the `unit` vectors the
generators export.
