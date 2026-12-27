/* machine.js - the marble machine on the home page of the physics course. Eight parts, one for each unit. A part works when all lessons of its unit are done.
 * Lengths in units of the drawing (1600 x 480, y down). On tracks the marble moves as energy conservation says: v² = v0² + 2g·(drop). */
(function (A) {
  'use strict';
  const h = A.h, G = 500, R = 11, NS = 'http://www.w3.org/2000/svg';
  const line = (x1, y1, x2, y2, c) => h('line.' + (c || 'l'), { x1, y1, x2, y2 }), path = (d, c) => h('path.' + (c || 'l'), { d }), circ = (cx, cy, r, c) => h('circle.' + (c || 'l'), { cx, cy, r }), rect = (x, y, width, height, c, rx) => h('rect.' + (c || 'f'), { x, y, width, height, rx: rx || 0 }), g = (c, ...k) => h('g' + c, ...k);
  const hatch = (x1, x2, y, up) => [line(x1, y, x2, y)].concat(Array.from({ length: Math.floor((x2 - x1) / 9) }, (_, i) => line(x1 + 4 + i * 9, y, x1 + 9 + i * 9, y + (up ? -7 : 7), 't')));
  const rot = (el, deg, x, y) => el.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + x + ' ' + y + ')'), move = (el, x, y) => el.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');

  /* a list of points -> how the marble rolls along it, starting with speed v0 */
  function roll(pts, v0) {
    const T = [0], y0 = pts[0][1], v = y => Math.sqrt(Math.max(400, v0 * v0 + 2 * G * (y - y0)));
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); T.push(T[i - 1] + d / ((v(a[1]) + v(b[1])) / 2)); }
    const at = t => { let i = T.findIndex(x => x >= t); if (i < 1) i = t <= 0 ? 1 : T.length - 1; const f = Math.max(0, Math.min(1, (t - T[i - 1]) / (T[i] - T[i - 1]))); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
    return { T: T[T.length - 1], at, v: v(pts[pts.length - 1][1]) };
  }
  const bez = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const seg2 = (a, b, n) => Array.from({ length: (n || 20) + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n || 20), a[1] + (b[1] - a[1]) * i / (n || 20)]);
  const d = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), shift = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * R, q[1] + (b[0] - a[0]) / l * R]; });

  A.machine = on => {
    /* --- the drawing --- */
    const loopC = [520, 351], LR = 54, ang = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    const ramp1 = seg2([34, 70], [186, 118], 24), slide = bez([400, 227], [444, 227], [436, 405], [492, 405], 40).concat([[506, 405], [520, 405]]), loop = Array.from({ length: 73 }, (_, i) => ang(loopC, LR, Math.PI / 2 - i / 72 * 2 * Math.PI)), climb = [[520, 405], [536, 405]].concat(bez([536, 405], [588, 405], [556, 250], [612, 250], 40).slice(1));
    const bucket = g('', path('M228 150 L233 175 H267 L272 150', 'f'), path('M228 150 L250 124 L272 150', 't')), rope1 = line(250, 48, 250, 124, 't'), rope2 = line(310, 48, 310, 196, 't'), weight = rect(294, 196, 32, 36, 'm', 4), beam = g('', rect(812, 261, 176, 8, 'm', 3), line(826, 269, 826, 278, 't'), rect(814, 278, 24, 22, 'f', 3)), spokes = g('', circ(1096, 330, 30, 'f'), Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, p = ang([1096, 330], 54, a), n = a + Math.PI / 2, q = r => ang(p, 14, n + r); return [line(...ang([1096, 330], 30, a), ...ang([1096, 330], 41, a)), path('M' + q(0).map(z => z.toFixed(1)).join(' ') + 'A14 14 0 0 1 ' + q(Math.PI).map(z => z.toFixed(1)).join(' '))]; }), circ(1096, 330, 5, 'm'));
    const pend = g('', line(1300, 110, 1300, 366), path('M1286 372 A15 15 0 0 1 1314 372', 'f')), steel = [688, 710, 732, 754, 666].map(x => circ(x, 250, R, 's')), water = rect(1439, 398, 124, 66, 'w'), duck = g('', path('M1474 392 Q1478 404 1492 404 Q1507 404 1510 390 L1501 392 Q1496 392 1494 386 A8 8 0 1 0 1482 386 Q1480 392 1474 392 Z', 'd'), path('M1479 379 L1470 382 L1479 384 Z', 'o')), flag = g('', rect(1514, 374, 52, 29, 'y', 3), h('text.ft', { x: 1540, y: 394 }, 'May 5'));
    const part = [
      [path(d(shift(ramp1))), line(34, 80, 18, 80), line(18, 80, 18, 58), line(60, 91, 60, 470, 't'), line(160, 123, 160, 470, 't'), [.04, .16, .36, .64].map(f => circ(34 + 152 * f, 70 + 48 * f, R, 'gh'))],
      [hatch(240, 320, 14, 1), line(280, 14, 280, 48), circ(280, 48, 30, 'f'), circ(280, 48, 4, 'm'), rope1, rope2, bucket, weight, line(278, 231, 400, 238), line(340, 235, 340, 470, 't')],
      [path(d(shift(slide))), circ(520, 351, LR + R), path(d(shift(climb))), line(520, 416, 520, 470, 't'), line(430, 330, 430, 470, 't')],
      [line(612, 261, 808, 261), line(640, 261, 640, 470, 't'), line(780, 261, 780, 470, 't'), steel],
      [path('M900 269 L886 296 H914 Z', 'f'), line(900, 296, 900, 470, 't'), beam],
      [line(994, 283, 1046, 300), line(1020, 292, 1020, 470, 't'), circ(1096, 330, 72, 'gh'), spokes, line(1096, 402, 1096, 470, 't'), line(1140, 379, 1208, 379), line(1176, 379, 1176, 470, 't')],
      [hatch(1262, 1338, 110, 1), h('path.gh', { d: d(Array.from({ length: 21 }, (_, i) => ang([1300, 110], 274, Math.PI / 2 + (i / 20 - .5) * 2 * .35))) }), pend, circ(1300, 110, 4, 'm'), line(1392, 379, 1428, 379), line(1410, 379, 1410, 470, 't')],
      [line(1566, 300, 1566, 470), flag, water, duck, path('M1436 382 V466 H1566 V382')]
    ].map((p, i) => g('.st' + (on[i] ? '.on' : ''), p));
    const ball = h('g.mb', circ(0, 0, R, 'mb1'), circ(-3.500, -4, 3, 'mb2')), n0 = on.indexOf(false) < 0 ? 8 : on.indexOf(false);
    const svg = h('svg.machine', { viewBox: '0 0 1600 480', role: 'img', 'aria-label': 'A marble machine with eight parts, one for each unit. ' + (n0 ? 'Parts 1 to ' + n0 + ' work.' : 'No part works yet.') }, line(0, 470, 1600, 470, 'fl'), part, ball);

    /* --- states of the moving parts --- */
    const put = p => move(ball, p[0], p[1]), hit = i => { ball.style.visibility = i === 1 ? 'hidden' : ''; steel[3].classList.toggle('hot', i === 1); steel[3].style.visibility = i === 2 ? 'hidden' : ''; steel[4].style.visibility = i ? '' : 'hidden'; };   // 0 before the collision, 1 the last ball takes over, 2 after it
    const lift = (y, a) => { bucket.setAttribute('transform', 'translate(0 ' + y.toFixed(2) + ') rotate(' + (a || 0).toFixed(1) + ' 250 124)'); rope1.setAttribute('y2', 124 + y); rope2.setAttribute('y2', 196 - y); move(weight, 0, -y); };
    const reset = () => { put([34, 70]); hit(0); lift(0); rot(beam, 0, 900, 265); rot(spokes, 0, 1096, 330); rot(pend, 20, 1300, 110); steel[3].setAttribute('cx', 754); wet(0); move(flag, 0, 0); };
    const wet = l => { water.setAttribute('y', 398 - l); water.setAttribute('height', 66 + l); move(duck, 0, -l); }, ease = t => t * t * (3 - 2 * t);

    /* --- the run: [part, seconds, what happens at the time t (0 to 1)] --- */
    const a = roll(ramp1, 0), b = roll(slide.concat(loop.slice(1), climb.slice(1)), 150), v4 = b.v, vx = a.v * .9535, vy = a.v * .3013, tf = 64 / vx, yb = 118 + vy * tf + G / 2 * tf * tf, dy = 219 - yb;
    const run = [
      [0, a.T, t => put(a.at(t * a.T))],
      [1, tf, t => put([186 + vx * tf * t, 118 + vy * tf * t + G / 2 * (tf * t) ** 2])],
      [1, .95, t => { lift(dy * t * t); put([250, yb + dy * t * t]); }],
      [1, 1, t => { lift(dy, 16 * ease(Math.min(1, t * 4))); put([250 + 150 * t, 219 + 8 * t]); }],
      [2, b.T, t => put(b.at(t * b.T))],
      [3, 54 / v4, t => put([612 + 54 * t, 250])],
      [3, 46 / v4, t => { put([666, 250]); hit(1); steel[3].setAttribute('cx', 754 + 46 * t); }],
      [4, .55, t => { hit(2); put([800 + 134 * t, 250]); }],
      [4, .55, t => { const w = 13 * ease(t), r = w * Math.PI / 180, u = 34 + 54 * t * (.55 + .45 * t); rot(beam, w, 900, 265); put([900 + u * Math.cos(r) + 15 * Math.sin(r), 265 + u * Math.sin(r) - 15 * Math.cos(r)]); }],
      [5, .32, t => put([989 + 69 * t, 270 + 22 * t])],
      [5, 1.35, t => { const w = 180 * ease(t); rot(spokes, w, 1096, 330); put(ang([1096, 330], 54, (w - 135) * Math.PI / 180)); }],
      [5, .36, t => put([1134 + 72 * t, 368])],
      [6, 1.1, t => { const w = 20 * Math.cos(Math.PI * t); rot(pend, w, 1300, 110); put(ang([1300, 110], 274.600, (90 + w) * Math.PI / 180)); }],
      [6, .18, t => put([1394 + 36 * t, 368])],
      [7, .3, t => put([1430 + 24 * t, 368 + 32 * t * t])],
      [7, .9, t => { const l = 10 * Math.min(1, t * 3); wet(l + 4 * Math.sin(t * 16) * (1 - t)); put([1454 + 8 * t, 400 + 51 * (1 - (1 - t) ** 2)]); move(flag, 0, -72 * ease(Math.max(0, t * 1.4 - .4))); }]
    ];
    let raf = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* n parts, from the left. With `all` the unfinished ones run, too */
    svg.run = (n, fast) => new Promise(done => {
      cancelAnimationFrame(raf); reset(); const list = run.filter(r => r[0] < n); let i = 0, t0 = null; if (!list.length) return done();
      const swing = t => { if (n > 6) rot(pend, -20 * Math.cos(Math.PI * t / 1.1) * Math.exp(-t / 2.5), 1300, 110); };
      if (still || fast) { list.forEach(r => r[2](1)); return done(); }
      let free = null; const step = now => { if (!svg.isConnected) return; if (t0 === null) t0 = now; let t = (now - t0) / 1000; while (i < list.length && t >= list[i][1]) { list[i][2](1); if (list[i][0] === 6 && free === null) free = now; t0 += list[i][1] * 1000; t = (now - t0) / 1000; i++; } if (free !== null) swing((now - free) / 1000); if (i < list.length) { list[i][2](Math.max(0, t)); raf = requestAnimationFrame(step); } else if (free !== null && now - free < 7000) { raf = requestAnimationFrame(step); if (now - free > 2600) done(); } else done(); };
      raf = requestAnimationFrame(step);
    });
    svg.parts = n0; reset(); return svg;
  };
})(window.APCSA);
