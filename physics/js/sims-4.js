/* sims-4.js - experiments for Unit 4, Linear Momentum. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, { rec, col, vec } = A, sg = (x, d) => (x > 1e-9 ? '+' : '') + A.fmt(Math.abs(x) < 1e-9 ? 0 : x, d === undefined ? 1 : d);
  const nice = x => [20, 40, 100, 200, 400, 1000, 2000, 4000, 10000].find(n => n >= x) || x;

  /* momentum and kinetic energy of two carts side by side */
  S.pmatch = () => ({
    still: true, params: [['m', 'Mass of your cart', 1, 8, 1, 4, 'kg'], ['v', 'Speed of your cart', 0, 8, 1, 1, 'm/s']], view: [104, 56],
    draw: (s, p) => { const one = (y, n, m, v, f) => [['gr', 2, y, 102, y], ['cart', 6, y, 18, 8 + m * .8, n, { r: 2.1, f }], ['tx', 15, y - 4, m + ' kg', { s: 14 }], v ? vec(26, y + 9.5, v * 3.6, 0, '$v$', 'v') : null, v ? vec(26, y + 4, m * v * 1.1, 0, '$p$', 'p') : null]; return one(34, 'red', 4, 3, '#F6C7C2').concat(one(9, 'yours', p.m, p.v, 'b')); },
    graphs: (s, p) => [{ bars: [['red: $p$', 3, 'p'], ['yours', Math.min(6, p.m * p.v / 4), 'p']], n: 6 }, { bars: [['red: $K$', 3, 'v'], ['yours', Math.min(6, p.m * p.v * p.v / 12), 'v']], n: 6 }],
    out: (s, p) => [['$p$ of the red cart', 12, 'kg·m/s', 0], ['$p$ of your cart', p.m * p.v, 'kg·m/s', 0], ['$K$ of the red cart', 18, 'J', 0], ['$K$ of your cart', p.m * p.v * p.v / 2, 'J', 1]]
  });

  /* a ball hits a wall: same change in momentum, short or long contact */
  S.impact = () => {
    const ta = .8, tc = 1.2;
    return {
      params: [['m', 'Mass', .1, .5, .1, .2, 'kg'], ['v', 'Speed before', 2, 10, 1, 5, 'm/s'], ['T', 'Contact time', 10, 100, 10, 20, 'ms']], opts: [['r', 'The ball', ['stops', 'bounces back at the same speed'], 0]], view: [104, 40],
      init: p => ({ x: 20, u: 0, v: p.v, J: p.m * p.v * (1 + p.r), F: 0, Fa: p.m * p.v * (1 + p.r) / (p.T / 1000) }),
      step(s, p) { const u = s.u = Math.max(0, Math.min(1, (s.t - ta) / tc)), done = u - Math.sin(2 * Math.PI * u) / (2 * Math.PI); s.F = 2 * s.Fa * Math.sin(Math.PI * u) ** 2; s.v = p.v * (1 - (1 + p.r) * done); const deep = 2 + p.T / 9; s.x = s.t < ta ? 20 + 62 * s.t / ta : u < 1 ? 82 + deep * (p.r ? Math.sin(Math.PI * u) : Math.sin(Math.PI / 2 * u)) : p.r ? 82 - 62 * (s.t - ta - tc) / ta : 82 + deep; s.done = u >= 1; return s.t >= ta + tc + (p.r ? ta : .3); },
      draw(s, p) { const pad = 2 + p.T / 9, out = [['gr', 2, 6, 102, 6], ['gr', 101, 6, 101, 38], ['bx', Math.max(86, s.x + 4), 8, 101 - Math.max(86, s.x + 4), 26, '', { f: s.u > 0 && s.u < 1 ? '#FFD9BD' : '#FFE9D6' }], ['ci', s.x, 21, 4, '', { f: 'o' }]]; if (Math.abs(s.v) > .05) out.push(vec(s.x, 30, s.v * 3, 0, '$v$', 'v')); if (s.F > s.Fa * .04) out.push(vec(s.x - 4, 21, -(4 + 26 * s.F / (2 * s.Fa)), 0, '$F$', 'F')); out.push(['tx', 90, 3, pad > 8 ? 'thick, soft pad' : pad > 5 ? 'pad' : 'hard pad', { s: 14, c: 'h' }]); return out; },
      graphs: (s, p) => { const top = nice(2 * s.Fa), T = p.T, f = t => t < 0 || t > T ? 0 : 2 * s.Fa * Math.sin(Math.PI * t / T) ** 2, end = Math.max(.01, s.u * T), pts = Array.from({ length: 41 }, (_, i) => [end * i / 40, f(end * i / 40)]); return [{ gx: [0, 100, 20, 'Time (ms)'], gy: [0, top, top / 4, 'Force (N)'], l: [[pts, { c: 'F' }]].concat(s.done ? [[[[0, s.Fa], [T, s.Fa]], { c: 'k', d: 1 }]] : []), fill: s.u > 0 ? [[0, end, 0, 'F']] : [], h: 150 }]; },
      out: (s, p) => [['Momentum before', p.m * p.v, 'kg·m/s', 1], ['Momentum now', sg(p.m * s.v) + ' kg·m/s'], ['Magnitude of the impulse', s.done ? A.fmt(s.J, 1) + ' N·s' : '–'], ['Average force', s.done ? A.fmt(s.Fa, 0) + ' N' : '–']]
    };
  };

  /* two carts on a track, one dimension; e = 0 stick, 1 elastic */
  S.crash = o => {
    const k = 8.4, X = x => 56 + x * k, W = 10, E = [0, 1, .5], tc = .14, gap = .6;
    return {
      params: [['mA', 'Mass of A', 1, 6, 1, 2, 'kg'], ['mB', 'Mass of B', 1, 6, 1, 4, 'kg'], ['vA', 'Velocity of A', -4, 6, 1, 4, 'm/s'], ['vB', 'Velocity of B', -6, 4, 1, 0, 'm/s']], opts: [['e', 'They', ['stick together', 'bounce (elastic)', 'bounce a little'], 0]], view: [112, o.cm ? 48 : 42], speed: .8,
      init(p) { const e = E[p.e], M = p.mA + p.mB, u = (p.mA * p.vA + p.mB * p.vB) / M, s = { a: -4.6, b: 1.2, vA: p.vA, vB: p.vB, P: p.mA * p.vA + p.mB * p.vB, uA: u - e * p.mB * (p.vA - p.vB) / M, uB: u + e * p.mA * (p.vA - p.vB) / M, hit: 0, u }; s.K0 = (p.mA * p.vA ** 2 + p.mB * p.vB ** 2) / 2; s.K1 = (p.mA * s.uA ** 2 + p.mB * s.uB ** 2) / 2; return s; },
      step(s, p, dt) { if (!s.on && !s.hit && s.b - s.a <= W / k + gap && p.vA > p.vB) s.on = s.t; const u = s.on ? Math.min(1, (s.t - s.on) / tc) : 0; s.vA = p.vA + (s.uA - p.vA) * u; s.vB = p.vB + (s.uB - p.vB) * u; if (u >= 1) s.hit = 1; s.a += s.vA * dt; s.b += s.vB * dt; rec(s, 'p', s.t, [p.mA * s.vA, p.mB * s.vB], .02); return s.t >= 4 || s.a < -5.6 || s.b > 5.2 || s.a > 5.2 || s.b < -5.6 || s.hit && s.t > s.on + 2.2; },
      draw(s, p) { const y0 = o.cm ? 15 : 9, out = [['gr', 2, y0, 110, y0]], h = m => 5 + m * 1.6; [['A', s.a, p.mA, 'b', s.vA, 'v'], ['B', s.b, p.mB, '#FFD9BD', s.vB, 'a']].forEach(([n, x, m, f, v, c]) => { out.push(['cart', X(x) - W / 2, y0, W, h(m), n, { r: 1.6, f }], ['tx', X(x), y0 - 4.4, m + ' kg', { s: 14 }]); if (Math.abs(v) > .04) out.push(vec(X(x) - v * 1.3, y0 + 23, v * 2.6, 0, '', c), ['tx', X(x), y0 + 26.5, '$' + sg(v) + '$ m/s', { s: 14, c }]); }); const l = X(s.a) + W / 2, r = X(s.b) - W / 2; if (r - l > .3) out.push(['sp', l, y0 + 4.6, l + Math.min(r - l, gap * k), y0 + 4.6, { r: 1.2, n: 4 }]); if (o.cm) { const c = (p.mA * s.a + p.mB * s.b) / (p.mA + p.mB); out.push(['dot', X(c), 7, '', {}], ['tx', X(c), 3.6, 'center of mass', { s: 13, c: 'h' }], ['ln', X(c), 8, X(c), y0 + 20, { d: 1, c: 'h', w: 1.3 }]); } return out; },
      graphs: (s, p) => { const all = [s.P, p.mA * p.vA, p.mB * p.vB, p.mA * s.uA, p.mB * s.uB], hi = Math.max(12, ...all.map(x => Math.ceil(x / 12) * 12)), lo = Math.min(0, ...all.map(x => -Math.ceil(-x / 12) * 12)); return [{ gx: [0, 4, 1, 'Time (s)'], gy: [lo, hi, 12, '$p$ (kg·m/s)'], l: [[col(s.p, 0, 1), { c: 'v' }], [col(s.p, 0, 2), { c: 'a' }], [(s.p || []).map(r => [r[0], r[1] + r[2]]), { c: 'p', d: 1 }]], h: 170, tx: s.p && s.p.length > 8 ? [[3.55, s.P + (hi - lo) * .07, 'total', { c: 'p', s: 13 }]] : [] }].concat(o.K ? [{ bars: [['before', s.K0 / Math.max(8, s.K0 / 6), 'v'], ['after', s.hit ? s.K1 / Math.max(8, s.K0 / 6) : null, 'v']], n: 6 }] : []); },
      out: s => [['Total momentum', sg(s.P, 0) + ' kg·m/s'], ['$v_A$', sg(s.vA) + ' m/s'], ['$v_B$', sg(s.vB) + ' m/s'], o.K ? ['Total $K$ before', s.K0, 'J', 0] : null, o.K ? ['Total $K$ after', s.hit ? A.fmt(s.K1, 0) + ' J' : '–'] : null]
    };
  };

  /* a spring pushes two carts apart */
  S.burst = o => {
    const k = 8.4, X = x => 56 + x * k, W = 10, t0 = .5, tc = .14;
    return {
      params: [['mA', 'Mass of A', 1, 6, 1, 2, 'kg'], ['mB', 'Mass of B', 1, 6, 1, 2, 'kg'], ['E', 'Energy of the spring', 2, 40, 1, 12, 'J'], ['v0', 'Initial velocity', 0, 3, 1, 0, 'm/s']], view: [112, 48], speed: .8,
      init(p) { const mu = p.mA * p.mB / (p.mA + p.mB), w = Math.sqrt(2 * p.E / mu), M = p.mA + p.mB, x0 = p.v0 ? -4 : 0; return { a: x0 - .9, b: x0 + .9, vA: p.v0, vB: p.v0, uA: p.v0 - w * p.mB / M, uB: p.v0 + w * p.mA / M, c0: (p.mA * (x0 - .9) + p.mB * (x0 + .9)) / M }; },
      step(s, p, dt) { const u = Math.max(0, Math.min(1, (s.t - t0) / tc)); s.vA = p.v0 + (s.uA - p.v0) * u; s.vB = p.v0 + (s.uB - p.v0) * u; s.a += s.vA * dt; s.b += s.vB * dt; s.done = u >= 1; return s.t >= 4 || s.a < -5.6 || s.b > 5.2; },
      draw(s, p) { const y0 = 15, h = m => 5 + m * 1.6, out = [['gr', 2, y0, 110, y0]]; [['A', s.a, p.mA, 'b', s.vA, 'v'], ['B', s.b, p.mB, '#FFD9BD', s.vB, 'a']].forEach(([n, x, m, f, v, c]) => { out.push(['cart', X(x) - W / 2, y0, W, h(m), n, { r: 1.6, f }], ['tx', X(x), y0 - 4.4, m + ' kg', { s: 14 }]); if (Math.abs(v) > .04) out.push(vec(X(x) - v * 1.3, y0 + 23, v * 2.6, 0, '', c), ['tx', X(x), y0 + 26.5 + (n === 'A' && X(s.b) - X(s.a) < 19 ? 3.6 : 0), '$' + sg(v) + '$ m/s', { s: 14, c }]); }); const l = X(s.a) + W / 2, r = X(s.b) - W / 2; out.push(['sp', l, y0 + 4.6, l + Math.min(r - l, 9), y0 + 4.6, { r: 1.5, n: 6 }]); const c = s.c0 + p.v0 * s.t; out.push(['dot', X(c), 7, '', {}], ['tx', X(c), 3.6, 'center of mass', { s: 13, c: 'h' }], ['ln', X(c), 8, X(c), y0 + 1, { d: 1, c: 'h', w: 1.3 }]); return out; },
      out: (s, p) => [['$p_A$', sg(p.mA * s.vA) + ' kg·m/s'], ['$p_B$', sg(p.mB * s.vB) + ' kg·m/s'], ['Sum', sg(p.mA * s.vA + p.mB * s.vB) + ' kg·m/s'], ['$K_A$', p.mA * s.vA ** 2 / 2, 'J', 1], ['$K_B$', p.mB * s.vB ** 2 / 2, 'J', 1]]
    };
  };

  /* someone walks on a raft, nothing pushes from outside */
  S.raft = () => {
    const k = 9.5, L = 4, T = 3.2;
    return {
      params: [['m', 'Mass of the person', 40, 100, 10, 60, 'kg'], ['M', 'Mass of the raft', 60, 300, 30, 120, 'kg']], view: [104, 48], init: p => ({ r: 0, q: 0, c: p.m * -2 / (p.m + p.M) }),
      step(s, p) { const u = Math.min(1, s.t / T), w = u * u * (3 - 2 * u) * L; s.r = -w * p.m / (p.m + p.M); s.q = w; return s.t >= T; },
      draw(s, p) { const X = x => 58 + x * k, x = X(s.r), y = 12, c = X(s.c); return [['fl', 2, 2, 100, 9, {}], ['bx', x - 23, 9, 46, 3 + p.M / 150, '', { f: '#D9B98A' }], ['man', X(s.r - 2 + s.q), y + p.M / 150, 24, { run: 1 }], ['ln', X(-2.42), 1, X(-2.42), 44, { d: 1, c: 'h', w: 1.3 }], ['tx', X(-2.42), 46, 'left end at the start', { s: 13, c: 'h' }], s.r < -.05 ? ['ar', X(-2.42), 26, X(-2.42 + s.r), 26, '', { c: 'v' }] : null, ['ln', c, 3, c, 38, { d: 1, c: 'x', w: 1.8 }], ['tx', c + 1, 40.5, 'center of mass', { s: 13, c: 'x' }]].filter(Boolean); },
      out: s => [['Walked on the raft', s.q, 'm', 1], ['The raft moved', sg(s.r, 2) + ' m'], ['The person moved, seen from the shore', sg(s.q + s.r, 2) + ' m']]
    };
  };

  /* two pucks seen from above, the hit is not central */
  S.glance = () => {
    const k = 7.4, R = .55, v = 5, X = x => 34 + x * k, Y = y => 28 + y * k;
    return {
      params: [['b', 'Off center by', -.8, .8, .1, .5, ''], ['mB', 'Mass of B', .5, 3, .5, 1, 'kg']], view: [104, 56], speed: .8,
      init(p) { const c = Math.sqrt(1 - p.b * p.b), n = [c, -p.b], q = 2 / (1 + p.mB) * v * c; return { A: [-3.6, p.b * 2 * R], B: [0, 0], uB: [q * n[0], q * n[1]], uA: [v - p.mB * q * n[0], -p.mB * q * n[1]], t0: (3.6 - 2 * R * c) / v }; },
      step(s, p, dt) { s.hit = s.t >= s.t0; if (!s.hit) s.A[0] += v * dt; else { s.A[0] += s.uA[0] * dt; s.A[1] += s.uA[1] * dt; s.B[0] += s.uB[0] * dt; s.B[1] += s.uB[1] * dt; } return s.t > s.t0 + 1 || [s.A, s.B].some(q => q[0] > 8 || Math.abs(q[1]) > 2.2); },
      draw(s, p) { const a = s.A, b = s.B, out = [['ln', 2, Y(0), 102, Y(0), { d: 1, c: 'l', w: 1.4 }], ['ci', X(b[0]), Y(b[1]), R * k, 'B', { f: '#FFD9BD' }], ['ci', X(a[0]), Y(a[1]), R * k, 'A', { f: 'b' }]], q = 2.1; if (!s.hit) out.push(vec(X(a[0]) + R * k, Y(a[1]), v * q, 0, '$p$', 'p')); else [[a, s.uA, 1, '$p_A$', 'v'], [b, s.uB, p.mB, '$p_B$', 'a']].forEach(([z, u, m, l, c]) => { const w = Math.hypot(...u); if (w > .05) out.push(vec(X(z[0]) + u[0] / w * R * k, Y(z[1]) + u[1] / w * R * k, u[0] * m * q, u[1] * m * q, l, c)); }); return out; },
      graphs: (s, p) => { const q = 7, h = 46, y0 = h / 2, d = [['ar', 6, y0, 6 + v * q, y0, '$p$', { c: 'p' }]]; if (s.hit) d.push(['ar', 6, y0, 6 + s.uA[0] * q, y0 + s.uA[1] * q, '$p_A$', { c: 'v', at: 'm' }], ['ar', 6 + s.uA[0] * q, y0 + s.uA[1] * q, 6 + v * q, y0, '$p_B$', { c: 'a', at: 'm' }]); return [{ w: 52, h, d, alt: 'The momentum vectors of A and B after the hit add up to the momentum before.' }]; },
      out: (s, p) => [['$p_x$ of A and B (kg·m/s)', s.hit ? sg(s.uA[0]) + ' and ' + sg(p.mB * s.uB[0]) : sg(v) + ' and 0'], ['$p_y$ of A and B (kg·m/s)', s.hit ? sg(s.uA[1]) + ' and ' + sg(p.mB * s.uB[1]) : '0 and 0'], ['Sum', '5.0 kg·m/s along $x$, 0 along $y$'.replace(/\$/g, '')]]
    };
  };
})(window.APCSA);
