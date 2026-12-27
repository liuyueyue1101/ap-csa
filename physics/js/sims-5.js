/* sims-5.js - experiments for Unit 5, Torque and Rotational Dynamics. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, { rec, col, vec } = A, D = Math.PI / 180, g = 10, up = (x, l) => l.find(n => n >= x - 1e-9) || x;
  const turn = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
  const arc = (x, y, r, t) => Array.from({ length: 121 }, (_, i) => turn(x, y, r, t * i / 120));

  /* a turntable; o.two: a second rider at twice the radius */
  S.spin = o => {
    const T = 8, k = 13, cx = 32, cy = 31;
    return {
      params: [['w0', 'Initial angular velocity', -4, 4, .5, 2, 'rad/s'], ['al', 'Angular acceleration', -1, 1, .25, 0, 'rad/s²'], ['r', 'Radius of A', .25, 1, .25, 1, 'm']], view: [o.two ? 78 : 64, 62],
      init: p => ({ th: 0, w: p.w0 }), step(s, p) { const t = Math.min(T, s.t); s.th = p.w0 * t + p.al * t * t / 2; s.w = p.w0 + p.al * t; if (Math.abs(p.w0 + p.al * 4) < 1e-9 && t >= 4) s.rest4 = 1; rec(s, 'q', t, [s.th, s.w], .05); return s.t >= T; },
      draw(s, p) { const out = [['ci', cx, cy, 2 * k, '', { f: '#F1E6D6' }], ['ln', cx, cy, cx + 2 * k, cy, { c: 'h', d: 1, w: 1.3 }]], full = Math.abs(s.th) >= 2 * Math.PI; out.push(['ln', cx, cy, ...turn(cx, cy, 2 * k, s.th), { w: 2.4 }]); const pt = (r, n, f) => { const q = turn(cx, cy, r * k, s.th); out.push(['pa', arc(cx, cy, r * k, full ? 2 * Math.PI * Math.sign(s.th) : s.th), { c: f, w: 3 }]); if (Math.abs(s.w) > .05) { const z = o.two ? 4 : 1.2; out.push(vec(q[0], q[1], -Math.sin(s.th) * r * s.w * z, Math.cos(s.th) * r * s.w * z, '', f)); } out.push(['ci', q[0], q[1], 2.1, n, { f: 'w', s: 13 }]); }; if (o.two) { pt(p.r, 'A', 'v'); pt(2 * p.r, 'B', 'a'); } else pt(1.6, '', 'v'); out.push(['dot', cx, cy, '', {}]); return out; },
      graphs(s, p) { if (o.two) return [{ gx: [0, 8, 2, 'Time (s)'], gy: [0, up(2 * p.r * Math.max(Math.abs(p.w0), Math.abs(p.w0 + p.al * T)), [4, 8, 16, 32]), up(2 * p.r * Math.max(Math.abs(p.w0), Math.abs(p.w0 + p.al * T)), [4, 8, 16, 32]) / 4, 'Speed (m/s)'], l: [[(s.q || []).map(q => [q[0], Math.abs(q[2]) * p.r]), { c: 'v' }], [(s.q || []).map(q => [q[0], Math.abs(q[2]) * 2 * p.r]), { c: 'a' }]], h: 150 }]; const e = p.w0 * T + p.al * T * T / 2, tp = p.al ? -p.w0 / p.al : -1, z = tp > 0 && tp < T ? p.w0 * tp / 2 : 0, H = up(Math.max(Math.abs(e), Math.abs(z)), [8, 16, 32, 64]), W = up(Math.max(Math.abs(p.w0), Math.abs(p.w0 + p.al * T)), [4, 8, 12]), lo = x => x < -1e-9; return [{ gx: [0, 8, 2, 'Time (s)'], gy: [lo(e) || lo(z) ? -H : 0, H, H / 2, 'Angle (rad)'], l: [[col(s.q, 0, 1), { c: 'x' }]], h: 118 }, { gx: [0, 8, 2, 'Time (s)'], gy: [lo(p.w0) || lo(p.w0 + p.al * T) ? -W : 0, W, W / 2, '$\\omega$ (rad/s)'], l: [[col(s.q, 0, 2), { c: 'v' }]], h: 118 }]; },
      out: (s, p) => o.two ? [['Angular velocity of both', s.w, 'rad/s', 1], ['Speed of A', Math.abs(s.w) * p.r, 'm/s', 2], ['Speed of B', Math.abs(s.w) * 2 * p.r, 'm/s', 2], ['Distance traveled by A', Math.abs(s.th) * p.r, 'm', 1], ['Distance traveled by B', Math.abs(s.th) * 2 * p.r, 'm', 1]] : [['Time', Math.min(T, s.t), 's', 1], ['Angle', s.th, 'rad', 1], ['Turns', s.th / 2 / Math.PI, '', 2], ['Angular velocity', s.w, 'rad/s', 1]]
    };
  };

  /* a wrench: force, distance, angle, lever arm */
  S.wrench = () => {
    const ox = 16, oy = 30, k = 62, q = .52;
    return {
      still: true, params: [['F', 'Force', 5, 50, 5, 20, 'N'], ['r', 'Distance from the axis', .1, 1, .1, .5, 'm'], ['th', 'Angle between bar and force', 0, 180, 15, 90, '°']], view: [106, 60],
      draw(s, p) { const x = ox + p.r * k, c = Math.cos(p.th * D), z = Math.sin(p.th * D), fx = ox + p.r * k * z * z, fy = oy - p.r * k * z * c, out = [['bx', ox - 2, oy - 2.2, k + 6, 4.4, '', { f: '#DDE3EC' }], ['ci', ox, oy, 4.6, '', { f: 'w' }], ['dot', ox, oy, '', {}]]; if (z > .01) { const a = x - c * 60, b = oy - z * 60, e = x + c * 60, f = oy + z * 60, clip = (u, v) => { let t = 1; const lim = (d, o0, lo, hi) => { if (d > 0) t = Math.min(t, (hi - o0) / d); if (d < 0) t = Math.min(t, (lo - o0) / d); }; lim(u - x, x, 2, 104); lim(v - oy, oy, 2, 58); return [x + (u - x) * t, oy + (v - oy) * t]; }; out.push(['ln', ...clip(a, b), ...clip(e, f), { d: 1, c: 'h', w: 1.4 }], ['ar', ox, oy, fx, fy, '', { c: 'x', w: 3.4 }], ['tx', (ox + fx) / 2 - (Math.abs(c) < .05 ? 0 : 2), (oy + fy) / 2 + (c > .05 ? -4.5 : c < -.05 ? 5 : -6), 'lever arm', { c: 'x', s: 14 }]); } out.push(vec(x, oy, p.F * q * c, p.F * q * z, '$F$', 'F', { l: [c * 9, -z * 9] }), ['dot', x, oy, '', {}], ['han', x + p.F * q * c, oy + p.F * q * z, 'f', { r: 7 }], ['dim', ox, 6, x, 6, '$r$']); return out; },
      drag(id, x, y, p) { const dx = x - ox - p.r * k, dy = y - oy; p.F = Math.max(5, Math.min(50, Math.round(Math.hypot(dx, dy) / q / 5) * 5)); p.th = Math.max(0, Math.min(180, Math.round(Math.atan2(dy, dx) / D / 15) * 15)); if (dy < 0) p.th = dx < 0 ? 180 : 0; },
      out: (s, p) => [['Lever arm', p.r * Math.sin(p.th * D), 'm', 2], ['Torque', p.r * p.F * Math.sin(p.th * D), 'N·m', 1], ['Direction', p.th % 180 ? 'counterclockwise' : 'none']]
    };
  };

  /* a meter stick on a pivot; o.own: pivot at 30 cm and the weight of the stick counts */
  S.beam = o => {
    const k = .92, M = 150, top = 26, lim = 13 * D, net = p => o.own ? p.m1 * p.x1 - M * 20 : p.m1 * p.x1 - p.m2 * p.x2;
    return {
      params: [['m1', o.own ? 'Mass that hangs on the left' : 'Mass on the left', 50, 500, 50, 200, 'g'], ['x1', 'Its distance from the pivot', 0, o.own ? 30 : 50, 5, 30, 'cm'], ['m2', 'Mass on the right', 50, 500, 50, 300, 'g'], ['x2', 'Its distance from the pivot', 0, 50, 5, 40, 'cm']], view: [106, 50], init: () => ({ a: 0, w: 0 }),
      step(s, p, dt) { const n = net(p); if (Math.abs(n) < 1e-6) { s.bal = s.t > .3; return s.t >= 1.6; } s.w += Math.sign(n) * (.25 + Math.abs(n) / 9000) * dt; s.a += s.w * dt; if (Math.abs(s.a) >= lim) { s.a = Math.sign(s.a) * lim; return true; } return false; },
      draw(s, p) { const px = o.own ? 31 : 53, c = Math.cos(s.a), z = Math.sin(s.a), at = (d, h) => [px + d * k * c - h * z, top + d * k * z + h * c], L = o.own ? 30 : 50, out = [['pa', [[px, top], [px - 4.5, 8], [px + 4.5, 8]], { z: 1, f: 'q' }], ['gr', 20, 8, 90, 8], ['pa', [at(-L, 0), at(100 - L, 0), at(100 - L, 3), at(-L, 3)], { z: 1, f: '#F3DDB5' }]]; for (let i = 10; i < 100; i += 10) out.push(['ln', ...at(i - L, 1.6), ...at(i - L, 3), { w: 1.2 }]); const load = (d, m, f) => { const [x, y] = at(d, 0), h = 3.4 + m / 90, w = 5 + m / 130; out.push(['ln', x, y, x, y - 4, { w: 1.4 }], ['bx', x - w / 2, y - 4 - h, w, h, '', { f }], ['tx', x, y - 6.6 - h, m + ' g', { s: 13 }]); }; load(-p.x1, p.m1, 'b'); if (!o.own) load(p.x2, p.m2, '#FFD9BD'); else { const q = at(20, 1.5); out.push(['ci', q[0], q[1], 1.1, '', { f: 'o' }], ['tx', q[0], q[1] + 5, 'center of mass', { s: 13, c: 'h' }]); } out.push(['tx', px, 4, o.own ? 'pivot at 30 cm' : 'pivot', { s: 13, c: 'h' }]); return out; },
      out: (s, p) => o.own ? [['Mass × distance on the left', p.m1 * p.x1 / 1000, 'kg·cm', 2], ['Balanced', s.bal ? 'yes' : 'no']] : [['Left: mass × distance', p.m1 * p.x1 / 1000, 'kg·cm', 1], ['Right: mass × distance', p.m2 * p.x2 / 1000, 'kg·cm', 1], ['Balanced', s.bal ? 'yes' : 'no']]
    };
  };

  /* a light rod with two movable masses, turned by a constant torque */
  S.inert = o => {
    const R = .1, k = 50, cx = 32, cy = 32, T = 3; let prev = null, mine = null;
    return {
      params: [['m', 'Each mass', .5, 2, .5, .5, 'kg'], ['r', 'Distance of the masses from the axis', .2, .5, .1, .2, 'm'], ['F', 'Pull on the string', 1, 4, 1, 2, 'N']], view: [96, 64],
      init(p) { if (mine && mine.length > 100) prev = mine; const I = 2 * p.m * p.r * p.r; mine = []; return { th: 0, w: 0, I, a: p.F * R / I, tr: mine }; },
      step(s, p) { s.w = s.a * s.t; s.th = s.w * s.t / 2; if (!s.tr.length || s.t - s.tr[s.tr.length - 1][0] > .02) s.tr.push([s.t, s.w]); return s.t >= T; },
      draw(s, p) { const a = turn(cx, cy, 27, s.th), b = turn(cx, cy, -27, s.th), z = 2.2 + p.m * 1.6, out = [['ln', ...a, ...b, { w: 4, c: 'h' }]]; [1, -1].forEach(q => { const c = turn(cx, cy, q * p.r * k, s.th); out.push(['ci', c[0], c[1], z, '', { f: 'o' }]); }); out.push(['ci', cx, cy, R * k, '', { f: 'w' }], ['dot', cx, cy, '', {}], ['ln', cx, cy - R * k, 66, cy - R * k, { w: 1.6 }], vec(66, cy - R * k, 5 + p.F * 3.4, 0, '$F$', 'F')); return out; },
      graphs: s => [{ gx: [0, 3, 1, 'Time (s)'], gy: [0, 16, 4, '$\\omega$ (rad/s)'], l: (o.ref ? [[[[0, 0], [3, 3 * o.ref[0]]], { c: 'h', d: 1 }]] : prev && prev !== s.tr ? [[prev.filter(q => q[1] <= 16), { c: 'h', d: 1 }]] : []).concat([[s.tr.filter(q => q[1] <= 16), { c: 'v' }]]), h: 170, tx: o.ref || prev && prev !== s.tr ? [[.15, 14.6, 'dashed: ' + (o.ref ? o.ref[1] : 'last run'), { s: 13, c: 'h', a: 's' }]] : [] }],
      out: (s, p) => [['Rotational inertia', s.I, 'kg·m²', 3], ['Torque', p.F * R, 'N·m', 2], ['Angular acceleration', s.a, 'rad/s²', 2], ['Angular velocity', s.w, 'rad/s', 1]]
    };
  };

  /* a block falls and unwinds a string from a disk */
  S.drum = () => {
    const H = 2, k = 14, cx = 38, cy = 56, R = 8;
    return {
      params: [['m', 'Mass of the block', 1, 8, 1, 2, 'kg'], ['M', 'Mass of the disk', 0, 16, 1, 8, 'kg']], view: [84, 70], speed: .7, init: p => ({ y: 0, v: 0, a: g * p.m / (p.m + p.M / 2) }),
      step(s, p) { s.y = Math.min(H, s.a * s.t * s.t / 2); s.v = s.a * s.t; s.T = p.m * (g - s.a); rec(s, 'q', s.t, [s.v], .02); return s.y >= H; },
      draw(s, p) { const x = cx + R, z = 5 + p.m * .5, y = cy - 8 - s.y * k, T = p.m * (g - s.a), f = 1.3 / p.m, th = -s.y * k / R, out = [['gr', 74, 68, 6, 68], ['ln', cx, 68, cx, cy, { w: 5, c: 'h' }], ['ci', cx, cy, R, '', { f: p.M ? 'b' : 'w' }], ['ln', cx, cy, ...turn(cx, cy, R, th + Math.PI / 2), { w: 2 }], ['dot', cx, cy, '', {}], ['ln', x, cy, x, y, { w: 1.6 }], ['bx', x - z / 2, y - z, z, z, '', { f: 'o' }], ['tx', cx - 14, cy, A.fmt(p.M) + ' kg', { s: 14 }], ['tx', x - z / 2 - 6, y - z / 2, A.fmt(p.m) + ' kg', { s: 14 }]]; if (T > .3) out.push(vec(x + z / 2 + 3, y - z / 2, 0, T * f, '$T$', 'F')); out.push(vec(x + z / 2 + 3, y - z / 2, 0, -p.m * g * f, '$mg$', 'F')); return out; },
      graphs: s => [{ gx: [0, 1.5, .5, 'Time (s)'], gy: [0, 8, 2, 'Speed (m/s)'], l: [[[[0, 0], [.632, 6.32]], { c: 'h', d: 1 }], [col(s.q, 0, 1).filter(q => q[0] <= 1.5), { c: 'v' }]], h: 170, tx: [[.7, 7, 'free fall', { s: 13, c: 'h', a: 's' }]] }],
      out: (s, p) => [['Acceleration of the block', s.a, 'm/s²', 1], ['Tension $T$', p.m * (g - s.a), 'N', 0], ['Weight of the block', p.m * g, 'N', 0], ['Fallen', s.y, 'm', 2]]
    };
  };
})(window.APCSA);
