// Builds src/components/illos/lane-data.ts: the hero lane drawing split into layers so its parts can move.
// The track, the gate and the blocks are David's edit of the hero drawing in Figma (frame 47:10773): opaque blocks,
// solid track with orange rails, a denser scan plane, opaque near post and lintel. The three request docks and their
// signs, the build pad, the production frame, the gate's red state and its beam were added in code on 22 December
// 2026 and are not in Figma yet (see docs/agents/illustrations.md).
// Run: node scripts/gen-lane.cjs
const fs = require('fs');
const path = require('path');
const G = require('./illo-geometry.cjs');
const { box, slab, line, seg, face, floor, P, W, poly } = G;

G.setS(4.4);
// Wider than the Figma frame (x -138..605) on both sides, for the docks and for the floor around them: 80 units on
// the left, 7 on the right. Its height is the Figma frame's. The hero places the drawing by its gate, not by this
// frame's corner, so the frame can grow without the drawing moving (ILLO in Hero.tsx).
const VIEWBOX = [-218, -140, 830, 447];
const OPAQUE = { hidden: false, sideOp: 1, sideOp2: 1, topOp: 1 };

function layer(draw) {
  G.reset();
  draw();
  return G.out.map(p => [p[0] || '', p[1], p[2] || '', p[3], p[4] ? 1 : 0, p[5]]);
}

const TOP = 1.6; // the track's top
// one block at world x 0..14 (moved by the animation), seated as in the Figma frame (fitted to its block positions)
const PACKET = { x0: 0, y0: -3.5, s: 14, z0: 4.75, z1: 11.75 };
// A block drawn at these coordinates looks seated on the track: this far back in x and y from where it is drawn.
const SEAT = (PACKET.z0 - TOP) * Math.sqrt(0.75) / Math.SQRT1_2;

// where a block rests, as the world x of its back edge: the build pad, under the gate, cleared, under the frame
const SLOTS = [19, 57.75, 91.25, 128];
// the three docks on the crossbar: a card sits between the rails (x -16..-2), at these offsets in y
const DOCK = { x: -16 + SEAT, y: [-25, -PACKET.s / 2, 11].map(y => +(y + SEAT - PACKET.y0).toFixed(3)) };
DOCK.y[1] = 0; // the middle dock is in line with the belt
const LIFT = 33; // how far above the belt a deployed block sits

// the track in plan: a crossbar (the docks) feeding the belt
const END = 148; // where the belt stops, just past the lift
const TRACK = [[-20, -29], [2, -29], [2, -11], [END, -11], [END, 11], [2, 11], [2, 29], [-20, 29]];
// The floor's padding: how far the plate reaches past the track. The crossbar is the track's widest part, so `side`
// is counted from its ends and `back` from its back edge, where the signs stand; `end` is past the belt's end.
const PAD = { back: 10, side: 9, end: 8 };
// the signs stand on the floor behind the docks, one per dock
const SIGN = { x: -23.5, y: DOCK.y.map(y => +(y + PACKET.y0 + PACKET.s / 2 - SEAT).toFixed(3)), z: 10, r: 13 };
// the production frame: a floating plate with a hole the block comes up through
const FRAME = (() => {
  const x = SLOTS[3], { y0, s, z0 } = PACKET, gap = 0.25, bar = 4;
  return { hx0: x - gap, hx1: x + s + gap, hy0: y0 - gap, hy1: y0 + s + gap, x0: x - gap - bar, x1: x + s + gap + bar, y0: y0 - gap - bar, y1: y0 + s + gap + bar, zb: z0 + LIFT + 1, zt: z0 + LIFT + 2.2 };
})();

