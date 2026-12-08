// Builds src/components/illos/bento-data.ts: the four bento drawings split into layers so their parts can move.
// Same geometry and frames as the static Illo/modes, audit, stack and machine (gen-illos.cjs); every moving part is
// its own layer, and where a part changes colour it has a second, orange copy to cross-fade to.
// Run: node scripts/gen-bento.cjs
const fs = require('fs');
const path = require('path');
const G = require('./illo-geometry.cjs');
const { box, line, seg, face, floor, check, P, W } = G;

G.setS(3);
const FRAMES = { modes: [335, 178], audit: [340, 178], stack: [344, 247], machine: [336, 228] };

const tuple = p => [p[0] || '', p[1], p[2] || '', p[3], p[4] ? 1 : 0, p[5]];
function layer(draw) {
  G.reset();
  draw();
  return G.out.map(tuple);
}
// screen offset of one world unit along each axis
const o = P(0, 0, 0);
const axis = v => [+(v[0] - o[0]).toFixed(4), +(v[1] - o[1]).toFixed(4)];
const UNIT = { x: axis(P(1, 0, 0)), y: axis(P(0, 1, 0)), z: axis(P(0, 0, 1)) };

const packetRules = (x, y, z, s, ink = 'line') => {
  line([[x + 3, y + 4, z], [x + s - 3, y + 4, z]], ink);
  line([[x + 3, y + 7.5, z], [x + s - 6, y + 7.5, z]], ink);
};

