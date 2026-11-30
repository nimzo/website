/* Scroll-driven particle field (own implementation inspired by the live Nimzo background).
   Particles drift as a flow field, then morph between formations as sections scroll by:
   scatter -> sources (clusters) -> brain (sphere) -> mark (Nimzo logo). */
(function () {
  var canvas = document.getElementById('field');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  var N = window.innerWidth < 700 ? 900 : 1800;
  var COLORS = ['229,97,43', '230,116,69', '255,255,255', '255,255,255', '110,90,255'];

  var P = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  for (var i = 0; i < N; i++) {
    P.push({
      x: Math.random(), y: Math.random(), z: Math.random(),
      c: COLORS[(Math.random() * COLORS.length) | 0],
      r: rnd(0.6, 1.7), ph: rnd(0, 6.28), sp: rnd(0.4, 1.2),
      tx: 0, ty: 0, // current position (px)
    });
  }

  var formations = {}; // name -> array of {x,y} in 0..1 viewport coords (stable per particle)
  function build() {
    var cx = 0.5, sc = Math.min(W, H) / W;
    // scatter handled live (flow); store base positions
    formations.scatter = P.map(function (p) { return { x: p.x, y: p.y }; });
    // sources: 6 clusters in a 3x2 grid on the right half
    formations.sources = P.map(function (p, i) {
      var k = i % 6, gx = 0.56 + (k % 3) * 0.14, gy = 0.34 + Math.floor(k / 3) * 0.3;
      var a = p.ph, r = Math.pow(p.z, 0.6) * 0.055;
      return { x: gx + Math.cos(a) * r * (H / W), y: gy + Math.sin(a) * r };
    });
    // brain: a loosely lobed sphere on the right
    formations.brain = P.map(function (p, i) {
      var u = (i * 0.61803) % 1, a = u * 6.2832 * 7, r = Math.sqrt(p.z) * 0.22;
      var lobe = 1 + 0.12 * Math.sin(a * 3);
      return { x: 0.68 + Math.cos(a) * r * lobe * (H / W), y: 0.5 + Math.sin(a) * r * lobe * 0.9 };
    });
    formations.mark = P.map(function (p) { return { x: 0.5, y: 0.5 }; });
    sampleMark();
  }

  function sampleMark() {
    var img = new Image();
    img.onload = function () {
      var s = 128, c = document.createElement('canvas');
      c.width = c.height = s;
      var g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, s, s);
      var d = g.getImageData(0, 0, s, s).data, pts = [];
      for (var y = 0; y < s; y += 1) for (var x = 0; x < s; x += 1) {
        if (d[(y * s + x) * 4 + 3] > 128) pts.push([x / s, y / s]);
      }
      if (!pts.length) return;
      var size = Math.min(0.36, 0.5 * (H / W) * 1.2);
      formations.mark = P.map(function (p, i) {
        var q = pts[(i * 7919) % pts.length];
        return { x: 0.5 + (q[0] - 0.5) * size, y: 0.4 + (q[1] - 0.5) * size * (W / H) };
      });
    };
    img.src = '/brand/nimzo-mark.svg';
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  // Section -> formation map (by data-formation attribute); mix between neighbours by scroll.
  var secs = [];
  function collect() {
    secs = Array.prototype.map.call(document.querySelectorAll('[data-formation]'), function (el) {
      return { el: el, f: el.getAttribute('data-formation') };
    });
  }
  var cur = 'scatter', nxt = 'scatter', mix = 1;
  function updateTarget() {
    var mid = H * 0.5, best = null;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) { best = secs[i].f; break; }
    }
    if (best && best !== nxt) { cur = nxt; nxt = best; mix = 0; }
  }

  var t0 = performance.now(), last = t0, mx = 0.5, my = 0.5;
  window.addEventListener('pointermove', function (e) { mx = e.clientX / W; my = e.clientY / H; }, { passive: true });

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function frame(now) {
    var t = (now - t0) / 1000;
    updateTarget();
    var dt = Math.min(100, now - last); last = now; mix = Math.min(1, mix + dt / 1100);
    var m = ease(mix), A = formations[cur] || formations.scatter, B = formations[nxt] || formations.scatter;
    var flowing = nxt === 'scatter';
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < N; i++) {
      var p = P[i], a = A[i], b = B[i];
      var ax = a.x, ay = a.y, bx = b.x, by = b.y;
      // gentle flow drift for scatter formation
      if (cur === 'scatter') { ax += Math.sin(t * 0.2 * p.sp + p.ph) * 0.02; ay += Math.cos(t * 0.17 * p.sp + p.ph * 1.3) * 0.02; }
      if (nxt === 'scatter') { bx += Math.sin(t * 0.2 * p.sp + p.ph) * 0.02; by += Math.cos(t * 0.17 * p.sp + p.ph * 1.3) * 0.02; }
      var x = (ax + (bx - ax) * m) * W, y = (ay + (by - ay) * m) * H;
      // shimmer + pointer parallax
      x += Math.sin(t * p.sp + p.ph) * 3 + (mx - 0.5) * 14 * p.z;
      y += Math.cos(t * p.sp * 0.9 + p.ph) * 3 + (my - 0.5) * 14 * p.z;
      var alpha = (flowing ? 0.35 : nxt === 'mark' ? 0.3 : 0.65) * (0.5 + 0.5 * Math.sin(t * p.sp * 1.5 + p.ph));
      ctx.fillStyle = 'rgba(' + p.c + ',' + (0.15 + alpha * 0.6).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }

  resize(); collect();
  window.addEventListener('resize', function () { resize(); collect(); });
  document.documentElement.setAttribute('data-field', 'on');
  if (reduce) { mix = 1; frame(performance.now()); window.addEventListener('scroll', function () { frame(performance.now()); }, { passive: true }); }
  else requestAnimationFrame(frame);

  // Aura light follows scroll progress; faint page grid.
  var aura = document.querySelector('[data-aura-light]');
  function onScroll() {
    if (!aura) return;
    var max = Math.max(1, document.documentElement.scrollHeight - H);
    var p = window.scrollY / max;
    aura.style.transform = 'translate(' + (38 - p * 60).toFixed(1) + 'vw,' + (34 + Math.sin(p * 6.28) * 18).toFixed(1) + 'svh) scale(.7,.55)';
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
