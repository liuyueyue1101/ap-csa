/* sims-6.js - experiments for Unit 6, Energy and Momentum of Rotating Systems. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, raw = String.raw, { rec, col, vec } = A, D = Math.PI / 180, g = 10, PI = Math.PI;
  const on = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
  const bars = (list, n, neg) => ({ bars: list, n, neg });

  /* two disks, equal pull at the rim, for the same time or over the same length of string */
  S.pull2 = () => {
    const M = 2, R = .5, B = [.5, 1], k = 26;
    return {
      params: [['F', 'Pull', 1, 5, 1, 4, 'N']], opts: [['w', 'Pull both', ['for the same time (2 s)', 'over the same length of string (2 m)'], 0]], view: [104, 60],
      init: p => ({ I: B.map(b => b * M * R * R), th: [0, 0], w: [0, 0], end: [0, 0] }),
      step(s, p) { const a = s.I.map(I => p.F * R / I), T = a.map(x => p.w ? Math.sqrt(2 * (2 / R) / x) : 2); a.forEach((x, i) => { const t = Math.min(s.t, T[i]); s.w[i] = x * t; s.th[i] = x * t * t / 2 + x * T[i] * Math.max(0, s.t - T[i]); s.end[i] = s.t >= T[i]; }); return s.end.every(Boolean); },
      draw(s, p) { const out = []; [['disk', 27, 'b'], ['hoop', 78, '#FFD9BD']].forEach(([n, x, f], i) => { const r = R * k; out.push(['ci', x, 34, r, '', { f, w: 2 }]); if (i) out.push(['ci', x, 34, r * .78, '', { f: 'w' }]); [0, 1, 2].forEach(j => out.push(['ln', ...on(x, 34, i ? r * .78 : r, s.th[i] + j * PI / 3), ...on(x, 34, i ? -r * .78 : -r, s.th[i] + j * PI / 3), { w: i ? 1.2 : 1.6, c: i ? 'h' : 'k' }])); out.push(['tx', x, 53, n, { b: 1 }]); if (!s.end[i]) out.push(vec(x - r, 34, 0, -8 - p.F * 2.2, '$F$', 'F')); else out.push(['tx', x, 14, 'pull finished', { s: 15, c: 'h' }]); }); return out; },
      graphs: (s, p) => [bars([['disk: $L$', s.I[0] * s.w[0], 'p'], ['hoop', s.I[1] * s.w[1], 'p']], 6), bars([['disk: $K$', s.I[0] * s.w[0] ** 2 / 2 / 9, 'v'], ['hoop', s.I[1] * s.w[1] ** 2 / 2 / 9, 'v']], 6)],
      out: s => [[raw`$\omega$ of the disk`, s.w[0], 'rad/s', 1], [raw`$\omega$ of the hoop`, s.w[1], 'rad/s', 1], ['$L$ of the disk', s.I[0] * s.w[0], 'kg·m²/s', 1], ['$L$ of the hoop', s.I[1] * s.w[1], 'kg·m²/s', 1], ['$K$ of the disk', s.I[0] * s.w[0] ** 2 / 2, 'J', 1], ['$K$ of the hoop', s.I[1] * s.w[1] ** 2 / 2, 'J', 1]]
    };
  };

  /* an object passes a point on a straight line */
  S.passby = () => {
    const k = 9.4, X = x => 49 + x * k, Y = y => 8 + y * k;
    return {
      params: [['b', 'Distance of the line from O', 0, 3, .5, 2, 'm'], ['v', 'Speed', 1, 4, 1, 2, 'm/s']], view: [104, 48], init: () => ({ x: -4.4 }), step(s, p) { s.x = -4.4 + p.v * s.t; return s.x >= 3.7; },
      draw(s, p) { const x = X(s.x), y = Y(p.b); return [['ln', 2, y, 102, y, { d: 1, c: 'h', w: 1.3 }], ['ln', X(0), Y(0), x, y, { w: 1.8 }], p.b ? ['ar', X(0), Y(0), X(0), y, '', { c: 'x' }] : null, p.b ? ['tx', X(0) + 6, (Y(0) + y) / 2, '$r_\\perp$', { c: 'x' }] : null, Math.abs(s.x) > .8 ? ['tx', (X(0) + x) / 2 + (s.x < 0 ? -3 : 3), (Y(0) + y) / 2 - 2.5, '$r$'] : null, ['dot', X(0), Y(0), 'O', { p: 's' }], ['ci', x, y, 2, '', { f: 'o' }], vec(x + 2, y, p.v * 4, 0, '$v$', 'v', { l: [-24, -14] })].filter(Boolean); },
      out(s, p) { const r = Math.hypot(s.x, p.b), sn = r ? p.b / r : 0; return [['$r$', r, 'm', 2], [raw`$\sin\theta$`, sn, '', 2], [raw`$r\sin\theta$`, r * sn, 'm', 2], ['Magnitude of $L$ about O (mass 1 kg)', p.b * p.v, 'kg·m²/s', 2]]; }
    };
  };

  /* a skater pulls the arms in */
  S.arms = () => {
    const I = r => 1 + 8 * r * r, k = 26, cx = 34, cy = 32, t1 = 2.2, t2 = 1, T = 5.4;
    return {
      params: [['r0', 'Arms at the start', .3, 1, .1, 1, 'm'], ['r1', 'Arms at the end', .3, 1, .1, .5, 'm'], ['w0', 'Angular velocity at the start', .5, 2, .5, 1, 'rad/s']], view: [68, 64],
      init: p => ({ th: 0, r: p.r0, w: p.w0, L: I(p.r0) * p.w0 }), step(s, p, dt) { const u = Math.max(0, Math.min(1, (s.t - t1) / t2)); s.r = p.r0 + (p.r1 - p.r0) * u; s.w = s.L / I(s.r); s.th += s.w * dt; s.done = u >= 1; rec(s, 'q', s.t, [s.w], .04); return s.t >= T; },
      draw(s) { const a = on(cx, cy, s.r * k, s.th), b = on(cx, cy, -s.r * k, s.th), out = [['ci', cx, cy, 28, '', { f: '#F4F9FC', c: 'l' }], ['ln', ...a, ...b, { w: 5, c: 'h' }], ['ci', ...a, 3.2, '4 kg', { f: 'o', s: 14 }], ['ci', ...b, 3.2, '4 kg', { f: 'o', s: 14 }], ['ci', cx, cy, 5, '', { f: 'b' }], ['ln', cx, cy, ...on(cx, cy, 5, s.th + PI / 2), { w: 2.4 }]]; return out; },
      graphs: (s, p) => [bars([['$I$', I(s.r) / I(p.r0), 'h'], [raw`$\omega$`, s.w / p.w0, 'v'], ['$L$', 1, 'p'], ['$K$', s.w / p.w0, 'a']], 6)],
      out: s => [['Rotational inertia', I(s.r), 'kg·m²', 2], ['Angular velocity', s.w, 'rad/s', 2], ['Angular momentum', s.L, 'kg·m²/s', 1], ['Kinetic energy', s.L * s.w / 2, 'J', 1]]
    };
  };

  /* clay lands on a turntable */
  S.land = () => {
    const I0 = 2, k = 26, cx = 34, cy = 32, t1 = 1.6, T = 4.6;
    return {
      params: [['m', 'Mass of the clay', .5, 4, .5, 1, 'kg'], ['r', 'It lands at the distance', 0, 1, .1, 1, 'm'], ['w0', 'Angular velocity before', 1, 6, 1, 4, 'rad/s']], view: [68, 64],
      init: p => ({ th: 0, w: p.w0, w1: I0 * p.w0 / (I0 + p.m * p.r * p.r) }), step(s, p, dt) { s.on = s.t >= t1; s.w = s.on ? s.w1 : p.w0; if (s.on && s.a === undefined) s.a = PI / 2 - s.th; s.th += s.w * dt; rec(s, 'q', s.t, [s.w], .04); return s.t >= T; },
      draw(s, p) { const out = [['ci', cx, cy, k, '', { f: '#F1E6D6' }]]; [0, 1, 2, 3].forEach(j => out.push(['ln', cx, cy, ...on(cx, cy, k, s.th + j * PI / 2), { w: j ? 1.2 : 3, c: j ? 'h' : 'k' }])); const q = on(cx, cy, p.r * k, s.on ? s.th + s.a : PI / 2), z = 2 + p.m * .7; out.push(['dot', cx, cy, '', {}], ['ci', ...q, s.on ? z : z * (1.9 - .9 * s.t / t1), '', { f: 'o', d: s.on ? 0 : 1 }]); return out; },
      graphs: (s, p) => [{ gx: [0, 5, 1, 'Time (s)'], gy: [0, 6, 2, raw`$\omega$ (rad/s)`], l: [[col(s.q, 0, 1), { c: 'v' }]], h: 170 }],
      out: (s, p) => [['Rotational inertia', I0 + (s.on ? p.m * p.r * p.r : 0), 'kg·m²', 2], ['Angular velocity', s.w, 'rad/s', 2], ['Angular momentum', I0 * p.w0, 'kg·m²/s', 1], ['Kinetic energy', I0 * p.w0 * s.w / 2, 'J', 1]]
    };
  };

  /* two shapes roll down a ramp */
  S.race = () => {
    const SH = ['hoop', 'solid disk', 'solid ball', 'block without friction'], BE = [1, .5, .4, 0], L = 3, k = 22;
    return {
      opts: [['a', 'Shape A', SH, 0], ['b', 'Shape B', SH, 1]], params: [['th', 'Angle of the ramp', 10, 40, 5, 20, '°'], ['R', 'Radius of A', .1, .3, .05, .2, 'm'], ['m', 'Mass of A', 1, 5, 1, 2, 'kg']], view: [104, 66], speed: .8,
      init: p => ({ x: [0, 0], v: [0, 0], ac: [p.a, p.b].map(i => g * Math.sin(p.th * D) / (1 + BE[i])), T: [0, 0] }),
      step(s) { s.ac.forEach((a, i) => { const T = Math.sqrt(2 * L / a), t = Math.min(s.t, T); s.x[i] = a * t * t / 2; s.v[i] = a * t; if (s.t >= T) s.T[i] = T; }); return s.T.every(Boolean); },
      draw(s, p) { const out = [], H = L * k * Math.sin(p.th * D) + 6; [['A', p.a, 'b', p.R, 0], ['B', p.b, '#FFD9BD', .2, 1]].forEach(([n, i, f, R, j]) => { const y0 = j ? 3 : 34, len = L * k + 14, dr = 5 + p.th * .35, z = Math.max(3.2, R * 20), x = len - 5 - z - s.x[j] * k, q = -s.x[j] * k / z; out.push(['ramp', 14, y0, len, dr, { lab: '' }], ['on', 14, y0, dr, [i === 3 ? ['bx', x - z * .8, .2, z * 1.6, z * 1.5, n, { f }] : ['ci', x, z + .2, z, '', { f: i === 0 ? 'w' : f, w: i === 0 ? 5 : 2, c: 'k' }], i === 3 ? null : ['ln', x, z + .2, ...on(x, z + .2, z, -q + PI / 2), { w: 2 }], ['ln', 5, 0, 5, 7, { c: 'r', w: 2.4 }]]], ['tx', 7, y0 + 7, n, { b: 1 }]); if (s.T[j]) out.push(['tx', 30, y0 + 19, A.fmt(s.T[j], 2) + ' s', { s: 15 }]); }); return out; },
      graphs: (s, p) => [bars([['A: along', s.v[0] ** 2 / 2 / 3.2, 'v'], ['spin', BE[p.a] * s.v[0] ** 2 / 2 / 3.2, 'a']], 6), bars([['B: along', s.v[1] ** 2 / 2 / 3.2, 'v'], ['spin', BE[p.b] * s.v[1] ** 2 / 2 / 3.2, 'a']], 6)],
      out: (s, p) => [['Acceleration of A', s.ac[0], 'm/s²', 2], ['Acceleration of B', s.ac[1], 'm/s²', 2], ['Speed of A', s.v[0], 'm/s', 2], ['Speed of B', s.v[1], 'm/s', 2]]
    };
  };

  /* a ball that slides first and rolls later */
  S.slip = () => {
    const mu = .15, R = .11, B = .4, k = 6;
    return {
      opts: [['w', 'Start', ['fast, without spin', 'spinning in place'], 0]], view: [104, 40], speed: .8,
      init: p => ({ x: 0, v: p.w ? 0 : 7, u: p.w ? 7 : 0, th: 0, k0: p.w ? B * 49 : 49 }), step(s, p, dt) { const d = s.v - s.u; if (Math.abs(d) < .02) { s.u = s.v; s.roll = s.roll || s.t; } if (!s.roll) { const q = Math.sign(d); s.v -= q * mu * g * dt; s.u += q * mu * g / B * dt; } s.x += s.v * dt; s.th += s.u * k / 6.5 * dt; rec(s, 'q', s.t, [s.v, s.u], .02); return s.roll && s.t > s.roll + .8 || s.x > 14.2; },
      draw(s, p) { const x = 10 + s.x * k, z = 6.5, d = s.v - s.u, out = [['gr', 2, 8, 102, 8], ['ci', x, 8 + z, z, '', { f: '#C9D8F5' }], ['ln', x, 8 + z, ...on(x, 8 + z, z, PI / 2 - s.th), { w: 2.4 }]]; if (s.v > .1) out.push(vec(x, 27, s.v * 3, 0, '$v$', 'v')); if (!s.roll) out.push(vec(x, 6.4, -Math.sign(d) * 9, 0, '$F_f$', 'F')); out.push(['tx', 52, 36, s.roll ? 'rolls without slipping' : 'slips', { s: 15, c: s.roll ? 'g' : 'a' }]); return out; },
      graphs: s => [{ gx: [0, 2.5, .5, 'Time (s)'], gy: [0, 8, 2, 'm/s'], l: [[col(s.q, 0, 1), { c: 'v' }], [col(s.q, 0, 2), { c: 'a' }]], h: 170, tx: [[1.9, 7.2, '$v$', { c: 'v' }], [2.25, 7.2, '$R\\omega$', { c: 'a' }]] }],
      out: s => [['$v$', s.v, 'm/s', 2], [raw`$R\omega$`, s.u, 'm/s', 2], ['Kinetic energy, compared with the start', 100 * (s.v ** 2 + B * s.u ** 2) / s.k0, '%', 0]]
    };
  };

  /* a satellite; speeds in units of the speed for a circle */
  S.orbit = () => {
    const k = 13.5, cx = 46, cy = 34;
    return {
      dt: 1 / 600, speed: 1.6, params: [['v', 'Speed at the start (1 = circle)', .8, 1.5, .05, 1.2, '']], view: [100, 68],
      init: p => ({ x: 1, y: 0, vx: 0, vy: p.v, tr: [[1, 0]], a: 0, q: Math.min(1.7, 3.1 / (p.v * p.v < 1.8 ? Math.max(1, 2 / (2 - p.v * p.v) - 1) : 9)) }),
      step(s, p, dt) { const f = () => { const r = Math.hypot(s.x, s.y), q = -1 / (r * r * r); return [s.x * q, s.y * q]; }; let a = f(); s.vx += a[0] * dt / 2; s.vy += a[1] * dt / 2; const b = Math.atan2(s.y, s.x); s.x += s.vx * dt; s.y += s.vy * dt; let d = Math.atan2(s.y, s.x) - b; if (d < -PI) d += 2 * PI; s.a += d; a = f(); s.vx += a[0] * dt / 2; s.vy += a[1] * dt / 2; if (!(Math.round(s.t / dt) % 12)) s.tr.push([s.x, s.y]); const r = Math.hypot(s.x, s.y); s.min = Math.min(s.min || 9, r); s.max = Math.max(s.max || 0, r); if (s.a >= 2 * PI) return s.round = true; if (r > 8) return s.away = true; return s.t > 60; },
      draw(s, p) { const q = s.q, X = x => cx + x * k * q, Y = y => cy + y * k * q; const out = [['ci', cx, cy, 4.2 * q, '', { f: '#9DC4E8' }], ['pa', s.tr.map(t => [X(t[0]), Y(t[1])]), { c: 'v', w: 1.8 }], ['ci', X(s.x), Y(s.y), 1.5, '', { f: 'o' }]], w = Math.hypot(s.vx, s.vy); out.push(vec(X(s.x), Y(s.y), s.vx * 7, s.vy * 7, '', 'v')); if (s.away) out.push(['tx', 50, 5, p.v * p.v >= 2 ? 'It is gone and will never come back.' : 'Very slow now. One day it will come back.', { s: 15 }]); return out; },
      graphs(s) { const r = Math.hypot(s.x, s.y), K = (s.vx ** 2 + s.vy ** 2) / 2, U = -1 / r; return [bars([['$K$', K * 3, 'v'], ['$U_G$', U * 3, 'x'], ['sum', (K + U) * 3, 'h']], 5, 7)]; },
      out(s) { const r = Math.hypot(s.x, s.y); return [['Distance (start = 1)', r, '', 2], ['Speed (circle = 1)', Math.hypot(s.vx, s.vy), '', 2], ['Angular momentum', s.x * s.vy - s.y * s.vx, '', 2]]; }
    };
  };
})(window.APCSA);
