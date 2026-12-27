/* sims-7.js - experiments for Unit 7, Oscillations. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, raw = String.raw, { rec, col, vec } = A, D = Math.PI / 180, g = 10, PI = Math.PI;
  const T = (m, k) => 2 * PI * Math.sqrt(m / k);
  /* block on a spring; y0: height of the floor, X0: rest position of the block's center, z: units per metre */
  const slider = (x, y0, X0, z, b, lab, f, o) => { const X = X0 + x * z, w = b || 11; return [['gr', 2, y0, 102, y0], ['gr', 2, y0 + (o && o.wall || 15), 2, y0], ['ln', X0, y0, X0, y0 + w + 4, { d: 1, c: 'h', w: 1.3 }], ['sp', 2, y0 + w / 2, X - w / 2, y0 + w / 2, { r: 2, n: 14 }], ['bx', X - w / 2, y0 + .3, w, w, lab || '', { f: f || 'b' }]]; };

  /* one oscillator. o.m: 'x' position, 'g' three graphs, 'e' energy */
  S.osc = o => {
    const mode = o.m || 'x', z = 70, X0 = 58, y0 = 5;
    return {
      params: [['A', 'Pulled out by', .1, .5, .1, .4, 'm'], ['m', 'Mass', .5, 4, .5, 1, 'kg'], ['k', 'Spring constant', 10, 40, 10, 10, 'N/m']], view: [104, mode === 'x' ? 34 : 38],
      init: p => ({ x: p.A, v: 0, a: -p.k / p.m * p.A, T: T(p.m, p.k) }),
      step(s, p) { const w = 2 * PI / s.T; s.x = p.A * Math.cos(w * s.t); s.v = -p.A * w * Math.sin(w * s.t); s.a = -w * w * s.x; rec(s, 'q', s.t, [mode === 'g' ? s.x / p.A : s.x, s.v / (p.A * w), s.a / (p.A * w * w)], .03); return s.t >= 2 * s.T; },
      draw(s, p) { const X = X0 + s.x * z, F = -p.k * s.x, out = slider(s.x, y0, X0, z, 11, A.fmt(p.m) + ' kg'); out.push(['tx', X0, y0 + 19, '$x = 0$', { s: 15, c: 'h', halo: 0 }]); out.push(vec(X, y0 + 23, F * Math.min(3.4, 38 / (p.k * p.A)), 0, '$F_s$', 'F')); if (mode !== 'x') out.push(vec(X, y0 + 27.5, s.v * 11, 0, '$v$', 'v', { l: [0, 0] })); return out.filter(Boolean); },
      graphs(s, p) {
        const gx = [0, 8, 2, ''], ax = i => ({ gx: i === 3 ? [0, 8, 2, 'Time (s)'] : gx, gy: [-1, 1, 1, ['', '$x$', '$v$', '$a$'][i]], yt: [[1, 'max'], [0, '0'], [-1, '−max']], l: [[col(s.q, 0, i), { c: ['', 'x', 'v', 'a'][i] }]], h: i === 3 ? 116 : 100 });
        if (mode === 'g') return [ax(1), ax(2), ax(3)];
        if (mode === 'e') { const E = p.k * p.A ** 2 / 2, U = p.k * s.x ** 2 / 2, j = .42; return [{ bars: [['$K$', (E - U) / j, 'v'], ['$U_s$', U / j, 's'], ['total', E / j, 'h']], n: 6 }, { gx: [-.5, .5, .25, '$x$ (m)'], gy: [0, 2.6, 1, 'Energy (J)'], l: [[Array.from({ length: 41 }, (_, i) => { const x = p.A * (i / 20 - 1); return [x, p.k * x * x / 2]; }), { c: 's' }], [Array.from({ length: 41 }, (_, i) => { const x = p.A * (i / 20 - 1); return [x, E - p.k * x * x / 2]; }), { c: 'v' }]], pt: [[s.x, U, '', { c: 's' }], [s.x, E - U, '', { c: 'v' }]], h: 150 }]; }
        return [{ gx: [0, 8, 2, 'Time (s)'], gy: [-.5, .5, .5, '$x$ (m)'], l: [[col(s.q, 0, 1), { c: 'x' }]], h: 150 }];
      },
      out: (s, p) => mode === 'e' ? [['Kinetic', p.k * (p.A ** 2 - s.x ** 2) / 2, 'J', 2], ['Potential', p.k * s.x ** 2 / 2, 'J', 2], ['Total', p.k * p.A ** 2 / 2, 'J', 2], ['Speed', Math.abs(s.v), 'm/s', 2]] : [['$x$', s.x, 'm', 2], ['Force', -p.k * s.x, 'N', 1], ['Acceleration', s.a, 'm/s²', 1]].concat(mode === 'g' ? [['Velocity', s.v, 'm/s', 2]] : [['Time for one round trip', s.T, 's', 2]])
    };
  };

  /* yours (below) next to a reference (above): 1 kg, 10 N/m, 0.2 m */
  S.pair = () => {
    const z = 85, X0 = 60, T0 = T(1, 10), f = (s, a, T1) => a * Math.cos(2 * PI * s / T1);
    return {
      params: [['A', 'Pulled out by', .1, .4, .1, .2, 'm'], ['m', 'Mass', .5, 4, .5, 1, 'kg'], ['k', 'Spring constant', 10, 40, 10, 10, 'N/m']], view: [104, 50],
      init: p => ({ a: .2, b: p.A, T: T(p.m, p.k) }), step(s, p) { s.a = f(s.t, .2, T0); s.b = f(s.t, p.A, s.T); rec(s, 'q', s.t, [s.a, s.b], .03); return s.t >= 2 * T0 + .2 && s.t >= s.T; },
      draw: (s, p) => slider(s.a, 29, X0, z, 9, '1 kg', '#EBD9C3', { wall: 13 }).concat([['tx', 9, 45, 'standard', { s: 16, c: 'h', a: 's' }]], slider(s.b, 4, X0, z, 9, A.fmt(p.m) + ' kg', 'o', { wall: 13 }), [['tx', 9, 20, 'yours', { s: 16, c: 'a', a: 's' }]]),
      graphs: s => [{ gx: [0, 5, 1, 'Time (s)'], gy: [-.4, .4, .2, '$x$ (m)'], l: [[col(s.q, 0, 1), { c: 'h' }], [col(s.q, 0, 2), { c: 'a' }]], h: 180 }],
      out: s => [['Period, standard', T0, 's', 2], ['Period, yours', s.T, 's', 2]]
    };
  };

  /* pendulum */
  S.pend = () => {
    const G = [10, 1.6], px = 36, py = 66, z = 28;
    return {
      opts: [['w', 'Where', ['on the Earth', 'on the Moon'], 0]], params: [['L', 'Length', .25, 2, .25, 1, 'm'], ['m', 'Mass', 1, 5, 1, 1, 'kg'], ['th', 'Angle at the start', 2, 14, 2, 10, '°']], view: [72, 72],
      init: p => ({ T: 2 * PI * Math.sqrt(p.L / G[p.w]), th: p.th }), step(s, p) { s.th = p.th * Math.cos(2 * PI * s.t / s.T); rec(s, 'q', s.t, [s.th], .04); return s.t >= Math.min(10, Math.max(2 * s.T, 4)); },
      draw(s, p) { const a = s.th * D, x = px + p.L * z * Math.sin(a), y = py - p.L * z * Math.cos(a), r = 1.8 + p.m * .55, F = p.m * G[p.w]; return [['gr', 48, py, 24, py], ['ln', px, py, px, py - p.L * z - 5, { d: 1, c: 'l', w: 1.3 }], ['ln', px, py, x, y, { w: 1.8 }], ['ci', x, y, r, '', { f: 'o' }], vec(x - Math.sign(a) * r * Math.cos(a), y - Math.sign(a) * r * Math.sin(a), -Math.sin(a) * Math.cos(a) * 6 * G[p.w], -Math.sin(a) * Math.sin(a) * 6 * G[p.w], Math.abs(s.th) * G[p.w] > 12 ? '$a$' : "", 'a')].filter(Boolean); },
      graphs: s => [{ gx: [0, 10, 2, 'Time (s)'], gy: [-15, 15, 5, 'Angle (°)'], l: [[col(s.q, 0, 1), { c: 'x' }]], h: 190 }],
      out: s => [['Time for one round trip', s.T, 's', 2]]
    };
  };

  /* a mass on a vertical spring, released where the spring is relaxed */
  S.vert = () => {
    const z = 62, y1 = 63, L0 = 14;
    return {
      params: [['m', 'Mass', .5, 1.5, .5, 1, 'kg'], ['k', 'Spring constant', 50, 100, 10, 50, 'N/m']], view: [64, 66], speed: .6,
      init: p => ({ x0: p.m * g / p.k, y: 0, v: 0, T: T(p.m, p.k) }), step(s) { const w = 2 * PI / s.T; s.y = s.x0 * (1 - Math.cos(w * s.t)); s.v = s.x0 * w * Math.sin(w * s.t); rec(s, 'q', s.t, [-s.y], .02); return s.t >= 2 * s.T; },
      draw(s, p) { const Y = y => y1 - L0 - y * z, y = Y(s.y), u = 1.05, Fg = p.m * g * u, Fs = p.k * s.y * u; return [['gr', 48, y1, 12, y1], ['sp', 30, y1, 30, y, { r: 2.4, n: 9 }], ['bx', 24.5, y - 9, 11, 9, A.fmt(p.m) + ' kg', { f: 'o', s: 16 }], ['ln', 6, Y(0), 56, Y(0), { d: 1, c: 'h', w: 1.2 }], ['tx', 7, Y(0) + 2.6, 'spring relaxed', { s: 16, c: 'h', a: 's' }], ['ln', 6, Y(s.x0), 56, Y(s.x0), { d: 1, c: 'x', w: 1.4 }], ['tx', 40, Y(s.x0) - 2.8, 'equilibrium', { s: 16, c: 'x', a: 's' }], vec(33, y - 4.5, 0, -Fg, '$F_g$', 'F', { l: [14, -8], s: 18 }), Fs > .6 ? vec(27, y - 4.5, 0, Fs, '$F_s$', 'F', { l: [-14, 6], s: 18 }) : null].filter(Boolean); },
      graphs: s => [{ gx: [0, 3, 1, 'Time (s)'], gy: [-.8, 0, .2, 'Height (m)'], l: [[col(s.q, 0, 1), { c: 'a' }], [[[0, -s.x0], [3, -s.x0]], { c: 'x', d: 1, w: 1.4 }]], h: 190 }],
      out: (s, p) => [['Stretch', s.y, 'm', 2], ['Spring force', p.k * s.y, 'N', 1], ['Weight', p.m * g, 'N', 1], ['Net force, up', p.k * s.y - p.m * g, 'N', 1], ['Speed', Math.abs(s.v), 'm/s', 2]]
    };
  };

  /* clay lands on the moving block */
  S.lump = () => {
    const z = 85, X0 = 58, k = 10, m = 1, A0 = .4, w0 = Math.sqrt(k / m), T0 = 2 * PI / w0;
    return {
      opts: [['w', 'The clay lands', ['at the turning point', 'in the middle'], 0]], params: [['c', 'Mass of the clay', 1, 3, 1, 1, 'kg']], view: [104, 36],
      init(p) { const t1 = p.w ? 1.25 * T0 : T0, w1 = Math.sqrt(k / (m + p.c)), v = p.w ? -A0 * w0 * m / (m + p.c) : 0; return { t1, w1, x: A0, v1: v, A1: p.w ? Math.abs(v) / w1 : A0 }; },
      step(s, p) { s.on = s.t >= s.t1; const u = s.t - s.t1; s.x = !s.on ? A0 * Math.cos(w0 * s.t) : p.w ? s.v1 / s.w1 * Math.sin(s.w1 * u) : A0 * Math.cos(s.w1 * u); rec(s, 'q', s.t, [s.x], .03); return s.t >= s.t1 + 2 * PI / s.w1 + .1; },
      draw(s, p) { const X = X0 + s.x * z, r = 1.7 + p.c * .7, top = 5 + 9.3 + r, fall = Math.max(0, s.t1 - s.t), xc = X0 + (p.w ? 0 : A0) * z; return slider(s.x, 5, X0, z, 9, '1 kg', 'b', { wall: 13 }).concat([['ci', s.on ? X : xc, s.on ? top : top + Math.min(18, 5 * fall * fall * 6 + fall * 9), r, '', { f: 'o' }]]); },
      graphs: s => [{ gx: [0, 7, 1, 'Time (s)'], gy: [-.4, .4, .2, '$x$ (m)'], l: [[col(s.q, 0, 1), { c: 'x' }]], h: 180 }],
      out: (s, p) => [['Amplitude', s.on ? s.A1 : A0, 'm', 2], ['Period', s.on ? 2 * PI / s.w1 : T0, 's', 2], ['Total energy', k * (s.on ? s.A1 : A0) ** 2 / 2, 'J', 2]]
    };
  };
})(window.APCSA);
