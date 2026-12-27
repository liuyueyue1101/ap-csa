/* sims-3.js - experiments for Unit 3, Work, Energy, and Power. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, { rec, col, vec, line } = A, g = 10, D = Math.PI / 180;
  /* energy bars for the side of an experiment: values in joules, `one` joules per row */
  const bars = A.eBars = (list, one, n) => ({ bars: list.map(([l, v, c]) => [l, Math.round(v / one * 20) / 20, c]), n });

  /* two cars brake, the second one is twice as fast */
  S.brake = () => {
    const k = 1.85, X = x => 8 + x * k, a = 8, d = v => v * v / (2 * a);
    return {
      params: [['v', 'Speed of car A', 5, 15, 1, 10, 'm/s']], view: [124, 46], speed: 1.4, init: p => ({ x: [0, 0], v: [p.v, 2 * p.v], end: [d(p.v), d(2 * p.v)] }),
      step(s, p) { s.x = [p.v, 2 * p.v].map((v, i) => { const t = Math.min(s.t, v / a); s.v[i] = v - a * t; return v * t - a * t * t / 2; }); return s.t >= 2 * p.v / a; },
      draw(s) { const out = [['gr', 2, 6, 122, 6], ['gr', 2, 27, 122, 27]]; [['B', 6, 'a', 1], ['A', 27, 'v', 0]].forEach(([n, y, c, i]) => { const x = X(s.x[i]); if (s.x[i] > .3) out.push(['ln', X(0), y + .5, x, y + .5, { c: 'k', w: 4 }]); out.push(['cart', x - 1, y, 12, 6.5, n, { r: 1.7, f: i ? '#FFD9BD' : 'b' }], vec(x + 11, y + 4.5, s.v[i] * .5, 0, '', 'v')); if (s.v[i] < 1e-6) out.push(['dim', X(0), y + 11.5, x, y + 11.5, A.fmt(s.x[i], 1) + ' m', { t: 1 }]); }); return out; },
      out: (s, p) => [['Speed of A', s.v[0], 'm/s', 1], ['Speed of B', s.v[1], 'm/s', 1], ['Braking distance of A', s.v[0] < 1e-6 ? A.fmt(s.end[0], 1) + ' m' : '–'], ['Braking distance of B', s.v[1] < 1e-6 ? A.fmt(s.end[1], 1) + ' m' : '–']]
    };
  };

  /* a moving box is pulled at an angle, on a frictionless floor */
  S.pullw = () => {
    const m = 4, v0 = 4, L = 5, k = 11;
    return {
      params: [['F', 'Pull', 0, 10, 1, 10, 'N'], ['th', 'Angle between pull and motion', 0, 180, 15, 0, '°']], view: [104, 42], init: p => ({ x: 0, v: v0, W: 0 }),
      step(s, p, dt) { const a = p.F * Math.cos(p.th * D) / m, x0 = s.x; s.x = v0 * s.t + a * s.t * s.t / 2; s.v = v0 + a * s.t; if (s.x < x0 || s.v <= 0) { s.v = 0; s.x = x0; s.W = p.F * Math.cos(p.th * D) * s.x; return true; } if (s.x >= L) s.x = L; s.W = p.F * Math.cos(p.th * D) * s.x; return s.x >= L; },
      draw(s, p) { const x = 22 + s.x * k, out = [['gr', 2, 8, 102, 8], ['bx', x - 7, 8.3, 14, 10, '4 kg', { f: '#EBD9C3' }]], c = Math.cos(p.th * D), sn = Math.sin(p.th * D), q = 1.7, ox = c > .05 ? x + 7 : c < -.05 ? x - 7 : x, oy = Math.abs(c) < .05 ? 18.3 : 13.5; if (s.x > .2) out.push(['dim', 22, 4, x, 4, '$d$']); out.push(vec(ox, oy, p.F * q * c, p.F * q * sn, '$F$', 'F')); if (Math.abs(c) > .05 && sn > .05) out.push(['ln', ox + p.F * q * c, 13.5 + p.F * q * sn, ox + p.F * q * c, 13.5, { d: 1, c: 'h', w: 1.3 }], vec(ox, 13.5, p.F * q * c, 0, '$F_\\parallel$', 'x', { at: 'm', side: 1, l: [0, 2] })); if (s.v > .1) out.push(vec(x - 6, 37, s.v * 3, 0, '$v$', 'v')); return out; },
      graphs: s => [bars([['$K_0$', m * v0 * v0 / 2, 'h'], ['$W$', s.W, 'x'], ['$K$', m * s.v * s.v / 2, 'v']].map(b => [b[0], Math.max(-40, b[1]), b[2]]), 16, 6)],
      out: s => [['Displacement', s.x, 'm', 1], ['Work done by the pull', s.W, 'J', 0], ['Kinetic energy', m * s.v * s.v / 2, 'J', 0], ['Speed', s.v, 'm/s', 1]]
    };
  };

  /* roller coaster: speed from the height, energy bars */
  const track = h0 => { const N = [[-1, 1 + (h0 - 1) / .9505], [6, 1], [12, 6], [18, .5], [23, .5]]; return x => { for (let i = 1; i < N.length; i++) if (x <= N[i][0]) { const [a, b] = [N[i - 1], N[i]], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * u)) / 2; } return .5; }; };
  S.coaster = o => {
    const k = 4.7, X = x => 7 + x * k, Y = y => 5 + y * k, m = 1;
    return {
      params: [['h0', 'Starting height', 2, 10, .5, 8, 'm'], ['v0', 'Starting speed', 0, 8, 1, 0, 'm/s'], ['f', 'Friction', 0, 1, .1, 0, 'N']], view: [120, 58], speed: .8,
      init(p) { const y = track(p.h0); return { y, x: 0, h: p.h0, d: 1, v: p.v0, Q: 0, E: m * g * p.h0 + m * p.v0 * p.v0 / 2, s: 0, top: 0 }; },
      step(s, p, dt) { const e = 1e-3, sl = (s.y(s.x + e) - s.y(s.x - e)) / (2 * e), c = 1 / Math.sqrt(1 + sl * sl); let K = s.E - s.Q - m * g * s.y(s.x); if (K <= 1e-4) { const back = -Math.sign(sl) || 1; if (s.t > .05 && p.f > 0 && Math.abs(sl) * m * g * c <= p.f) return true; if (s.t > .05 && back !== s.d) s.turn = (s.turn || 0) + 1; s.d = back; K = Math.max(K, 1e-3); } s.v = Math.sqrt(2 * Math.max(K, 0) / m); const ds = Math.max(s.v, .03) * dt; s.x += s.d * c * ds; s.Q += p.f * ds; s.h = s.y(s.x); if (s.x > 12) s.over = 1; if (s.x >= 22.6) { s.end = s.v; return true; } if (s.x < 0) return true; return s.turn > 0 && s.d < 0 && !p.f && s.x < .12 && s.v < .8 || s.turn > 1 && !p.f || s.t > 40; },
      draw(s) { const pts = Array.from({ length: 93 }, (_, i) => [X(i / 4), Y(s.y(i / 4))]), cx = X(s.x), cy = Y(s.h) + 2; const out = [['pa', pts.concat([[X(23), 1], [X(0), 1]]), { z: 1, f: 'q', c: 'n' }], ['pa', pts, { w: 3.4 }]]; [[12, '6 m']].forEach(([x, t]) => out.push(['tx', X(x), Y(s.y(x)) - 4.6, t, { s: 13, halo: 0 }])); out.push(['ci', cx, cy, 2, '', { f: 'o' }], ['tx', X(23) - 1, Y(.5) + 8.5, 'end', { s: 13, c: 'h' }]); return out; },
      graphs: (s, p) => [bars([['$K$', m * s.v * s.v / 2, 'v'], ['$U_g$', m * g * s.h, 'x']].concat(p.f ? [['$E_{th}$', s.Q, 'a']] : []).concat([['sum', s.E, 'h']]), 20, 7)],
      out: (s, p) => [['Height', s.h, 'm', 1], ['Speed', s.v, 'm/s', 1], ['$K$', m * s.v * s.v / 2, 'J', 0], ['$U_g$', m * g * s.h, 'J', 0], p.f ? ['Turned into thermal energy', s.Q, 'J', 0] : null]
    };
  };

  /* spring launches a block up a ramp */
  S.launch = () => {
    const X = x => 24 + x * 11, ramp0 = 2.4, t = 40 * D;
    return {
      params: [['k', 'Spring constant $k$', 100, 500, 100, 200, 'N/m'], ['x', 'Compression', .05, .3, .05, .2, 'm'], ['m', 'Mass', .2, 1, .1, .4, 'kg']], view: [118, 65], speed: .7,
      init: p => ({ q: -p.x, v: 0, h: 0, E: p.k * p.x * p.x / 2 }),
      step(s, p, dt) { const w = Math.sqrt(p.k / p.m); if (s.q < 0 && s.h === 0) { const u = Math.min(s.t, Math.PI / 2 / w); s.q = -p.x * Math.cos(w * u); s.v = p.x * w * Math.sin(w * u); if (s.t >= Math.PI / 2 / w) { s.q = 1e-6; s.v = p.x * w; } } else { s.q += s.v * dt; if (s.q > ramp0) { s.h = (s.q - ramp0) * Math.sin(t); const K = s.E - p.m * g * s.h; if (K <= 0) { s.h = s.E / (p.m * g); s.v = 0; s.top = s.h; return true; } s.v = Math.sqrt(2 * K / p.m); } if (s.h > 4.1) { s.out = 1; return true; } } return s.t > 20; },
      draw(s, p) { const sc = 3, qx = s.q < 0 ? s.q * sc : s.q, z = 5 + p.m * 3, end = X(ramp0), L = 77, out = [['gr', 2, 8, end, 8], ['ramp', end, 8, L, 40, {}], ['gr', 4, 26, 4, 8]]; const free = 24 - 0, face = s.q < 0 ? X(0) + s.q * sc * 11 : X(0); for (let h = 1; h <= 3; h++) { const y = 8 + h * 11; out.push(['ln', end + 4, y, 110, y, { c: h === 2 ? 'o' : 'l', d: 1, w: h === 2 ? 2 : 1.3 }], ['tx', 117, y, h + ' m', { s: 13, a: 'e', c: h === 2 ? 'a' : 'h' }]); } out.push(['sp', 4, 12, Math.max(9, face), 12, { r: 2.6, n: 8 }], ['ln', Math.max(9, face), 8.4, Math.max(9, face), 17, { w: 3 }]); if (s.h > 0 || s.q > ramp0) out.push(['on', end, 8, 40, [['bx', (s.q - ramp0) * 11, .2, z, z, '', { f: 'b' }]]]); else out.push(['bx', s.q < 0 ? face + .6 : X(s.q) + .6, 8.3, z, z, '', { f: 'b' }]); return out; },
      graphs: (s, p) => [bars([['$U_s$', s.q < 0 ? p.k * s.q * s.q / 2 : 0, 'a'], ['$K$', p.m * s.v * s.v / 2, 'v'], ['$U_g$', p.m * g * s.h, 'x'], ['sum', s.E, 'h']], 3, 8)],
      out: (s, p) => [['Speed', s.v, 'm/s', 1], ['Height', s.h, 'm', 2], ['Energy stored at the start', s.E, 'J', 1]]
    };
  };

  /* two winches lift the same kind of load */
  S.winch = () => {
    const H = 10, Y = y => 6 + y * 4.6;
    return {
      params: [['m', 'Load', 50, 400, 50, 200, 'kg'], ['P', 'Power of winch A', 1, 8, 1, 2, 'kW']], view: [96, 66], speed: 1.4, init: p => ({ y: [0, 0], T: [H * p.m * g / (p.P * 1000), H * p.m * g / (p.P * 2000)] }),
      step(s, p) { s.y = s.T.map(T => Math.min(H, H * s.t / T)); return s.t >= s.T[0]; },
      draw(s, p) { const out = [['gr', 2, 6, 94, 6], ['ln', 8, Y(H) + 9, 90, Y(H) + 9, { w: 5 }], ['ln', 8, Y(H) + 9, 8, 6, { w: 4 }], ['ln', 90, Y(H) + 9, 90, 6, { w: 4 }], ['ln', 14, Y(H), 84, Y(H), { d: 1, c: 'h', w: 1.3 }], ['tx', 49, Y(H) - 3, '10 m', { s: 13, c: 'h' }]]; [['A', 28, 'b', 0], ['B', 70, '#FFD9BD', 1]].forEach(([n, x, f, i]) => { const y = Y(s.y[i]) - 0; out.push(['ln', x, Y(H) + 9, x, y + 7, { w: 2 }], ['bx', x - 6, y + .3, 12, 7, n, { f }], ['ci', x, Y(H) + 9, 2.6, '', { f: 'w' }]); }); return out; },
      out: (s, p) => [['Time', s.t, 's', 1], ['Time of A', s.y[0] >= H ? A.fmt(s.T[0], 1) + ' s' : '–'], ['Time of B (double power)', s.y[1] >= H ? A.fmt(s.T[1], 1) + ' s' : '–'], ['Work for each load', p.m * g * H / 1000, 'kJ', 0]]
    };
  };
})(window.APCSA);