// static, behind the blocks: floor, far post, track, signs, build pad, lift guides, far half of the frame
const back = layer(() => {
  {
    // the plate grows around the track; its grid lines stay where the Figma frame has them
    const xs = TRACK.map(p => p[0]), ys = TRACK.map(p => p[1]);
    floor(Math.min(...xs) - PAD.back, Math.min(...ys) - PAD.side, Math.max(...xs) + PAD.end, Math.max(...ys) + PAD.side, 10, -10, -32);
  }
  box(64, -26, 72, -20, 0, 40);
  slab(TRACK, 0, TOP, { top: 'track' });
  // rails: round the crossbar, then down both sides of the belt
  line([[-16, -25, TOP], [-2, -25, TOP], [-2, -7, TOP], [END - 2, -7, TOP]], 'accent', 1);
  line([[END - 2, 7, TOP], [-2, 7, TOP], [-2, 25, TOP], [-16, 25, TOP]], 'accent', 1);
  line([[-16, 25, TOP], [-16, -25, TOP]], 'accent', 1);
  // where one dock ends and the next begins
  for (const y of [-11, PACKET.y0 - SEAT, PACKET.y0 + PACKET.s - SEAT, 11]) line([[-16, y, TOP], [-2, y, TOP]], 'detail', W.detail);
  // sign posts (the round signs themselves are drawn by the component, facing the viewer)
  for (const y of SIGN.y) line([[SIGN.x, y, 0], [SIGN.x, y, SIGN.z]], 'line', W.line);
  // the build pad: a wireframe the block rises into
  {
    const x0 = SLOTS[0], { y0, s, z0, z1 } = PACKET, x1 = x0 + s, y1 = y0 + s;
    for (const [x, y] of [[x0, y0], [x0, y1], [x1, y1], [x1, y0]]) line([[x, y, z0], [x, y, z1]], 'detail', W.detail, .8);
    seg([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), P(x0, y0, z1)], 'detail', W.detail, .8);
    seg([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y0, z0)], 'detail', W.detail, .8);
  }
  // the lift: four guides from the belt up to the frame
  {
    const { hx0, hx1, hy0, hy1, zb } = FRAME;
    for (const [x, y] of [[hx0, hy0], [hx0, hy1], [hx1, hy1], [hx1, hy0]]) line([[x, y, PACKET.z0], [x, y, zb]], 'detail', W.detail, .8);
  }
  // the frame's two far bars, and the hole's far walls
  {
    const { hx0, hx1, hy0, hy1, x0, x1, y0, y1, zb, zt } = FRAME;
    face([P(hx0, hy0, zb), P(hx0, hy1, zb), P(hx0, hy1, zt), P(hx0, hy0, zt)], 'b', 1);
    face([P(hx0, hy0, zb), P(hx1, hy0, zb), P(hx1, hy0, zt), P(hx0, hy0, zt)], 'b', 1);
    face([P(x0, y0, zt), P(x1, y0, zt), P(x1, hy0, zt), P(hx0, hy0, zt), P(hx0, y1, zt), P(x0, y1, zt)], 'a', 1);
    seg([P(x0, y1, zt), P(x0, y0, zt), P(x1, y0, zt)], 'edge', W.edge);
    seg([P(hx0, hy1, zt), P(hx0, hy0, zt), P(hx1, hy0, zt)], 'line', W.line);
    seg([P(hx0, hy1, zb), P(hx0, hy0, zb), P(hx1, hy0, zb)], 'detail', W.detail);
    seg([P(hx0, hy0, zb), P(hx0, hy0, zt)], 'detail', W.detail);
  }
});

