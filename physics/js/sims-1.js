/* sims-1.js - experiments for Unit 1, Kinematics. The format is described in sim.js */
(function (A) {
  'use strict';
  const S = A.sims, { rec, col, ruler, vec, line, now } = A, g = 10, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* arrows on a line: three steps and their sum */
  S.sumline = () => ({
    params: [['a', 'Step 1', -6, 6, 1, 3, 'm'], ['b', 'Step 2', -6, 6, 1, 2, 'm'], ['c', 'Step 3', -6, 6, 1, 0, 'm']], still: 1, view: [120, 36],
    draw: (s, p) => { const X = v => 60 + v * 3.6, st = [p.a, p.b, p.c], out = ruler(X, 9, -15, 15, 5, { lab: 'm' }); let x = 0; st.forEach((v, i) => { if (v) out.push(['ar', X(x), 27 - i * 5, X(x + v), 27 - i * 5, '', { c: 'x', w: 4 }], ['ln', X(x + v), 27 - i * 5, X(x + v), 9, { c: 'l', w: 1.2, d: 1 }]); x += v; }); if (x) out.push(['ar', X(0), 11.5, X(x), 11.5, '', { c: 'o', w: 5 }]); out.push(['dot', X(0), 9, '', { r: 5 }], ['tx', X(0), 32.5, 'start', { s: 13 }]); return out; },
    out: (s, p) => { const d = p.a + p.b + p.c; return [['Sum of the arrows (displacement)', (d > 0 ? '+' : '') + A.fmt(d), 'm'], ['Distance walked', Math.abs(p.a) + Math.abs(p.b) + Math.abs(p.c), 'm']]; }
  });

  /* a walk in legs of equal time; target: [x0, v1, v2, ...] */
  S.legs = o => {
    const n = o.legs || 3, T = o.each || 2, tg = o.target, X = x => 12 + x * 9.6, path = (x0, v) => { const l = [[0, x0]]; v.forEach((u, i) => l.push([(i + 1) * T, l[i][1] + u * T])); return l; };
    return {
      params: [['x0', 'Start at', 0, 10, 1, 0, 'm']].concat(Array.from({ length: n }, (_, i) => ['v' + (i + 1), '$v$ from ' + i * T + ' to ' + (i + 1) * T + ' s', -3, 3, .5, 0, 'm/s'])), view: [120, 27], speed: 1.6,
      init: p => ({ x: p.x0, tr: [[0, p.x0]] }),
      step(s, p, dt) { const k = Math.min(n - 1, Math.floor((s.t - dt / 2) / T)); s.v = p['v' + (k + 1)]; s.x += s.v * dt; rec(s, 'tr', s.t, [s.x], .05); if (s.t >= n * T - 1e-9 || s.x < -.9 || s.x > 10.9) { s.tr.push([s.t, s.x]); s.end = s.t >= n * T - 1e-6; return true; } return false; },
      draw: s => ruler(X, 7, 0, 10, 1, { lab: 'm' }).concat([['man', X(s.x), 7.2, 15, { c: 'x' }], s.v ? vec(X(s.x), 25, s.v * 4, 0, '$v$', 'v') : null]),
      graphs: (s, p) => [{ gx: [0, n * T, o.each || 1, '$t$ (s)'], gy: [0, 10, 2, '$x$ (m)'], h: 170, l: (tg ? [line(path(tg[0], tg.slice(1)), 'h', { d: 1, w: 3 })] : []).concat([line(s.tr, 'x')]), pt: [now(s.t, clamp(s.x, 0, 10))] }].concat(o.v ? [{ gx: [0, n * T, o.each || 1, '$t$ (s)'], gy: [-3, 3, 1, '$v$ (m/s)'], low: 1, h: 120, l: Array.from({ length: n }, (_, i) => i).filter(i => s.t > i * T + 1e-6).map(i => line([[i * T, p['v' + (i + 1)]], [Math.min(s.t, (i + 1) * T), p['v' + (i + 1)]]], 'v')) }] : []),
      out: s => [['Time', s.t, 's', 1], ['Position', s.x, 'm', 1]]
    };
  };

  /* cart with constant acceleration (a fan), linked graphs, a dot every half second */
  S.cart = o => {
    const T = o.T || 8, lo = o.lo === undefined ? -10 : o.lo, hi = o.hi === undefined ? 30 : o.hi, k = 104 / (hi - lo), X = x => 8 + (x - lo) * k, vm = o.vm || 12, which = o.graphs || 'xva';
    return {
      params: [['x0', 'Initial position $x_0$', lo, hi, 1, 0, 'm'], ['v0', 'Initial velocity $v_0$', -8, 8, .5, 2, 'm/s'], ['a', 'Acceleration $a$', -3, 3, .5, 0, 'm/s²']], view: [120, 30], speed: 1.2,
      init: p => ({ x: p.x0, v: p.v0, tr: [[0, p.x0, p.v0, p.a]], dots: [p.x0] }),
      step(s, p, dt) { const t = s.t; s.x = p.x0 + p.v0 * t + p.a * t * t / 2; s.v = p.v0 + p.a * t; s.stop = s.stop || p.a && p.v0 * s.v < 0 ? s.stop || s.x : null; rec(s, 'tr', t, [s.x, s.v, p.a], .05); if (t >= s.dots.length * .5 - 1e-9) s.dots.push(s.x); s.min = Math.min(s.min === undefined ? 1e9 : s.min, s.x); s.max = Math.max(s.max === undefined ? -1e9 : s.max, s.x); return t >= T - 1e-9 || s.x < lo - 1 || s.x > hi + 1 || !!(o.until && o.until(s, p)); },
      draw: (s, p) => ruler(X, 8, lo, hi, (hi - lo) / 8, { lab: 'm' }).concat(s.dots.map(x => ['dot', X(x), 1.4, '', { r: 3, c: 'x' }]), o.flag === undefined ? [] : [['ln', X(o.flag), 8, X(o.flag), 24, { w: 2 }], ['pa', [[X(o.flag), 24], [X(o.flag) + 5, 22], [X(o.flag), 20]], { f: 'y', z: 1 }]], [['cart', X(s.x) - 5, 8, 10, 7, '', { f: 'b' }], p.a ? ['wheel', X(s.x) - Math.sign(p.a) * 6.5, 14, 2.2, { n: 3, a: s.t * 900, w: 1.6 }] : null, vec(X(s.x), 19, s.v * 2, 0, '$v$', 'v'), vec(X(s.x), 25, p.a * 4, 0, '$a$', 'a')]),
      graphs: (s, p) => { const ax = [0, T, T > 8 ? 2 : 1, '$t$ (s)']; return [which.includes('x') && { gx: ax, gy: [lo, hi, (hi - lo) / 4, '$x$ (m)'], h: o.gh || 96, l: [line(col(s.tr, 0, 1), 'x')], pt: [now(s.t, clamp(s.x, lo, hi))] }, which.includes('v') && { gx: ax, gy: [-vm, vm, vm / 2, '$v$ (m/s)'], low: 1, h: o.gh || 96, l: [line(col(s.tr, 0, 2), 'v')], pt: [now(s.t, clamp(s.v, -vm, vm))], fill: o.area && s.tr.length > 2 ? [[0, s.tr[s.tr.length - 1][0], 0, 'v']] : null }, which.includes('a') && { gx: ax, gy: [-4, 4, 2, '$a$ (m/s²)'], low: 1, h: 70, l: [line(col(s.tr, 0, 3), 'a')], pt: [now(s.t, p.a)] }]; },
      out: (s, p) => [['Time', s.t, 's', 1], ['Position', s.x, 'm', 1], ['Velocity', s.v, 'm/s', 1], o.area ? ['Displacement', s.x - p.x0, 'm', 1] : ['Speed', Math.abs(s.v), 'm/s', 1]]
    };
  };

  /* average velocity over a shorter and shorter interval, x = t² */
  S.secant = () => ({
    params: [['t', 'Moment $t$', 1, 4, .5, 2, 's'], ['d', 'Interval $Δt$', .01, 2, .01, 2, 's']], still: 1, view: [104, 58, 6],
    draw(s, p) { const f = t => t * t, a = p.t, b = p.t + p.d, m = (f(b) - f(a)) / (b - a), G = A.figGraph({ gx: [0, 6, 1, '$t$ (s)'], gy: [0, 36, 6, '$x$ (m)'], w: 540, h: 272, l: [[f, { c: 'x', w: 3 }], [[[Math.max(0, a - 2), f(a) - m * Math.min(a, 2)], [Math.min(6, a + 2.6), f(a) + m * (Math.min(6, a + 2.6) - a)]], { c: 'v', w: 2.4 }]], pt: [[a, f(a), '', { c: 'o', r: 6 }], [b, f(b), '', { c: 'o', r: 6 }]] }); return [['svg', G[0]]]; },
    out(s, p) { const a = p.t, b = p.t + p.d; return [['$Δx$', b * b - a * a, 'm', p.d < .1 ? 4 : 2], ['$Δt$', p.d, 's', 2], ['Average velocity $Δx/Δt$', (b * b - a * a) / p.d, 'm/s', 2]]; }
  });

  /* ball straight up or down */
  S.drop = o => {
    const top = o.top || 40, k = 62 / top, Y = y => 6 + y * k, vm = o.vm || 30, T = o.T || 6;
    return {
      params: [['v0', 'Thrown with $v_0$', -10, 25, 1, 0, 'm/s'], ['h0', 'From height', 0, 30, 1, 0, 'm']], opts: [['m', 'Ball', ['tennis ball', 'steel ball'], 0]], view: [66, 72, 5.4],
      init: p => ({ y: p.h0, v: p.v0, tr: [[0, p.h0, p.v0]], dots: [p.h0], max: p.h0 }),
      step(s, p) { const t = s.t; s.y = p.h0 + p.v0 * t - g / 2 * t * t; s.v = p.v0 - g * t; if (t >= s.dots.length * .25 - 1e-9) s.dots.push(Math.max(0, s.y)); s.max = Math.max(s.max, s.y); const end = s.y <= 0 && t > .02; if (end) { s.y = 0; s.hit = s.v; } rec(s, 'tr', t, [s.y, s.v], .03); if (end) s.tr.push([t, 0, s.v]); return end || t > 12 || !!(o.until && o.until(s, p)); },
      draw: (s, p) => { const x = 30, out = [['gr', 12, 6, 58, 6]]; for (let h = 0; h <= top; h += top / 8) out.push(['ln', 10, Y(h), 12, Y(h), { w: 1.4 }], ['tx', 9, Y(h), A.fmt(h) + (h ? '' : ' m'), { s: 13, a: 'e', t: 1, halo: 0 }]); out.push(['ln', 12, 6, 12, Y(top), { w: 1.6 }]); if (o.mark) out.push(['ln', 12, Y(o.mark), 56, Y(o.mark), { c: 'o', d: 1 }]); s.dots.forEach(y => out.push(['dot', x, Y(y), '', { r: 3, c: 'x' }])); out.push(['ci', x, Y(s.y) + 1.6, 1.8, '', { f: p.m ? '#5B6B80' : 'y', w: 1.6 }], vec(x + 7, Y(s.y) + 1.6, 0, s.v * .62, '$v$', 'v'), vec(x + 17, Y(s.y) + 1.6, 0, -g * .75, '$a$', 'a')); return out; },
      graphs: s => [{ gx: [0, T, 1, '$t$ (s)'], gy: [0, top, top / 4, '$y$ (m)'], h: 104, l: [line(col(s.tr, 0, 1), 'x')] }, { gx: [0, T, 1, '$t$ (s)'], gy: [-vm, vm, vm / 3, '$v$ (m/s)'], low: 1, h: 118, l: [line(col(s.tr, 0, 2), 'v')] }, { gx: [0, T, 1, '$t$ (s)'], gy: [-15, 5, 5, '$a$ (m/s²)'], low: 1, h: 66, l: [line([[0, -g], [Math.max(.01, s.t), -g]], 'a')] }],
      out: s => [['Time', s.t, 's', 2], ['Height', s.y, 'm', 1], ['Velocity', s.v, 'm/s', 1], ['Highest so far', s.max, 'm', 1]]
    };
  };

  /* one motion seen from the ground and from a train; toss: a ball thrown straight up in the train */
  S.train = o => {
    const k = 3, T = o.T || 4;
    return {
      params: [['vt', 'Train relative to the ground', -8, 8, 1, 5, 'm/s'], ['vp', 'Passenger relative to the train', -4, 4, 1, 2, 'm/s']], opts: [['f', 'Watch from', ['the ground', 'the train'], 0]], view: [130, 40],
      init: () => ({ tr: [[0, 0, 0]], b: [] }),
      step(s, p) { s.xt = p.vt * s.t; s.xp = p.vp * s.t; const u = s.t % 2; if (o.toss) { s.by = 10 * u - g / 2 * u * u; rec(s, 'b', s.t, [s.xt, s.by], .1); } rec(s, 'tr', s.t, [s.xt + s.xp, s.xp], .05); return s.t >= T; },
      draw(s, p) {
        const xt = s.xt || 0, xp = s.xp || 0, cam = p.f ? xt : 0, X = x => 65 + (x - cam) * k, W = 54, out = [['bx', -5, 0, 140, 8, '', { f: '#E8EFE4', c: 'n' }], ['gr', 0, 8, 130, 8]];
        for (let i = -40; i <= 40; i++) { const x = X(i * 8); if (x > -6 && x < 136) out.push(['ln', x, 8, x, 16, { w: 2.4, c: '#8A6A4A' }], ['ci', x, 18.5, 3.2, '', { f: '#BFD8B8', c: '#6E9468', w: 1.4 }]); }
        const L = X(xt) - W, on = x => x > -45 && x < 150; if (on(L + W)) { out.push(['bx', L, 11, 2 * W, 22, '', { f: '#F3F8FA' }]); for (let i = 1; i < 6; i++) out.push(['ln', L + i * W / 3, 14, L + i * W / 3, 33, { c: 'l', w: 3 }]); out.push(['ln', L, 14, L + 2 * W, 14, { c: 'l' }], ['ci', L + 14, 9.8, 2, '', { f: 'w' }], ['ci', L + 2 * W - 14, 9.8, 2, '', { f: 'w' }]); if (o.toss) out.push(['man', X(xt) - 3.4, 14.2, 11, { c: 'h' }]); }
        const px = X(xt + xp); if (o.toss) { const bx = X(xt), Y = y => 17 + y * 2.3; (s.b || []).filter(r => s.t - r[0] < 1.95).forEach(r => out.push(['dot', X(p.f ? xt : r[1]), Y(r[2]), '', { r: 2.2, c: 'h' }])); out.push(['ci', bx, Y(s.by || 0), 1.4, '', { f: 'y', w: 1.4 }]); } else { out.push(['man', px, 14.2, 12, { c: 'x' }]); const vis = p.f ? p.vp : p.vt + p.vp; out.push(vec(px, 28.6, vis * 2.6, 0, '$v$', 'v', { at: 'm' })); }
        out.push(['tx', 3, 37, p.f ? 'camera rides with the train' : 'camera stands on the ground', { a: 's', s: 13, c: 'h' }]); return out;
      },
      out: (s, p) => o.toss ? [['Time', s.t, 's', 1], ['Acceleration of the ball, ground', '10.0 m/s² down'], ['Acceleration of the ball, train', '10.0 m/s² down']] : [['Time', s.t, 's', 1], ['Passenger seen from the train', p.vp, 'm/s', 1], ['Passenger seen from the ground', p.vt + p.vp, 'm/s', 1]]
    };
  };

  /* pull the tip of a vector, see its components */
  S.comp = o => ({
    params: [], still: 1, view: [92, 62], init: p => { if (p.x === undefined) { p.x = o.x === undefined ? 4 : o.x; p.y = o.y === undefined ? 3 : o.y; } return {}; }, drag(id, x, y, p) { p.x = clamp(Math.round((x - 46) / 5.6), -7, 7); p.y = clamp(Math.round((y - 31) / 5.6), -5, 5); },
    draw(s, p) { const X = x => 46 + x * 5.6, Y = y => 31 + y * 5.6, out = [['grid', X(-8), Y(-5), 16 * 5.6, 10 * 5.6, 5.6], ['ln', X(-8), Y(0), X(8), Y(0), { w: 1.6 }], ['ln', X(0), Y(-5), X(0), Y(5), { w: 1.6 }]]; if (p.x && p.y) out.push(['ln', X(p.x), Y(0), X(p.x), Y(p.y), { c: 'h', d: 1, w: 1.4 }], ['ln', X(0), Y(p.y), X(p.x), Y(p.y), { c: 'h', d: 1, w: 1.4 }]); out.push(vec(X(0), Y(0), p.x * 5.6, 0, '$A_x$', 'x', { w: 4, at: 'm', side: p.y >= 0 ? 1 : -1 }), vec(X(0), Y(0), 0, p.y * 5.6, '$A_y$', 'a', { w: 4, at: 'm' }), vec(X(0), Y(0), p.x * 5.6, p.y * 5.6, '', 'k', { w: 3.6 }), ['han', X(p.x), Y(p.y), 'tip', { t: 'Tip of the vector' }]); return out; },
    out(s, p) { const a = Math.hypot(p.x, p.y); return [['$A_x$', p.x, ''], ['$A_y$', p.y, ''], ['Length $A$', a, '', 2], ['Angle above the $x$ axis', a ? Math.atan2(p.y, p.x) * 180 / Math.PI : 0, '°', 0]]; }
  });

  /* one ball dropped, one launched sideways at the same moment */
  S.fall2 = () => {
    const k = 2.2, H = 20, X = x => 14 + x * k, Y = y => 8 + y * k;
    return {
      params: [['v', 'Launch speed of B', 0, 20, 1, 8, 'm/s']], view: [120, 60], speed: .5, init: () => ({ d: [] }),
      step(s, p) { s.y = H - g / 2 * s.t * s.t; s.x = p.v * s.t; if (s.t >= s.d.length * .25 - 1e-9) s.d.push([s.x, Math.max(0, s.y)]); if (s.y <= 0) { s.y = 0; s.x = p.v * Math.sqrt(2 * H / g); s.d.push([s.x, 0]); return true; } return false; },
      draw(s, p) { const y = s.y === undefined ? H : s.y, x = s.x || 0, out = [['gr', 2, 8, 118, 8], ['bx', 2, 8, 9, H * k - .5, '', { f: 'q' }]]; s.d.forEach(([a, b]) => out.push(['ln', X(-.8), Y(b) + 1, X(a), Y(b) + 1, { c: 'l', w: 1.4, d: 1 }], ['dot', X(-.8), Y(b) + 1, '', { r: 3.4, c: 'x' }], ['dot', X(a), Y(b) + 1, '', { r: 3.4, c: 'v' }])); out.push(['ci', X(-.8), Y(y) + 1, 1.7, '', { f: 'x' }], ['ci', X(x), Y(y) + 1, 1.7, '', { f: 'v' }], ['tx', X(-.8), Y(H) + 5.5, 'A'], ['tx', X(0) + 4.5, Y(H) + 5.5, 'B']); if (s.t && y > 0) out.push(vec(X(x), Y(y) + 1, p.v * .8, 0, '', 'v'), vec(X(x), Y(y) + 1, 0, -g * s.t * .5, '', 'a')); return out; },
      out: s => [['Time', s.t, 's', 2], ['Height of A', s.y === undefined ? H : s.y, 'm', 1], ['Height of B', s.y === undefined ? H : s.y, 'm', 1], ['Distance of B from the wall', s.x || 0, 'm', 1]]
    };
  };

  /* projectile with target */
  S.cannon = o => {
    const k = o.k || 1.35, X = x => 9 + x * k, Y = y => 7 + y * k;
    return {
      params: [['v', 'Launch speed', 5, 30, 1, 20, 'm/s'], ['th', 'Angle', 0, 80, 1, 30, '°'], ['h', 'Height of the ramp', 0, 20, 1, 0, 'm']], view: [130, o.vh || 52],
      init: p => ({ x: 0, y: p.h, d: [[0, p.h]], tr: [[0, 0, 0]] }),
      step(s, p) { const a = p.th * Math.PI / 180, t = s.t; s.vx = p.v * Math.cos(a); s.vy = p.v * Math.sin(a) - g * t; s.x = s.vx * t; s.y = p.h + p.v * Math.sin(a) * t - g / 2 * t * t; rec(s, 'tr', t, [s.vx, s.vy], .04); s.top = Math.max(s.top || 0, s.y); if (t >= s.d.length * .25 - 1e-9) s.d.push([s.x, Math.max(0, s.y)]); if (s.y <= 0 && t > .01) { s.y = 0; s.land = s.x; return true; } return false; },
      draw(s, p) { const a = p.th * Math.PI / 180, out = [['gr', 2, 7, 128, 7]]; if (p.h) out.push(['bx', 2, 7, 7, p.h * k, '', { f: 'q' }]); if (o.flag) out.push(['ln', X(o.flag - 1.5), 7.4, X(o.flag + 1.5), 7.4, { c: 'o', w: 7 }], ['ln', X(o.flag), 7, X(o.flag), 15, { w: 2 }], ['pa', [[X(o.flag), 15], [X(o.flag) + 4, 13.5], [X(o.flag), 12]], { z: 1, f: 'y' }]); if (o.wall) out.push(['bx', X(o.wall[0]) - .6, 7, 1.2, o.wall[1] * k, '', { f: 'h' }]); for (let x = 10; X(x) < 126; x += 10) out.push(['tx', X(x), 3.4, x + (x === 10 ? ' m' : ''), { s: 12, t: 1, halo: 0 }]); if (!o.nodots) s.d.forEach(q => out.push(['dot', X(q[0]), Y(q[1]), '', { r: 2.8, c: 'x' }])); out.push(['on', X(0), Y(p.h), p.th, [['bx', -4, -1.4, 7, 2.8, '', { f: '#5B6B80' }]]], ['ci', X(s.x), Y(s.y), 1.2, '', { f: 'y', w: 1.6 }]); if (s.vx !== undefined && s.land === undefined) out.push(vec(X(s.x), Y(s.y), s.vx * .5, 0, '$v_x$', 'v'), vec(X(s.x), Y(s.y), 0, s.vy * .5, '$v_y$', 'a')); return out; },
      graphs: o.g0 ? null : (s, p) => [{ gx: [0, 6, 1, '$t$ (s)'], gy: [-30, 30, 10, '$v$ (m/s)'], low: 1, h: 170, l: [line(col(s.tr.length > 1 ? s.tr.slice(1) : [[0, p.v * Math.cos(p.th * Math.PI / 180), 0]], 0, 1), 'v', { lab: s.tr.length > 6 ? '$v_x$' : '' }), line(col(s.tr.slice(1), 0, 2), 'a', { lab: s.tr.length > 6 ? '$v_y$' : '', p: 'e' })] }],
      out: s => [['Time', s.t, 's', 2], ['Distance', s.x, 'm', 1], ['Height', s.y, 'm', 1], ['Greatest height', s.top || s.y, 'm', 1]]
    };
  };
})(window.APCSA);
