// gen3.js: holographic isometric line figures. Sharp thin solids, see-through faces, hidden edges shown faint,
// grid floors, one glowing orange part. Geometry method after @lucasmarkes/hairline (MIT).
// Each path: [ink, weight, fill, opacity, glow, d]. Used by preview (node gen3.js) and pasted into the Figma script.
const rad = d => d * Math.PI / 180, r1 = n => Math.round(n * 10) / 10;
const poly = p => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L') + 'Z';
const open = p => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L');
let S = 3;
const AZ = rad(45), K = 0.5, ZF = Math.sqrt(1 - K * K);
const P = (x, y, z) => [S * (x * Math.cos(AZ) - y * Math.sin(AZ)), S * ((x * Math.sin(AZ) + y * Math.cos(AZ)) * K - z * ZF)];
const circ = (cx, cy, R, n = 48) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
function hull(input) { const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const p of pts) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } lo.pop(); up.pop(); return lo.concat(up); }
const W = { edge: 1.25, line: .75, detail: .5 };
let out = [], anchors = {};
const path = (d, ink, w, fill = '', op = 1, glow = 0) => out.push([ink, w, fill, op, glow, d]);
const seg = (pts, ink, w, op = 1) => path(open(pts), ink, w, '', op);
const face = (pts, fill, op, glow = 0) => path(poly(pts), '', 0, fill, op, glow);
const mark = (n, x, y, z) => { anchors[n] = P(x, y, z); };
// floor: a thin sharp plate with a fine grid and corner brackets. The grid starts at the plate's back corner, or
// passes through (ox, oy) when given: a plate that grows on one side then keeps its lines where they were.
function floor(x0, y0, x1, y1, g = 8, ox = x0, oy = y0) {
  face([P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0)], 'plate', .55);
  const first = (from, o) => o + g * (Math.floor((from - o) / g + 1e-9) + 1);
  for (let x = first(x0, ox); x < x1 - .1; x += g) seg([P(x, y0, 0), P(x, y1, 0)], 'detail', W.detail, .55);
  for (let y = first(y0, oy); y < y1 - .1; y += g) seg([P(x0, y, 0), P(x1, y, 0)], 'detail', W.detail, .55);
  seg([P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0), P(x0, y0, 0)], 'detail', W.detail);
  const t = 5; for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]]) seg([P(cx + sx * t, cy, 0), P(cx, cy, 0), P(cx, cy + sy * t, 0)], 'line', W.line);
}
// a sharp box, see-through: hidden edges faint, translucent faces, silhouette heavy, front edges light
function box(x0, y0, x1, y1, z0, z1, o = {}) {
  const acc = o.accent, E = acc ? 'accent' : 'edge', L = acc ? 'accent' : 'line', D = acc ? 'accent' : 'detail';
  if (o.hidden !== false) { seg([P(x0, y0, z0), P(x0, y0, z1)], D, W.detail, .6); seg([P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0)], D, W.detail, .6); }
  if (o.core) o.core();
  face([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], acc ? 'accSide' : 'b', acc ? .7 : (o.sideOp || .45));
  face([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], acc ? 'accSide' : 'b', acc ? .85 : (o.sideOp2 || .7));
  face([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], acc ? 'accTop' : (o.top || 'a'), acc ? .8 : (o.topOp || .7), acc ? 1 : 0);
  path(poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y1, z1)]), E, W.edge);
  seg([P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], L, W.line); seg([P(x1, y1, z1), P(x1, y1, z0)], L, W.line);
}
// a low opaque plate with a right-angled outline (a T, an L). pts: its corners in plan, counter-clockwise with x to
// the right and y up. Sides that face the viewer are drawn first and the top last, so the top hides what lies behind
// an inner corner.
function slab(pts, z0, z1, o = {}) {
  const n = pts.length, at = i => pts[(i + n) % n];
  const seen = pts.map((p, i) => { const q = at(i + 1); return (q[1] - p[1]) - (q[0] - p[0]) > 1e-9; });
  pts.forEach((p, i) => {
    if (!seen[i]) return;
    const q = at(i + 1);
    face([P(p[0], p[1], z0), P(q[0], q[1], z0), P(q[0], q[1], z1), P(p[0], p[1], z1)], 'b', q[0] === p[0] ? (o.sideOp || .45) : (o.sideOp2 || .7));
    seg([P(p[0], p[1], z0), P(q[0], q[1], z0)], 'edge', W.edge);
  });
  // upright edges: heavy where the outline turns away from the viewer, light between two sides that both show
  pts.forEach((p, i) => {
    const a = seen[(i + n - 1) % n], b = seen[i];
    if (a || b) seg([P(p[0], p[1], z0), P(p[0], p[1], z1)], a && b ? 'line' : 'edge', a && b ? W.line : W.edge);
  });
  face(pts.map(p => P(p[0], p[1], z1)), o.top || 'a', 1);
  pts.forEach((p, i) => { const q = at(i + 1); seg([P(p[0], p[1], z1), P(q[0], q[1], z1)], seen[i] ? 'line' : 'edge', seen[i] ? W.line : W.edge); });
}
// a thin round plate (a seal, a lens)
function disc(cx, cy, R, z0, z1, o = {}) {
  const acc = o.accent, E = acc ? 'accent' : 'edge';
  const bot = circ(cx, cy, R).map(p => P(p[0], p[1], z0)), top = circ(cx, cy, R).map(p => P(p[0], p[1], z1));
  face(hull(bot.concat(top)), acc ? 'accSide' : 'b', acc ? .75 : .6);
  face(top, acc ? 'accTop' : 'a', .85, acc ? 1 : 0);
  path(poly(hull(bot.concat(top))), E, W.edge);
  path(poly(circ(cx, cy, R * .62).map(p => P(p[0], p[1], z1))), acc ? 'accent' : 'line', W.line);
}
const line = (pts, ink = 'line', w = W.line, op = 1) => seg(pts.map(p => P(p[0], p[1], p[2] || 0)), ink, w, op);
const beam = (pts, z0, z1) => { for (const [x, y] of pts) seg([P(x, y, z0), P(x, y, z1)], 'detail', W.detail, .8); };
function fillet(pts, rs, n = 4) { const m = pts.length, o = []; for (let i = 0; i < m; i++) { const a = pts[(i + m - 1) % m], p = pts[i], b = pts[(i + 1) % m]; const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]); const t = Math.min(rs[i], la / 2, lb / 2); const p1 = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t], p2 = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t]; for (let k = 0; k <= n; k++) { const s = k / n, w = 1 - s; o.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]); } } return o; }
function check(cx, cy, z, s = 1, ink = 'line') { const h = 1.1 * s, sx = cx - 6 * s, kx = cx + 1.2 * s, ky = cy + 4.5 * s, ey = cy - 7.5 * s; const pts = fillet([[sx - h, ky + h], [kx + h, ky + h], [kx + h, ey - h], [kx - h, ey - h], [kx - h, ky - h], [sx - h, ky - h]], [.4, .4, .4, .4, .4, .4]); path(poly(pts.map(p => P(p[0], p[1], z))), ink, W.line, ink === 'accent' ? 'accTop' : '', .95); }
// a change: a thin floating packet with two text rules, projected down to where it rides
function packet(x, y, z, o = {}) { const s = o.s || 14, h = o.h || 4; box(x, y, x + s, y + s, z, z + h, o); const ink = o.accent ? 'accent' : 'line'; line([[x + 3, y + 4, z + h], [x + s - 3, y + 4, z + h]], ink); line([[x + 3, y + 7.5, z + h], [x + s - 6, y + 7.5, z + h]], ink); if (o.base !== undefined) beam([[x, y + s], [x + s, y + s], [x + s, y]], o.base, z); }
const FIGS = {
  lane: { S: 4.4, draw() {
    floor(-10, -32, 160, 32, 10);
    box(64, -26, 72, -20, 0, 40);                                   // far post
    box(-4, -11, 154, 11, 0, 1.6, { top: 'c', topOp: .6 });        // the track
    line([[-2, -7, 1.6], [152, -7, 1.6]]); line([[-2, 7, 1.6], [152, 7, 1.6]]);
    packet(6, -7, 8, { h: 7, base: 1.6 }); packet(32, -7, 8, { h: 7, base: 1.6 });
    // the scan plane: the rules, a sheet of light across the lane
    face([P(68, -20, 1.6), P(68, 20, 1.6), P(68, 20, 40), P(68, -20, 40)], 'accTop', .28);
    for (let z = 8; z < 40; z += 6) line([[68, -20, z], [68, 20, z]], 'accent', W.detail, .55);
    packet(61, -7, 8, { h: 7, accent: true, base: 1.6 });
    seg([P(68, -20, 1.6), P(68, 20, 1.6), P(68, 20, 40), P(68, -20, 40), P(68, -20, 1.6)], 'accent', W.line);
    box(64, 20, 72, 26, 0, 40);                                     // near post
    box(64, -28, 72, 28, 40, 46);                                   // lintel
    for (const y of [-18, -10, -2, 6, 14]) line([[64, y, 46], [72, y, 46]], 'detail', W.detail);
    packet(92, -7, 8, { h: 7, base: 1.6 }); check(99, 0, 15, .75);
    packet(120, -7, 8, { h: 7, base: 1.6 }); check(127, 0, 15, .75);
    mark('in', 13, -7, 15); mark('gate', 68, -28, 46); mark('out', 127, 7, 15);
  } },
  rules: { S: 3, draw() {
    floor(-10, -10, 74, 52);
    box(0, 0, 64, 42, 0, 2);
    box(5, 5, 59, 37, 2, 3, { top: 'c', hidden: false });
    for (const [x, hi, acc] of [[11, 24, 0], [21, 24, 0], [31, 32, 1], [41, 24, 0], [51, 24, 0]]) {
      box(x, 8, x + 1.2, 34, 3, hi, { accent: !!acc, topOp: .9 });
      const ink = acc ? 'accent' : 'line';
      line([[x + 1.2, 12, hi - 4], [x + 1.2, 30, hi - 4]], ink, W.detail); line([[x + 1.2, 12, hi - 7], [x + 1.2, 25, hi - 7]], ink, W.detail); line([[x + 1.2, 12, hi - 10], [x + 1.2, 28, hi - 10]], ink, W.detail);
    }
  } },
  verdict: { S: 3, draw() {
    floor(-12, -10, 60, 74);
    box(-3, 3, 47, 67, 0, 1.2, { top: 'b' });
    beam([[0, 64], [50, 64], [50, 0]], 1.2, 6);
    box(0, 0, 50, 64, 6, 7.2);
    for (let i = 0; i < 4; i++) line([[8, 11 + i * 7, 7.2], [i === 1 ? 28 : 40, 11 + i * 7, 7.2]], 'line', W.line);
    beam([[34, 59]], 7.2, 12);
    disc(34, 50, 9, 12, 13.2, { accent: true });
    check(34.5, 50.5, 13.2, .7, 'accent');
  } },
  fix: { S: 3, draw() {
    floor(-10, -10, 72, 56);
    box(0, 0, 62, 46, 0, 6, { core() {} });
    face([P(21, 13, 6), P(41, 13, 6), P(41, 33, 6), P(21, 33, 6)], 'hole', .9);
    seg([P(21, 13, 6), P(41, 13, 6), P(41, 33, 6), P(21, 33, 6), P(21, 13, 6)], 'line', W.line);
    for (const [x, y] of [[21, 33], [41, 13], [41, 33], [21, 13]]) line([[x, y, 6], [x, y, 22]], 'accent', W.detail, .7);
    box(21, 13, 41, 33, 22, 30, { accent: true });
    line([[7, 8, 6], [15, 8, 6]]); line([[7, 12, 6], [12, 12, 6]]);
  } },
  modes: { S: 3, draw() {
    floor(-10, -10, 80, 54);
    box(0, 0, 70, 44, 0, 4);
    for (const [k, pos, acc] of [[0, 9, 0], [1, 19, 0], [2, 29, 1]]) {
      const x = 14 + k * 20;
      line([[x, 7, 4], [x, 37, 4]], 'line', W.line); line([[x + 3, 7, 4], [x + 3, 37, 4]], 'detail', W.detail);
      for (const t of [7, 22, 37]) line([[x - 2, t, 4], [x, t, 4]], 'detail', W.detail);
      box(x - 3, pos, x + 6, pos + 6, 4, 8, { accent: !!acc });
    }
  } },
  audit: { S: 3, draw() {
    floor(-12, -12, 58, 74);
    box(0, 0, 46, 62, 0, 1.6, { top: 'b' });
    beam([[4, 58], [42, 58], [42, 8]], 1.6, 5);
    box(4, 8, 42, 58, 5, 5.8);
    for (let i = 0; i < 5; i++) { const y = 16 + i * 8; const acc = i === 2;
      seg([P(8, y - 1.5, 5.8), P(11, y - 1.5, 5.8), P(11, y + 1.5, 5.8), P(8, y + 1.5, 5.8), P(8, y - 1.5, 5.8)], acc ? 'accent' : 'line', W.line);
      line([[14, y, 5.8], [i % 2 ? 30 : 37, y, 5.8]], acc ? 'accent' : 'line', acc ? W.edge : W.line); }
    box(14, -2, 32, 6, 1.6, 4, { top: 'c' });
  } },
  stack: { S: 3, draw() {
    floor(-10, -10, 80, 58);
    box(0, 0, 56, 46, 0, 3);
    beam([[0, 46], [56, 46], [56, 0]], 3, 24);
    box(16, 0, 72, 46, 12, 15, { accent: true });
    box(0, 0, 56, 46, 24, 27);
    line([[8, 10, 27], [28, 10, 27]]); line([[8, 15, 27], [22, 15, 27]]);
  } },
  machine: { S: 3, draw() {
    floor(-10, -12, 76, 56);
    box(-6, 15, 10, 29, 0, 1.4, { top: 'c' }); packet(-4, 16, 1.4, { s: 12, h: 4 });
    box(12, 4, 50, 40, 0, 30, { topOp: .35, sideOp: .22, sideOp2: .32, core() { box(23, 15, 39, 29, 8, 22, { accent: true }); } });
    for (let i = 0; i < 3; i++) line([[17, 9 + i * 5, 30], [i === 1 ? 31 : 38, 9 + i * 5, 30]], 'detail', W.detail);
    face([P(50, 15, 2), P(50, 29, 2), P(50, 29, 12), P(50, 15, 12)], 'hole', .85);
    box(52, 15, 70, 29, 0, 1.4, { top: 'c' }); packet(55, 16, 1.4, { s: 12, h: 4 }); check(61, 22, 5.4, .55);
  } },
  change: { S: 3, draw() {
    floor(-10, -20, 80, 20);
    box(-2, -11, 72, 11, 0, 1.6, { top: 'c', topOp: .6 });
    line([[0, -7, 1.6], [70, -7, 1.6]]); line([[0, 7, 1.6], [70, 7, 1.6]]);
    for (const x of [30, 52]) seg([P(x, -7, 1.6), P(x + 14, -7, 1.6), P(x + 14, 7, 1.6), P(x, 7, 1.6), P(x, -7, 1.6)], 'detail', W.detail);
    packet(6, -7, 8, { h: 7, accent: true, base: 1.6 });
  } },
};
module.exports = { FIGS, box, slab, line, seg, face, floor, check, P, W, poly, open, path, get out() { return out; }, reset() { out = []; anchors = {}; }, setS(v) { S = v; }, get anchors() { return anchors; } };
