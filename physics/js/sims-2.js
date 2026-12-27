/* sims-2.js - experiments for Unit 2, Force and Translational Dynamics. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, { rec, col, vec, line, now } = A, g = 10, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI / 180, n0 = x => A.fmt(x, 0);

  /* rod with masses on a support: balance it at the center of mass */
  S.balance = () => ({
    params: [['f', 'Support at', 0, 8, .5, 4, 'm'], ['m1', 'Mass at 0 m', 1, 6, 1, 2, 'kg'], ['m3', 'Mass at 4 m', 0, 6, 1, 0, 'kg'], ['m2', 'Mass at 8 m', 1, 6, 1, 2, 'kg']], still: 1, view: [120, 48],
    init: p => ({ cm: (4 * p.m3 + 8 * p.m2) / (p.m1 + p.m2 + p.m3) }),
    draw(s, p) {
      const k = 12, d = s.cm - p.f, tilt = Math.abs(d) < 1e-9 ? 0 : -Math.sign(d) * Math.min(8, 2 + Math.abs(d) * 4), X0 = 12 + p.f * k, on = x => (x - p.f) * k, box = (x, m) => { if (!m) return null; const z = 5 + m * 1.1; return ['bx', on(x) - z / 2, .7, z, z, m + ' kg', { f: 'b', s: 15 }]; };
      const out = [['gr', 2, 7, 118, 7]]; for (let i = 0; i <= 8; i++) out.push(['tx', 12 + i * k, 3, i + (i === 8 ? ' m' : ''), { s: 13, t: 1, halo: 0 }]);
      out.push(['pa', [[X0, 24], [X0 - 5, 7], [X0 + 5, 7]], { z: 1, f: '#FFD9BD', c: 'o' }], ['on', X0, 24, tilt, [['bx', on(0) - 2, -.7, 8 * k + 4, 1.4, '', { f: 'w' }], box(0, p.m1), box(4, p.m3), box(8, p.m2)]]); if (!tilt) out.push(['tx', X0, 44, 'balanced', { c: 'g', b: 1 }]); return out;
    },
    out: (s, p) => [['Total mass', p.m1 + p.m2 + p.m3, 'kg'], ['The rod', Math.abs(s.cm - p.f) < 1e-9 ? 'is balanced' : s.cm > p.f ? 'tips to the right' : 'tips to the left']]
  });

  /* puck on smooth ice, seen from above, with a constant push */
  S.puck = o => {
    const X = x => 26 + x * 4.6, Y = y => 30 + y * 4.6, T = o.T || 5;
    return {
      params: [['v0', 'Initial velocity to the right', 0, 5, .5, 3, 'm/s'], ['Fx', 'Push to the right $F_x$', -6, 6, 1, 0, 'N'], ['Fy', 'Push upward in the picture $F_y$', -4, 4, 1, 0, 'N'], ['m', 'Mass', 1, 4, 1, 1, 'kg']], view: [116, 60],
      init: p => ({ x: 0, y: 0, vx: p.v0, vy: 0, tr: [], back: 0 }),
      step(s, p) { const t = s.t, ax = p.Fx / p.m, ay = p.Fy / p.m; s.x = p.v0 * t + ax * t * t / 2; s.y = ay * t * t / 2; s.vx = p.v0 + ax * t; s.vy = ay * t; if (s.vx < 0) s.back = 1; if (t >= s.tr.length * .25 - 1e-9) s.tr.push([s.x, s.y]); return t >= T || X(s.x) + s.vx * 2.4 > 111 || s.x < -1 || Math.abs(s.y * 4.6) + Math.abs(s.vy * 2.4) > 23; },
      draw(s, p) { const x = X(s.x), y = Y(s.y), e = Math.abs(p.Fy) < .1 ? 0 : 2.6 / Math.hypot(p.Fx, p.Fy), out = [['bx', 1, 3, 114, 54, '', { f: '#EAF4FA', c: 'l' }]]; s.tr.forEach(q => out.push(['dot', X(q[0]), Y(q[1]), '', { r: 3, c: 'x' }])); out.push(['ci', x, y, 2.4, '', { f: '#5B6B80' }], vec(x, y, s.vx * 2.4, s.vy * 2.4, '$v$', 'v'), vec(x + e * p.Fx, y + (e ? e * p.Fy : -5.5), p.Fx * 2, p.Fy * 2, '$F$', 'F')); return out; },
      out: (s, p) => [['Time', s.t, 's', 1], ['$v_x$', s.vx, 'm/s', 1], ['$v_y$', s.vy, 'm/s', 1], ['Magnitude of the acceleration', Math.hypot(p.Fx, p.Fy) / p.m, 'm/s²', 1]]
    };
  };

  /* two skaters push off from each other */
  S.push2 = o => {
    const T = 2.4, tp = .4, k = 8, X = x => 60 + x * k;
    return {
      params: [['mA', 'Mass of A', 30, 120, 10, 60, 'kg'], ['mB', 'Mass of B', 30, 120, 10, 60, 'kg'], ['F', 'Strength of the push', 30, 150, 30, 120, 'N']], opts: [['w', 'Who pushes?', ['A pushes B', 'B pushes A'], 0]], view: [120, 44], speed: .8,
      init: p => ({ a: -.5, b: .5, va: 0, vb: 0, cm: .5 * (p.mB - p.mA) / (p.mA + p.mB) }),
      step(s, p) { const u = Math.min(s.t, tp), f = (m, sg) => sg * (p.F / m * (u * u / 2 + u * Math.max(0, s.t - tp))); s.a = -.5 + f(p.mA, -1); s.b = .5 + f(p.mB, 1); s.va = -p.F / p.mA * u; s.vb = p.F / p.mB * u; return s.t >= T; },
      draw(s, p) {
        const on = s.t > 0 && s.t < tp, h = m => 17 + m / 14, out = [['gr', 0, 9, 120, 9], ['man', X(s.a), 9.2, h(p.mA), { c: 'v', push: s.t < tp && !p.w ? 1 : 0 }], ['man', X(s.b), 9.2, h(p.mB), { c: 'a', push: s.t < tp && p.w ? 1 : 0, m: 1 }], ['tx', X(s.a), 5, 'A', { b: 1, c: 'v' }], ['tx', X(s.b), 5, 'B', { b: 1, c: 'a' }]];
        if (on) out.push(vec(X(s.a) - 3, 27, -p.F / 5, 0, '$F_{\\text{B on A}}$', 'F'), vec(X(s.b) + 3, 27, p.F / 5, 0, '$F_{\\text{A on B}}$', 'F')); else if (s.t) out.push(vec(X(s.a), 36.8, s.va * 7, 0, '$v_A$', 'v', { at: 'm', l: [0, -6] }), vec(X(s.b), 36.8, s.vb * 7, 0, '$v_B$', 'a', { at: 'm', l: [0, -6] }));
        if (o.cm) out.push(['ln', X(s.cm), 1, X(s.cm), 40, { c: 'x', d: 1, w: 1.6 }], ['ci', X(s.cm), 9, 1.1, '', { f: 'x', c: 'x' }], ['tx', X(s.cm), 42.3, 'center of mass', { c: 'x', s: 14 }]); return out;
      },
      out: (s, p) => { const on = s.t < tp; return [['Time', s.t, 's', 1], ['Force on A', on ? n0(p.F) + ' N to the left' : '0'], ['Force on B', on ? n0(p.F) + ' N to the right' : '0'], ['Speed of A', Math.abs(s.va), 'm/s', 2], ['Speed of B', s.vb, 'm/s', 2]]; }
    };
  };

  /* elevator with a bathroom scale */
  S.lift = () => {
    const Y = y => 5 + y * 1.02, ph = [2, 5, 7];
    return {
      params: [['m', 'Mass', 40, 80, 10, 60, 'kg'], ['a0', 'Magnitude of the acceleration', 1, 5, 1, 2, 'm/s²']], opts: [['d', 'Ride', ['up', 'down', 'free fall'], 0]], view: [84, 74],
      init: p => { const top = p.a0 * 10; return { top, y: p.d === 1 ? top : p.d ? 48 : 0, v: 0, a: 0, tr: [[0, p.m * g, 0]] }; },
      step(s, p, dt) { const t = s.t - dt / 2, sg = p.d === 1 ? -1 : 1; s.a = p.d === 2 ? -g : sg * (t < ph[0] ? p.a0 : t < ph[1] ? 0 : -p.a0); s.y += s.v * dt + s.a * dt * dt / 2; s.v += s.a * dt; s.N = p.m * (g + s.a); rec(s, 'tr', s.t, [s.N, s.v], .02); return p.d === 2 ? s.t >= 2 : s.t >= ph[2]; },
      draw(s, p) {
        const y = Y(s.y), N = s.N === undefined ? p.m * g : s.N, out = [['ln', 8, 2, 8, 74, { w: 2 }], ['ln', 34, 2, 34, 74, { w: 2 }]]; for (let i = 0; i < 7; i++) out.push(['ln', 4, Y(i * 10), 8, Y(i * 10), { w: 1.4, c: 'h' }], ['tx', 3.4, Y(i * 10), String(i + 1), { s: 12, t: 1, halo: 0, c: 'h', a: 'e' }]);
        if (p.d !== 2) out.push(['ln', 21, y + 17, 21, 76, { w: 2 }]); out.push(['bx', 11, y, 20, 17, '', { f: 'b' }], ['bx', 17, y + .4, 8, 1.4, '', { f: 'y', w: 1.4 }], ['man', 21, y + 1.8, 12.5, { c: 'k' }]);
        out.push(['ci', 60, 40, 1.6, '', { f: 'k' }], vec(60, 40, 0, N / 40, '$F_N$', 'F'), vec(60, 40, 0, -p.m * g / 40, '$F_g$', 'k'), vec(72, 40, 0, s.a * 2.4, '$a$', 'a'), vec(48, 40, 0, s.v * 1.6, '$v$', 'v')); return out;
      },
      graphs: (s, p) => [{ gx: [0, 7, 1, '$t$ (s)'], gy: [0, 1200, 300, 'Scale (N)'], h: 160, l: [line([[0, p.m * g], [7, p.m * g]], 'h', { d: 1, w: 1.8 }), line(col(s.tr, 0, 1), 'F')], tx: [[6.1, p.m * g + (p.m * g > 1000 ? -70 : 70), 'weight', { s: 13, c: 'h' }]] }, { gx: [0, 7, 1, '$t$ (s)'], gy: [-20, 20, 10, '$v$ (m/s)'], low: 1, h: 110, l: [line(col(s.tr, 0, 2), 'v')] }],
      out: (s, p) => [['Time', s.t, 's', 1], ['Weight', p.m * g, 'N', 0], ['Scale shows', s.N === undefined ? p.m * g : s.N, 'N', 0], ['Acceleration', (s.a > 0 ? '+' : '') + A.fmt(s.a, 1) + ' m/s²']]
    };
  };

  /* a pull that grows slowly, against friction */
  S.pull = () => {
    const k = 9, X = x => 25 + x * k, rate = 5;
    return {
      params: [['m', 'Mass of the box', 1, 6, 1, 4, 'kg'], ['ms', '$\\mu_s$', .1, .9, .1, .5, ''], ['mk', '$\\mu_k$', .1, .9, .1, .3, '']], view: [120, 36],
      init: p => ({ x: 0, v: 0, F: 0, f: 0, tr: [[0, 0, 0]], max: p.ms * p.m * g }),
      step(s, p, dt) { s.F = rate * s.t; const mk = Math.min(p.mk, p.ms); if (!s.go && s.F > s.max) { s.go = s.t; s.f = mk * p.m * g; rec(s, 'tr', s.t, [s.max, s.F], 0); } if (s.go) { s.f = mk * p.m * g; s.v += (s.F - s.f) / p.m * dt; s.x += s.v * dt; } else s.f = s.F; rec(s, 'tr', s.t, [s.f, s.F], .05); return s.x > 6 || s.F >= 70; },
      draw(s, p) { const z = 9 + p.m * 1.3, x = X(s.x), out = [['gr', 2, 9, 118, 9], ['bx', x - z / 2, 9.2, z, z, p.m + ' kg', { f: '#EBD9C3' }], vec(x + z / 2, 9 + z * .55, s.F * .45, 0, '$F$', 'F'), vec(x - z / 2 - .5, 9 + 1.3, -s.f * .45, 0, '$F_f$', 'a')]; if (s.go) out.push(vec(x, 14 + z, Math.min(s.v * 4, 26), 0, '$v$', 'v')); out.push(['tx', 3, 33, s.go ? 'the box slides' : 'the box does not move', { a: 's', s: 14, c: s.go ? 'a' : 'h' }]); return out; },
      graphs: s => [{ gx: [0, 60, 10, 'Pull $F$ (N)'], gy: [0, 60, 10, 'Friction $F_f$ (N)'], w: 270, h: 220, l: [line(s.tr.map(r => [Math.min(60, r[2]), r[1]]), 'a')] }],
      out: s => [['Pull', s.F, 'N', 0], ['Friction', s.f, 'N', 0], ['Velocity', s.v, 'm/s', 1]]
    };
  };

  /* block on an incline */
  S.ramp = () => {
    const L = 9;
    return {
      params: [['th', 'Angle $\\theta$', 0, 60, 1, 20, '°'], ['m', 'Mass', 1, 6, 1, 2, 'kg'], ['ms', '$\\mu_s$', 0, .9, .1, .5, ''], ['mk', '$\\mu_k$', 0, .9, .1, .3, '']], opts: [['c', 'Show', ['forces', 'components of gravity'], 0]], view: [118, 78],
      init(p) { const s = { x: 0, v: 0 }, t = p.th * D, mk = Math.min(p.mk, p.ms); s.par = p.m * g * Math.sin(t); s.N = p.m * g * Math.cos(t); s.rest = s.par <= p.ms * s.N + 1e-9; s.f = s.rest ? s.par : mk * s.N; s.a = (s.par - s.f) / p.m; return s; },
      step(s) { s.x = s.a * s.t * s.t / 2; s.v = s.a * s.t; if (s.x >= L - 1.6) { s.x = L - 1.6; return true; } return s.rest ? s.t >= 1.5 : s.t > 20; },
      draw(s, p) {
        const t = p.th * D, k = Math.min(9.4, 42 / (L * Math.max(.1, Math.sin(t)))), len = L * k, x0 = 100, y0 = 15, z = 9, u = len - 9 - s.x * k, q = 1 / (p.m * g) * 16, c = Math.cos(t), sn = Math.sin(t), cx = x0 - u * c + z / 2 * sn, cy = y0 + u * sn + z / 2 * c, out = [['gr', 2, 15, 116, 15], ['ramp', x0, y0, len, p.th, { m: 1, lab: p.th > 12 ? '$\\theta$' : '' }]];
        out.push(['on', x0, y0, p.th, [['bx', u - z / 2, .2, z, z, '', { f: '#EBD9C3' }]], { m: 1 }]);
        const F = (n, a, lab, c1, o) => vec(cx, cy, n * q * Math.cos(a), n * q * Math.sin(a), lab, c1, o); out.push(F(p.m * g, -Math.PI / 2, '$F_g$', 'k'), F(s.N, Math.PI / 2 - t, '$F_N$', 'F'), F(s.f, Math.PI - t, '$F_f$', 'a')); if (p.c) out.push(F(s.par, -t, '$F_g\\sin\\theta$', 'x', { d: 1 }), F(s.N, -Math.PI / 2 - t, '$F_g\\cos\\theta$', 'x', { d: 1, l: [-Math.max(0, 36 - p.th * 1.85), 0] })); out.push(['ci', cx, cy, .9, '', { f: 'k' }]);
        out.push(['tx', 3, 74.5, s.t ? s.rest ? 'the block stays' : 'the block slides' : '', { a: 's', s: 14, c: s.rest ? 'g' : 'a' }]); return out;
      },
      out: (s, p) => [['Gravity along the ramp', s.par, 'N', 1], ['Normal force', s.N, 'N', 1], ['Friction', s.f, 'N', 1], ['Greatest static friction', p.ms * s.N, 'N', 1], ['Acceleration', s.a, 'm/s²', 1]]
    };
  };

  /* two blocks and a string */
  S.atwood = () => ({
    params: [['mA', 'Mass of A', .5, 6, .5, 2, 'kg'], ['mB', 'Mass of B', .5, 6, .5, 3, 'kg']], opts: [['w', 'Setup', ['both hang', 'A on a frictionless table'], 0]], view: [104, 66],
    init: p => ({ x: 0, a: p.w ? p.mB * g / (p.mA + p.mB) : (p.mB - p.mA) * g / (p.mA + p.mB), T: p.w ? p.mA * p.mB * g / (p.mA + p.mB) : 2 * p.mA * p.mB * g / (p.mA + p.mB) }),
    step(s) { s.x = s.a * s.t * s.t / 2; s.v = s.a * s.t; if (Math.abs(s.x) >= 1.2) { s.x = Math.sign(s.x) * 1.2; return true; } return s.t > 3; },
    draw(s, p) {
      const k = 9, z = m => 7 + m * 1.1, q = .42, out = [], F = (x, y, n, lab, c) => vec(x, y, 0, n * q, lab, c), zA = z(p.mA), zB = z(p.mB);
      if (p.w) { const xa = 30 + s.x * k, yt = 40, yb = 22 - s.x * k; out.push(['bx', 2, yt - 3, 66, 3, '', { f: 'q' }], ['bx', 8, 3, 3, 34, '', { f: 'q' }], ['bx', 56, 3, 3, 34, '', { f: 'q' }], ['ln', xa + zA / 2, yt + zA / 2, 72, yt + zA / 2, { w: 2 }], ['pu', 72, yt + zA / 2 - 3.4, 3.4, { to: [66, yt - 1.5] }], ['ln', 75.4, yt + zA / 2 - 3.4, 75.4, yb + zB / 2, { w: 2 }], ['bx', xa - zA / 2, yt, zA, zA, 'A', { f: 'b' }], ['bx', 75.4 - zB / 2, yb - zB / 2, zB, zB, 'B', { f: '#FFD9BD' }], vec(xa + zA / 2, yt + zA / 2, s.T * q, 0, '$T$', 'F', { at: 'm', l: [0, -4] }), F(75.4, yb + zB / 2, s.T, '$T$', 'F'), F(75.4, yb - zB / 2, -p.mB * g, '$F_{gB}$', 'k')); return out; }
      const ya = 32 + s.x * k, yb = 32 - s.x * k; out.push(['gr', 74, 64, 30, 64], ['pu', 52, 56, 6, { to: [52, 64] }], ['ln', 46, 56, 46, ya + zA / 2, { w: 2 }], ['ln', 58, 56, 58, yb + zB / 2, { w: 2 }], ['bx', 46 - zA + 1.5, ya - zA / 2, zA, zA, 'A', { f: 'b' }], ['bx', 58 - 1.5, yb - zB / 2, zB, zB, 'B', { f: '#FFD9BD' }]);
      out.push(F(46 - zA - 4, ya, s.T, '$T$', 'F'), F(46 - zA - 4, ya, -p.mA * g, '$F_{gA}$', 'k'), F(58 + zB + 4, yb, s.T, '$T$', 'F'), F(58 + zB + 4, yb, -p.mB * g, '$F_{gB}$', 'k')); return out;
    },
    out: (s, p) => [['Weight of A', p.mA * g, 'N', 0], ['Weight of B', p.mB * g, 'N', 0], ['Tension', s.T, 'N', 1], ['Magnitude of the acceleration', Math.abs(s.a), 'm/s²', 1]]
  });

  /* springs with hanging masses */
  S.hang = o => {
    const K = [20, 100, o.k || 40], seen = [[], [], []], names = ['A', 'B', 'mystery spring'];
    return {
      params: [['m', 'Hanging mass', 0, 1, .1, 0, 'kg']], opts: [['w', 'Spring', names, o.only || 0]], still: 1, view: [74, 72],
      init(p) { const x = p.m * g / K[p.w] * 100, l = seen[p.w]; if (p.m && !l.some(q => Math.abs(q[1] - p.m * g) < .01)) l.push([x, p.m * g]); return { x, seen }; },
      draw(s, p) { const top = 68, L0 = 12, k = .82, y = top - L0 - s.x * k, z = 4 + p.m * 6, out = [['gr', 60, top, 14, top], ['ln', 58, top, 58, 4, { w: 1.6 }]]; for (let c = 0; c <= 60; c += 10) out.push(['ln', 56, top - L0 - c * k, 60, top - L0 - c * k, { w: 1.4 }], ['tx', 61.5, top - L0 - c * k, c + (c ? '' : ' cm'), { a: 's', s: 12, t: 1, halo: 0 }]); out.push(['sp', 34, top, 34, y, { r: 2.4 - p.w % 2 * .4, n: 9, w: p.w === 1 ? 3 : 1.9 }], ['ln', 30, y, 56, y, { c: 'o', d: 1, w: 1.5 }]); if (p.m) out.push(['bx', 34 - z / 2 - 2, y - z - 1, z + 4, z, '', { f: '#9AA7B8' }], ['ln', 34, y, 34, y - 1, { w: 2 }], ['tx', 30.5 - z / 2, y - z / 2 - 1, A.fmt(p.m, 1) + ' kg', { s: 14, a: 'e' }]); return out; },
      graphs: (s, p) => [{ gx: [0, 60, 10, 'Stretch (cm)'], gy: [0, 10, 2, 'Force on the spring (N)'], w: 270, h: 220, pt: seen[p.w].map(q => [q[0], q[1], '', { c: 'x' }]) }],
      out: (s, p) => [['Force on the spring', p.m * g, 'N', 0], ['Stretch', s.x, 'cm', 1]], seen
    };
  };

  /* two masses attract each other */
  S.grav = () => ({
    params: [['m1', 'Mass 1', 1, 4, 1, 1, '× m'], ['m2', 'Mass 2', 1, 4, 1, 1, '× m'], ['r', 'Distance', .5, 5, .5, 2, '× d']], still: 1, view: [120, 40], init: p => ({ f: p.m1 * p.m2 * 4 / (p.r * p.r) }),
    draw(s, p) { const k = 15, xa = 60 - p.r * k / 2, xb = 60 + p.r * k / 2, R = m => 2.4 * Math.cbrt(m), n = clamp(s.f * 2.4, .6, 30); return [['dim', xa, 8, xb, 8, '$r$'], ['ln', xa, 10, xa, 20, { c: 'l', w: 1.2 }], ['ln', xb, 10, xb, 20, { c: 'l', w: 1.2 }], ['ci', xa, 20, R(p.m1), '', { f: 'b' }], ['ci', xb, 20, R(p.m2), '', { f: '#FFD9BD' }], ['tx', xa, 13.6, '$m_1$'], ['tx', xb, 13.6, '$m_2$'], ['ar', xa, 28, xa + n, 28, '', { c: 'F', w: 3.4 }], ['ar', xb, 32, xb - n, 32, '', { c: 'F', w: 3.4 }], ['ln', xa, 23, xa, 28, { c: 'F', w: 1.2, d: 1 }], ['ln', xb, 23, xb, 32, { c: 'F', w: 1.2, d: 1 }]]; },
    out: s => [['Force on each mass', A.fmt(s.f, 2) + ' × the force at the start']]
  });

  /* ball on a string, seen from above */
  S.whirl = o => {
    const k = 11, cx = 42, cy = o.cut ? 26 : 33;
    return {
      params: [['v', 'Speed', 1, 8, .5, 4, 'm/s'], ['r', 'Radius', .5, 2, .5, 2, 'm']], view: [84, 66], speed: .7, init: p => ({ f: 0, x: p.r, y: 0, tr: [] }),
      step(s, p) { const w = p.v / p.r, tc = o.cut ? 2 * Math.PI / w : 1e9; if (s.t < tc) { s.f = w * s.t; s.x = p.r * Math.cos(s.f); s.y = p.r * Math.sin(s.f); s.vx = -p.v * Math.sin(s.f); s.vy = p.v * Math.cos(s.f); } else { s.free = 1; s.x = p.r; s.y = p.v * (s.t - tc); s.vx = 0; s.vy = p.v; } if (s.t >= s.tr.length * .1 - 1e-9) s.tr.push([s.x, s.y]); return o.cut ? s.y > 3.2 - .23 * p.v && !!s.free : s.t >= Math.max(2, 4 * Math.PI / w); },
      draw(s, p) { const X = x => cx + x * k, Y = y => cy + y * k, z = p.v * 2.6 / p.v, out = [['ci', cx, cy, p.r * k, '', { f: 'n', c: 'l', d: 1 }], ['dot', cx, cy, '', { r: 4 }]]; s.tr.slice(-40).forEach(q => out.push(['dot', X(q[0]), Y(q[1]), '', { r: 2.2, c: 'h' }])); if (!s.free) out.push(['ln', cx, cy, X(s.x), Y(s.y), { w: 1.8 }]); const vx = s.vx === undefined ? 0 : s.vx, vy = s.vy === undefined ? p.v : s.vy, ac = p.v * p.v / p.r; out.push(vec(X(s.x), Y(s.y), vx * z, vy * z, '$v$', 'v')); if (!s.free) out.push(vec(X(s.x), Y(s.y), -s.x / p.r * clamp(ac * .5, 3, 26), -s.y / p.r * clamp(ac * .5, 3, 26), '$a_c$', 'a')); out.push(['ci', X(s.x), Y(s.y), 1.7, '', { f: 'y' }]); return out; },
      out: (s, p) => [['Time', s.t, 's', 1], ['Centripetal acceleration $v^2/r$', s.free ? 0 : p.v * p.v / p.r, 'm/s²', 1], ['Time for one turn', 2 * Math.PI * p.r / p.v, 's', 2]]
    };
  };

  /* wagon in a vertical loop, a motor keeps its speed constant */
  S.loop = () => ({
    params: [['v', 'Speed', 1, 10, .5, 7, 'm/s'], ['r', 'Radius', .9, 3.6, .1, 2.5, 'm']], view: [96, 75], speed: .7,
    init: p => ({ f: 0, x: 0, y: 0, N: g + p.v * p.v / p.r, tr: [], min: 1e9 }),
    step(s, p, dt) { if (!s.off) { s.f += p.v / p.r * dt; s.x = p.r * Math.sin(s.f); s.y = p.r - p.r * Math.cos(s.f); s.N = p.v * p.v / p.r + g * Math.cos(s.f); if (Math.abs(s.f - Math.PI) < .03) s.top = s.N; if (s.N < -1e-6) { s.off = 1; s.vx = p.v * Math.cos(s.f); s.vy = p.v * Math.sin(s.f); s.N = 0; } } else { s.vy -= g * dt; s.x += s.vx * dt; s.y += s.vy * dt; } if (s.t >= s.tr.length * .06 - 1e-9) s.tr.push([s.x, s.y]); if (!s.off && s.f >= 2 * Math.PI) { s.done = 1; return true; } return !!s.off && (s.y <= 0 || Math.hypot(s.x, s.y - p.r) > p.r + .02); },
    draw(s, p) { const k = 8.4, q = Math.min(.55, 44 / (g + p.v * p.v / p.r)), X = x => 48 + x * k, Y = y => 11 + y * k, out = [['gr', 4, 11, 92, 11], ['ci', X(0), Y(p.r), p.r * k, '', { f: 'w', w: 3 }], ['dim', X(0), Y(p.r), X(p.r) - .4, Y(p.r), '$r$']]; s.tr.forEach(q => out.push(['dot', X(q[0]), Y(q[1]), '', { r: 2, c: 'h' }])); const cx = X(s.x), cy = Y(s.y), nx = -Math.sin(s.f), ny = Math.cos(s.f), sh = !s.off && ny < -.7 ? 1.7 : 0; if (!s.off) out.push(vec(cx + sh, cy, nx * s.N * q, ny * s.N * q, '$F_N$', 'F', sh ? { l: [12, 0] } : null)); out.push(vec(cx - sh, cy, 0, -g * q, '$F_g$', 'k', sh ? { l: [-12, 0] } : null), ['ci', cx, cy, 1.7, '', { f: 'o' }]); if (s.off) out.push(['tx', 4, 71, 'it leaves the track', { a: 's', s: 14, c: 'a' }]); return out; },
    out: (s, p) => [['Normal force on 1 kg', s.off ? 0 : s.N, 'N', 1], ['Needed at the top: $v^2/r$', p.v * p.v / p.r, 'm/s²', 1], ['Normal force at the top', s.top === undefined || s.off ? '–' : A.fmt(Math.max(0, s.top), 1) + ' N']]
  });

  /* car on a banked curve, seen from behind, center on the left */
  S.bank = () => ({
    params: [['v', 'Speed', 0, 30, 1, 10, 'm/s'], ['th', 'Bank angle', 0, 45, 1, 20, '°'], ['r', 'Radius of the curve', 20, 100, 10, 30, 'm']], still: 1, view: [112, 64],
    init(p) { const t = p.th * D, a = p.v * p.v / p.r; return { a, f: a * Math.cos(t) - g * Math.sin(t), N: a * Math.sin(t) + g * Math.cos(t) }; },
    draw(s, p) { const t = p.th * D, L = 62, x0 = 26, y0 = 12, u = 34, cx = x0 + u * Math.cos(t) - 4.6 * Math.sin(t), cy = y0 + u * Math.sin(t) + 4.6 * Math.cos(t), q = Math.min(1.75, 27 / Math.max(s.N, Math.abs(s.f))), F = (n, a, lab, c) => vec(cx, cy, n * q * Math.cos(a), n * q * Math.sin(a), lab, c), free = Math.abs(s.f) < .3; const out = [['ramp', x0, y0, L, p.th, { f: 'q', lab: p.th > 10 ? '$\\theta$' : '' }], ['ln', 4, 12, 96, 12, { c: 'h', d: 1, w: 1.3 }], ['on', x0, y0, p.th, [['ci', u - 5, 1.8, 1.7, '', { f: 'k' }], ['ci', u + 5, 1.8, 1.7, '', { f: 'k' }], ['bx', u - 7, 2.2, 14, 4.6, '', { f: '#9FD0C6' }], ['pa', [[u - 5, 6.8], [u - 3.4, 10], [u + 3.4, 10], [u + 5, 6.8]], { z: 1, f: 'w' }]]], F(g, -Math.PI / 2, '$F_g$', 'k'), F(s.N, Math.PI / 2 + t, '$F_N$', 'F'), free ? null : F(Math.abs(s.f), s.f > 0 ? Math.PI + t : t, '$F_f$', 'a'), ['ar', 24, 56, 12, 56, 'center', { c: 'h', at: 'm' }]]; if (free) out.push(['tx', 80, 57, 'no friction needed', { c: 'g', b: 1 }]); return out; },
    out: (s, p) => [['Needed: $v^2/r$', s.a, 'm/s²', 1], ['From the normal force alone: $g\\tan\\theta$', g * Math.tan(p.th * D), 'm/s²', 1], ['Friction', Math.abs(s.f) < .3 ? 'not needed' : s.f > 0 ? 'points down the bank' : 'points up the bank']]
  });

  /* satellites: radius in Earth radii, period in hours */
  S.sat = o => {
    const RE = 6.371e6, GM = 3.986e14, per = r => 2 * Math.PI * Math.sqrt((r * RE) ** 3 / GM) / 3600, k = 4.4, C = [45, 38];
    return {
      params: [['r', 'Radius of the orbit', 1.1, 8, .1, 4, 'Earth radii']], view: [90, 76], init: p => ({ T: per(p.r), v: Math.sqrt(GM / (p.r * RE)) / 1000 }), step: s => s.t >= 6,
      draw(s, p) { const out = [['ci', C[0], C[1], k, '', { f: '#9CC7E8' }]], one = (r, c, lab) => { const a = 2 * Math.PI * s.t * 2.4 / per(r) + .6, x = C[0] + r * k * Math.cos(a), y = C[1] + r * k * Math.sin(a), v = 11 / Math.sqrt(r) * 1.4; out.push(['ci', C[0], C[1], r * k, '', { f: 'n', c: 'l' }], vec(x, y, -Math.sin(a) * v, Math.cos(a) * v, '', 'v'), ['ci', x, y, 1.2, '', { f: c }]); if (lab) out.push(['tx', x + 3.4 * Math.cos(a), y + 3.4 * Math.sin(a), lab, { s: 13 }]); }; if (o.two) one(o.two, 'h', 'B'); one(p.r, 'o', o.two ? 'A' : ''); return out; },
      out: s => [['Speed', s.v, 'km/s', 2], ['Period', s.T, 'hours', 1]]
    };
  };
})(window.APCSA);