// the block, in three layers so it can lie flat as a request card and then rise: its sides, its top, its edges
const { x0: X0, y0: Y0, s: SIDE, z0: Z0, z1: Z1 } = PACKET, X1 = X0 + SIDE, Y1 = Y0 + SIDE;
const packetSides = layer(() => {
  face([P(X1, Y0, Z0), P(X1, Y1, Z0), P(X1, Y1, Z1), P(X1, Y0, Z1)], 'b', 1);
  face([P(X0, Y1, Z0), P(X1, Y1, Z0), P(X1, Y1, Z1), P(X0, Y1, Z1)], 'b', 1);
});
const packetTop = layer(() => face([P(X0, Y0, Z1), P(X1, Y0, Z1), P(X1, Y1, Z1), P(X0, Y1, Z1)], 'a', 1));
const packetEdges = layer(() => {
  G.path(poly([P(X0, Y0, Z1), P(X1, Y0, Z1), P(X1, Y0, Z0), P(X1, Y1, Z0), P(X0, Y1, Z0), P(X0, Y1, Z1)]), 'edge', W.edge);
  seg([P(X1, Y0, Z1), P(X1, Y1, Z1), P(X0, Y1, Z1)], 'line', W.line);
  seg([P(X1, Y1, Z1), P(X1, Y1, Z0)], 'line', W.line);
});
// the outline of the top alone: the card's edge while the block lies flat
const packetCard = layer(() => G.path(poly([P(X0, Y0, Z1), P(X1, Y0, Z1), P(X1, Y1, Z1), P(X0, Y1, Z1)]), 'edge', W.edge));
// what is written on it: a request (two lines of text), then the code generated from it (three lines, two indented)
const packetAsk = layer(() => {
  line([[X0 + 3, Y0 + 4, Z1], [X1 - 3, Y0 + 4, Z1]]);
  line([[X0 + 3, Y0 + 7.5, Z1], [X1 - 6, Y0 + 7.5, Z1]]);
});
const code = ink => {
  line([[X0 + 2.5, Y0 + 3.5, Z1], [X0 + 8, Y0 + 3.5, Z1]], ink);
  line([[X0 + 4.5, Y0 + 7, Z1], [X1 - 2.5, Y0 + 7, Z1]], ink);
  line([[X0 + 4.5, Y0 + 10.5, Z1], [X0 + 9.5, Y0 + 10.5, Z1]], ink);
};
const packetCode = layer(() => code('line'));
// the same block in orange, shown while it is fixed at the gate; its code is a layer of its own, so the component
// can rub the lines out and write them again
const packetHeld = layer(() => box(X0, Y0, X1, Y1, Z0, Z1, { accent: true, hidden: false }));
const packetHeldCode = layer(() => code('accent'));
// once cleared: a soft green spot on the block's top, under the badge that hovers above it
const packetCheck = layer(() => {
  const cx = X0 + 7, cy = Y0 + 7, R = 3.2;
  const ring = Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * Math.PI * 2; return P(cx + R * Math.cos(a), cy + R * Math.sin(a), Z1); });
  face(ring, 'check', 0.5);
});
// where the badge sits: the centre of the block's top face, in viewBox units (the badge floats above this point)
const BADGE = P(X0 + 7, Y0 + 7, Z1).map(v => +v.toFixed(2));
// A block lying flat is the same block pushed down by its own height and cut off at the track: everything below the
// front edges of its footprint is hidden. The polygon is in the block's own coordinates; 0.8 below the edges, so the
// resting block's outline is not cut.
const CLIP = (() => {
  const l = P(X0, Y1, Z0), f = P(X1, Y1, Z0), r = P(X1, Y0, Z0), m = 0.8, out = 3;
  return [[l[0] - out, -400], [l[0] - out, l[1] - out / 2 + m], [f[0], f[1] + m], [r[0] + out, r[1] - out / 2 + m], [r[0] + out, -400]].map(p => p.map(v => +v.toFixed(1)).join(',')).join(' ');
})();

// the scan plane (your rules): orange while it reads a block, green when it lets one through, red when it rejects one
const PLANE = { x: 68, y0: -20, y1: 20, z0: TOP, z1: 40 };
const plane = (z0 = PLANE.z0, z1 = PLANE.z1) => [P(PLANE.x, PLANE.y0, z0), P(PLANE.x, PLANE.y1, z0), P(PLANE.x, PLANE.y1, z1), P(PLANE.x, PLANE.y0, z1)];
const scan = (fill, ink, op = 0.75) => () => {
  face(plane(), fill, op);
  for (let z = 8; z < 40; z += 6) line([[PLANE.x, PLANE.y0, z], [PLANE.x, PLANE.y1, z]], ink, W.detail, 0.55);
};
const scanOrange = layer(scan('accTop', 'accent'));
const scanGreen = layer(scan('check', 'pass'));
const scanRed = layer(scan('block', 'block', 0.32));
const outline = (ink, w = W.line) => layer(() => seg([...plane(), plane()[0]], ink, w));
const scanEdge = outline('accent');
const scanEdgeGreen = outline('pass');
const scanEdgeRed = outline('block', W.edge);
// the beam that reads a block: a line of light across the plane with a short trail above it. It is drawn at the top
// of the plane; the component sweeps it down by `travel`, to just above the track.
const BEAM = { z: 35, trail: 5, travel: 35 - TOP - 1 };
const scanBeam = layer(() => {
  face(plane(BEAM.z, BEAM.z + BEAM.trail), 'a', 0.8, 1);
  line([[PLANE.x, PLANE.y0, BEAM.z], [PLANE.x, PLANE.y1, BEAM.z]], 'accent', W.edge);
});