const FIGS = {
  // three switches on a panel: Check only, Warn, Block. A knob is drawn off (world y 9); on is 20 units further.
  modes: () => {
    const L = { floor: layer(() => floor(-10, -10, 80, 54)) };
    L.panel = layer(() => {
      box(0, 0, 70, 44, 0, 4);
      for (let k = 0; k < 3; k++) {
        const x = 14 + k * 20;
        line([[x, 7, 4], [x, 37, 4]], 'line', W.line); line([[x + 3, 7, 4], [x + 3, 37, 4]], 'detail', W.detail);
        for (const t of [7, 22, 37]) line([[x - 2, t, 4], [x, t, 4]], 'detail', W.detail);
      }
    });
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 20;
      L[`knob${k}`] = layer(() => box(x - 3, 9, x + 6, 15, 4, 8));
      L[`knob${k}On`] = layer(() => box(x - 3, 9, x + 6, 15, 4, 8, { accent: true }));
    }
    return { L, travel: 20 };
  },
  // a sheet of findings on a stand, and a reader that scans it row by row
  audit: () => {
    const L = { floor: layer(() => floor(-12, -12, 58, 74)) };
    L.stand = layer(() => {
      box(0, 0, 46, 62, 0, 1.6, { top: 'b' });
      for (const [x, y] of [[4, 58], [42, 58], [42, 8]]) seg([P(x, y, 1.6), P(x, y, 5)], 'detail', W.detail, 0.8);
      box(4, 8, 42, 58, 5, 5.8);
    });
    const row = (i, acc) => () => {
      const y = 16 + i * 8;
      seg([P(8, y - 1.5, 5.8), P(11, y - 1.5, 5.8), P(11, y + 1.5, 5.8), P(8, y + 1.5, 5.8), P(8, y - 1.5, 5.8)], acc ? 'accent' : 'line', W.line);
      line([[14, y, 5.8], [i % 2 ? 30 : 37, y, 5.8]], acc ? 'accent' : 'line', acc ? W.edge : W.line);
    };
    for (let i = 0; i < 5; i++) {
      L[`row${i}`] = layer(row(i, false));
      L[`row${i}On`] = layer(row(i, true));
    }
    L.reader = layer(() => box(14, -2, 32, 6, 1.6, 4, { top: 'c' }));
    // the scan: a thin sheet of orange light standing across the page at world y 8, moved down the page (+y)
    L.scan = layer(() => {
      face([P(4, 8, 5.8), P(42, 8, 5.8), P(42, 8, 13), P(4, 8, 13)], 'accTop', 0.45);
      line([[4, 8, 5.8], [42, 8, 5.8]], 'accent', W.edge);
      line([[4, 8, 13], [42, 8, 13]], 'accent', W.detail, 0.7);
    });
    return { L, rows: [16, 24, 32, 40, 48], scanFrom: 8, scanTo: 58 };
  },
  // your stack, Nimzo's layer, your tools: three slabs that close up into one
  stack: () => {
    const L = { floor: layer(() => floor(-10, -10, 80, 58)) };
    L.base = layer(() => box(0, 0, 56, 46, 0, 3));
    L.posts = layer(() => { for (const [x, y] of [[0, 46], [56, 46], [56, 0]]) seg([P(x, y, 3), P(x, y, 24)], 'detail', W.detail, 0.8); });
    L.mid = layer(() => box(16, 0, 72, 46, 12, 15, { accent: true }));
    L.top = layer(() => { box(0, 0, 56, 46, 24, 27); line([[8, 10, 27], [28, 10, 27]]); line([[8, 15, 27], [22, 15, 27]]); });
    // the merged slab glows orange: the same top, in orange
    L.topOn = layer(() => { box(0, 0, 56, 46, 24, 27, { accent: true }); line([[8, 10, 27], [28, 10, 27]], 'accent'); line([[8, 15, 27], [22, 15, 27]], 'accent'); });
    // closed up: base rises 12, top drops 12 and the middle slides back 16 in x: all three meet at z 12..15
    return { L, merge: { base: 12, top: -12, midX: -16 } };
  },
  // a change on the left pad goes into the gate, and comes out on the right pad with a check
  machine: () => {
    const L = { floor: layer(() => floor(-10, -12, 76, 56)) };
    L.padIn = layer(() => box(-6, 15, 10, 29, 0, 1.4, { top: 'c' }));
    L.packetIn = layer(() => { box(-4, 16, 8, 28, 1.4, 5.4); packetRules(-4, 16, 5.4, 12); });
    L.packetInOn = layer(() => { box(-4, 16, 8, 28, 1.4, 5.4, { accent: true }); packetRules(-4, 16, 5.4, 12, 'accent'); });
    // the gate, with its orange core split out so it can pulse (drawn between the hidden edges and the faces)
    G.reset();
    let a = 0, b = 0;
    box(12, 4, 50, 40, 0, 30, { topOp: 0.35, sideOp: 0.22, sideOp2: 0.32, core() { a = G.out.length; box(23, 15, 39, 29, 8, 22, { accent: true }); b = G.out.length; } });
    for (let i = 0; i < 3; i++) line([[17, 9 + i * 5, 30], [i === 1 ? 31 : 38, 9 + i * 5, 30]], 'detail', W.detail);
    face([P(50, 15, 2), P(50, 29, 2), P(50, 29, 12), P(50, 15, 12)], 'hole', 0.85);
    const gate = G.out.map(tuple);
    L.gateBack = gate.slice(0, a);
    L.core = gate.slice(a, b);
    L.gateFront = gate.slice(b);
    L.padOut = layer(() => box(52, 15, 70, 29, 0, 1.4, { top: 'c' }));
    L.packetOut = layer(() => { box(55, 16, 67, 28, 1.4, 5.4); packetRules(55, 16, 5.4, 12); });
    L.packetOutOn = layer(() => { box(55, 16, 67, 28, 1.4, 5.4, { accent: true }); packetRules(55, 16, 5.4, 12, 'accent'); });
    L.check = layer(() => check(61, 22, 5.4, 0.55));
    // the packet travels 27 units from the left pad into the core, and comes out of the hole 18 units short of its pad
    return { L, into: 27, outFrom: -18 };
  },
};

const data = {};
for (const [name, build] of Object.entries(FIGS)) {
  const { L, ...meta } = build();
  const pts = Object.values(L).flat().flatMap(l => [...l[5].matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map(m => [+m[1], +m[2]]));
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const f = FRAMES[name];
  const vb = [Math.round((Math.min(...xs) + Math.max(...xs)) / 2 - f[0] / 2), Math.round((Math.min(...ys) + Math.max(...ys)) / 2 - f[1] / 2), f[0], f[1]];
  data[name] = { viewBox: vb.join(' '), w: vb[2], h: vb[3], unit: UNIT, ...meta, layers: L };
}

const file = path.join(__dirname, '..', 'src', 'components', 'illos', 'bento-data.ts');
fs.writeFileSync(file,
  '// Generated by scripts/gen-bento.cjs. Do not edit by hand.\n' +
  "import type { IlloPath } from './data';\n" +
  'export const BENTO = ' + JSON.stringify(data) + ' as const satisfies Record<string, { viewBox: string; w: number; h: number; layers: Record<string, IlloPath[]> } & Record<string, unknown>>;\n' +
  'export type BentoIlloName = keyof typeof BENTO;\n');
console.log(Object.entries(data).map(([k, v]) => `${k} ${v.viewBox} ` + Object.entries(v.layers).map(([n, l]) => n + ':' + l.length).join(' ')).join('\n'));
console.log('unit', JSON.stringify(UNIT));
