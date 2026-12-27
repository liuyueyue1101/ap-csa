/* sims-8.js - experiments for Unit 8, Fluids. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, raw = String.raw, { rec, col, vec } = A, g = 10, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /* the same dots every time: positions between 0 and 1 */
  const DOTS = Array.from({ length: 90 }, (_, i) => [(.5 + i * .7548777) % 1, (.5 + i * .5698403) % 1]);

  /* mass, volume, density */
  S.dens = () => ({
    still: true, params: [['m', 'Mass', .1, 4, .1, 1, 'kg'], ['V', 'Volume', .1, 1, .1, .5, 'L']], view: [104, 48],
    draw(s, p) {
      const a = 30 * Math.cbrt(p.V), x0 = 22 - a / 2, y0 = 6, n = Math.min(90, Math.round(p.m * 22)), rho = p.m / p.V, X = r => 46 + clamp(Math.log10(r / .1) / Math.log10(400), 0, 1) * 52, out = [['gr', 2, y0, 42, y0], ['bx', x0, y0, a, a, '', { f: '#EEF4FA' }]];
      DOTS.slice(0, n).forEach(d => out.push(['ci', x0 + 1.5 + d[0] * (a - 3), y0 + 1.5 + d[1] * (a - 3), .85, '', { f: 'h', w: .8 }]));
      out.push(['ln', 46, 16, 98, 16, { w: 2 }], ['tx', 72, 44, 'density (kg/L)', { s: 16 }]); [[.1, '0.1'], [1, '1'], [10, '10']].forEach(([v, t]) => out.push(['ln', X(v), 14.6, X(v), 17.4, { w: 1.6 }], ['tx', X(v), 11, t, { s: 15, t: 1 }]));
      [[.7, 'wood', 0], [1, 'water', 1], [2.7, 'aluminum', 0], [7.9, 'iron', 1], [19.3, 'gold', 0]].forEach(([v, t, k]) => out.push(['ln', X(v), 17, X(v), k ? 28 : 21, { c: 'l', w: 1.4 }], ['dot', X(v), 16, '', { c: 'x', r: 3 }], ['tx', X(v), k ? 30.5 : 23.5, t, { s: 14, c: 'x' }])); out.push(['ar', X(rho), 2.5, X(rho), 14.8, '', { c: 'a', w: 3.4 }]); return out;
    },
    out: (s, p) => [['Density', p.m / p.V, 'kg/L', 2], ['Density', p.m / p.V * 1000, 'kg/m³', 0]]
  });

  /* a sensor in a tank */
  S.depth = () => {
    const F = [1000, 800, 1250], z = 11, top = 52, cx = 38, wide = [[[-26, 26], [-26, 26]], [[-14, 14], [-34, 34]], [[-32, 32], [-9, 9]]];
    return {
      still: true, opts: [['f', 'Fluid', ['water', 'oil', 'glycerin'], 0], ['w', 'Tank', ['straight', 'wide at the top', 'narrow at the top'], 0]], params: [['h', 'Depth of the sensor', 0, 4, .1, 1, 'm']], view: [76, 60], drag(id, x, y, p) { p.h = clamp(Math.round((top - y) / z * 10) / 10, 0, 4); },
      draw(s, p) { const [b, t] = wide[p.w], y0 = top - 4 * z, y = top - p.h * z, r = .8 + p.h * F[p.f] / 1000 * 1.35, c = ['b', '#FBE7B2', '#D9E8D0'][p.f], out = [['pa', [[cx + b[0], y0], [cx + b[1], y0], [cx + t[1], top], [cx + t[0], top]], { z: 1, f: c, c: 'n' }], ['ln', cx + t[0], top, cx + t[1], top, { c: '#4C8FBF', w: 2 }]], e = q => { const k = 4.6 / 44; return [cx + t[q] + (t[q] - b[q]) * k, top + 4.6]; }; out.push(['pa', [e(0), [cx + b[0], y0], [cx + b[1], y0], e(1)], { w: 3 }]); if (p.h > .05) { out.push(['ln', cx, top, cx, y, { d: 1, c: 'h', w: 1.3 }], ['tx', cx + 1.5, (top + y) / 2, '$h$', { a: 's', c: 'h' }]); [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => d[1] >= 0 || y - 2.6 - r * 1.6 > y0).forEach(d => out.push(['ar', cx + d[0] * (2.6 + r * 1.6), y + d[1] * (2.6 + r * 1.6), cx + d[0] * 2.2, y + d[1] * 2.2, '', { c: 'F', w: 2.4 }])); } out.push(['han', cx, y, 'h', { t: 'Depth' }]); return out; },
      graphs: (s, p) => [{ gx: [0, 4, 1, 'Depth (m)'], gy: [0, 160, 40, 'Absolute pressure (kPa)'], l: [[[[0, 100], [4, 100 + F[p.f] / 25]], { c: 'x' }]], pt: [[p.h, 100 + F[p.f] * p.h / 100, '', { c: 'o', r: 6 }]], h: 190 }],
      out: (s, p) => [['Gauge pressure', F[p.f] * p.h / 100, 'kPa', 1], ['Absolute pressure', 100 + F[p.f] * p.h / 100, 'kPa', 1]]
    };
  };

  /* float or sink */
  S.float = () => {
    const F = [800, 1000, 1200];
    return {
      still: true, opts: [['f', 'Fluid', ['oil (800)', 'water (1000)', 'salt water (1200)'], 1]], params: [['r', 'Density of the block', 200, 1500, 100, 600, 'kg/m³'], ['V', 'Volume of the block', 1, 4, 1, 2, 'L']], view: [84, 66],
      init(p) { const f = Math.min(1, p.r / F[p.f]); return { f, W: p.r * p.V / 1000 * g, B: F[p.f] * f * p.V / 1000 * g, sink: p.r > F[p.f] }; },
      draw(s, p) { const a = 9.5 * Math.cbrt(p.V), lev = 48, y = s.sink ? 12 : p.r === F[p.f] ? 24 : lev - s.f * a, cx = 40, k = .28, out = [['cup', 10, 12, 60, 46, 36, { f: ['#FBE7B2', 'b', '#BFDDF0'][p.f] }], ['bx', cx - a / 2, y + .3, a, a, '', { f: '#D9B98A' }], ['ln', cx - a / 2, lev, cx + a / 2, lev, { c: '#4C8FBF', w: 1.4, d: 1 }]], m = y + a / 2; if (y + a < lev) out.pop(); const cap = v => v * k; out.push(vec(cx - 2, m, 0, cap(s.B), '$F_b$', 'x', { l: [-16, 8] }), vec(cx + 2, m, 0, -cap(s.W), '$F_g$', 'F', { l: [16, -6] })); if (s.sink) out.push(vec(cx + 6.5, m, 0, cap(s.W - s.B), '$F_N$', 'k', { l: [16, 4] })); return out.filter(Boolean); },
      out: s => [['Weight', s.W, 'N', 0], ['Buoyant force', s.B, 'N', 0], ['Under the surface', s.f * 100, '%', 0], ['', s.sink ? 'sinks' : s.f === 1 ? 'hovers' : 'floats']]
    };
  };

  /* a metal block on a spring scale goes down into water */
  S.lower = () => {
    const z = 150, lev = 26, H = .1;
    return {
      params: [['m', 'Mass', 1, 3, .5, 2, 'kg'], ['V', 'Volume', .2, .6, .1, .5, 'L']], view: [84, 78], init: () => ({ d: -.03 }), step(s, p) { s.d = Math.min(.15, -.03 + .04 * s.t); s.u = clamp(s.d / H, 0, 1); s.B = 1000 * p.V / 1000 * s.u * g; s.T = p.m * g - s.B; rec(s, 'q', s.t, [s.d * 100, s.T], .05); return s.d >= .15; },
      draw(s, p) { const w = 7 + p.V * 16, y = lev - s.d * z, h = H * z, u = s.u || 0, T = s.T === undefined ? p.m * g : s.T, cx = 34, out = [['cup', 8, 2, 52, 32, lev - 2, {}], ['bx', cx - w / 2, y, w, h, '', { f: '#B9C2CF' }]]; if (u > 0) out.push(['fl', cx - w / 2, y, w, u * h, { f: '#8FB6D6', op: .6, top: 0 }]); out.push(['ln', cx, y + h, cx, y + h + 13, { w: 1.6 }], ['bx', cx - 4.5, y + h + 13, 9, 15, '', { f: 'w' }], ['ln', cx - 3, y + h + 26 - T * .36, cx + 3, y + h + 26 - T * .36, { c: 'r', w: 3 }], ['tx', cx + 7, y + h + 20, A.fmt(T, 1) + ' N', { a: 's', b: 1, s: 18 }]); return out; },
      graphs: s => [{ gx: [0, 15, 5, 'Depth of the lower face (cm)'], gy: [0, 30, 10, 'Scale (N)'], l: [[col(s.q, 1, 2).filter(q => q[0] >= 0), { c: 'F' }]], h: 190 }],
      out: (s, p) => [['Weight', p.m * g, 'N', 1], ['Buoyant force', s.B || 0, 'N', 1], ['Scale', s.T === undefined ? p.m * g : s.T, 'N', 1]]
    };
  };

  /* a pipe with a wide and a narrow part. Every dot keeps its lane, all of them carry the same flow */
  S.pipe = () => {
    const x0 = 4, x1 = 100, a = 46, b = 58, yc = 13, hh = A0 => 2.35 * Math.sqrt(A0);
    const area = (p, x) => { const u = clamp((x - a) / (b - a), 0, 1), s = u * u * (3 - 2 * u); return p.A1 + (p.A2 - p.A1) * s; };
    return {
      params: [['A1', 'Area on the left', 2, 6, 1, 6, 'cm²'], ['A2', 'Area on the right', 2, 6, 1, 3, 'cm²'], ['v1', 'Speed on the left', .5, 1.5, .5, 1, 'm/s']], view: [104, 58],
      init(p) { const c = [0]; for (let x = x0; x < x1; x += .5) c.push(c[c.length - 1] + area(p, x + .25) * .5); return { c, all: c[c.length - 1], q: 0, v2: p.A1 * p.v1 / p.A2 }; }, step(s, p, dt) { s.q += p.A1 * p.v1 * 14 * dt; return s.t >= 7; },
      draw(s, p) {
        const xs = Array.from({ length: 49 }, (_, i) => x0 + i * 2), up = xs.map(x => [x, yc + hh(area(p, x))]), dn = xs.map(x => [x, yc - hh(area(p, x))]), out = [['pa', up.concat(dn.slice().reverse()), { z: 1, f: 'b', c: 'n' }], ['pa', up, { w: 3 }], ['pa', dn, { w: 3 }]];
        for (let i = 0; i < 54; i++) { const q = ((i * .61803) % 1 * s.all + s.q) % s.all; let lo = 0, hi = s.c.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (s.c[m] > q) hi = m; else lo = m; } const x = x0 + .5 * (lo + (q - s.c[lo]) / (s.c[hi] - s.c[lo])), lane = ((i * 7) % 9 - 4) / 5; out.push(['ci', x, yc + lane * hh(area(p, x)), .75, '', { f: 'v', c: 'n', w: 0 }]); }
        const P1 = 22, P2 = P1 + .5 * (p.v1 ** 2 - s.v2 ** 2) * 2.2; [[24, P1, p.A1], [80, P2, p.A2]].forEach(([x, h, A0]) => { const y = yc + hh(A0); out.push(['fl', x - 2, y - .6, 4, Math.max(.6, 12 + h - y + .6), {}], ['ln', x - 2, y, x - 2, 55, { w: 2.4 }], ['ln', x + 2, y, x + 2, 55, { w: 2.4 }]); });
        out.push(vec(12, yc, p.v1 * 5, 0, '', 'a'), vec(74, yc, s.v2 * 5, 0, '', 'a')); return out;
      },
      out: (s, p) => [['Speed on the left', p.v1, 'm/s', 2], ['Speed on the right', s.v2, 'm/s', 2], ['Flow rate', p.A1 * p.v1 / 10, 'L/s', 2], [raw`$P_{\text{left}} - P_{\text{right}}$`, .5 * (s.v2 ** 2 - p.v1 ** 2), 'kPa', 2]]
    };
  };

  /* water shoots out of a hole */
  S.jet = () => {
    const z = 17.5, y0 = 4, x0 = 34;
    return {
      params: [['H', 'Water level', 1, 3, .2, 2, 'm'], ['y', 'Height of the hole', .2, 2.8, .2, .6, 'm']], view: [104, 62], speed: .7,
      init(p) { const h = Math.max(0, p.H - p.y), v = Math.sqrt(2 * g * h), T = Math.sqrt(2 * p.y / g); return { h, v, T, R: v * T, o: [] }; }, step(s) { s.u = Math.min(1, s.t / s.T); return s.t >= s.T + .6 || !s.v; },
      draw(s, p) { const Y = y => y0 + y * z, out = [['gr', 2, y0, 102, y0], ['fl', 6, y0 + .3, x0 - 6, p.H * z, {}], ['ln', 6, y0, 6, Y(3.15), { w: 3 }], ['ln', x0, Y(p.y + .05), x0, Y(3.15), { w: 3 }], ['ln', x0, y0, x0, Y(p.y - .05), { w: 3 }]]; if (s.h > .01) out.push(['dim', 24, Y(p.y), 24, Y(p.H), '$h$'], ['ln', 20, Y(p.y), x0, Y(p.y), { d: 1, c: 'h', w: 1.3 }]); if (s.u && s.v) out.push(['pa', Array.from({ length: 25 }, (_, i) => { const t = s.T * s.u * i / 24; return [x0 + s.v * t * z, Y(p.y - g * t * t / 2)]; }), { c: '#4C8FBF', w: 5 }]); return out; },
      out: (s, p) => [['Depth of the hole below the surface', s.h, 'm', 1], ['Speed at the hole', s.v, 'm/s', 2], ['The jet lands at', s.R, 'm', 2]]
    };
  };
})(window.APCSA);