// static, in front of the blocks: near post and lintel
const front = layer(() => {
  box(64, 20, 72, 26, 0, 40, { hidden: false, sideOp: 1, sideOp2: 1, topOp: 0.7 });
  box(64, -28, 72, 28, 40, 46, OPAQUE);
  for (const y of [-18, -10, -2, 6, 14]) line([[64, y, 46], [72, y, 46]], 'detail', W.detail);
});
// static, in front of the blocks: the frame's two near bars and its outer sides (a block in the hole stands behind them)
const frameFront = layer(() => {
  const { hx0, hx1, hy0, hy1, x0, x1, y0, y1, zb, zt } = FRAME, lap = 0.3;
  face([P(x1, y0, zb), P(x1, y1, zb), P(x1, y1, zt), P(x1, y0, zt)], 'b', 1);
  face([P(x0, y1, zb), P(x1, y1, zb), P(x1, y1, zt), P(x0, y1, zt)], 'b', 1);
  face([P(hx0 - lap, hy1, zt), P(hx1, hy1, zt), P(hx1, hy0 - lap, zt), P(x1, hy0 - lap, zt), P(x1, y1, zt), P(hx0 - lap, y1, zt)], 'a', 1);
  seg([P(x0, y1, zt), P(x0, y1, zb), P(x1, y1, zb), P(x1, y0, zb), P(x1, y0, zt)], 'edge', W.edge);
  seg([P(x0, y1, zt), P(x1, y1, zt), P(x1, y0, zt)], 'line', W.line);
  seg([P(x1, y1, zt), P(x1, y1, zb)], 'line', W.line);
  seg([P(hx0, hy1, zt), P(hx1, hy1, zt), P(hx1, hy0, zt)], 'line', W.line);
});

// screen offset of one world unit along each axis
const o = P(0, 0, 0);
const axis = v => [+(v[0] - o[0]).toFixed(4), +(v[1] - o[1]).toFixed(4)];
const unit = { x: axis(P(1, 0, 0)), y: axis(P(0, 1, 0)), z: axis(P(0, 0, 1)) };

// where things sit, as fractions of the frame (for the HTML leader labels)
const frac = (x, y, z) => { const p = P(x, y, z); return [+((p[0] - VIEWBOX[0]) / VIEWBOX[2]).toFixed(4), +((p[1] - VIEWBOX[1]) / VIEWBOX[3]).toFixed(4)]; };

const layers = { back, packetSides, packetTop, packetEdges, packetCard, packetAsk, packetCode, packetHeld, packetHeldCode, packetCheck, scanOrange, scanGreen, scanRed, scanEdge, scanEdgeGreen, scanEdgeRed, scanBeam, front, frameFront };

// the parts that stay where they are drawn must fit the frame
{
  const fixed = [back, scanOrange, scanEdge, front, frameFront];
  const pts = fixed.flat().flatMap(l => [...l[5].matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map(m => [+m[1], +m[2]]));
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  if (b[0] < VIEWBOX[0] || b[1] < VIEWBOX[1] || b[2] > VIEWBOX[0] + VIEWBOX[2] || b[3] > VIEWBOX[1] + VIEWBOX[3]) throw new Error('the lane does not fit its frame: ' + b.join(' '));
}

const data = {
  viewBox: VIEWBOX.join(' '), w: VIEWBOX[2], h: VIEWBOX[3], unit,
  // rest positions on the belt (world x of each block's back edge): the build pad, the gate, cleared, the lift
  slots: SLOTS, gateSlot: 1,
  // a request card appears on one of three docks (same x, these y), and a deployed block sits `lift` above the belt
  dock: DOCK, lift: LIFT,
  // how far a block is pushed down to lie flat as a card, and the cut that hides the rest of it (block coordinates)
  rise: +(PACKET.z1 - PACKET.z0).toFixed(2), clip: CLIP,
  // how far down the gate's beam sweeps, in world units
  beam: BEAM.travel,
  // the centre of each dock's sign, in viewBox units, and its radius
  signs: SIGN.y.map(y => { const p = P(SIGN.x, y, SIGN.z); return [+p[0].toFixed(1), +(p[1] - SIGN.r).toFixed(1)]; }), signR: SIGN.r,
  anchors: { code: frac(SLOTS[0] + 7, PACKET.y0, PACKET.z1), gate: frac(68, -28, 46), prod: frac(FRAME.x1, FRAME.y0, FRAME.zt) },
  badge: BADGE,
  layers,
};

const file = path.join(__dirname, '..', 'src', 'components', 'illos', 'lane-data.ts');
fs.writeFileSync(file,
  '// Generated by scripts/gen-lane.cjs. Do not edit by hand.\n' +
  "import type { IlloPath } from './data';\n" +
  'export const LANE = ' + JSON.stringify(data) + ' as const satisfies { layers: Record<string, IlloPath[]> } & Record<string, unknown>;\n');
console.log('unit', JSON.stringify(unit), 'dock', JSON.stringify(DOCK), 'signs', JSON.stringify(data.signs), 'anchors', JSON.stringify(data.anchors), Object.entries(layers).map(([k, v]) => k + ':' + v.length).join(' '));
