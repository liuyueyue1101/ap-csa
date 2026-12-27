/* fig.js - physics figures from short lists. Everything becomes an SVG string, so the checks in scripts/ can use it without a browser.
 *
 * Drawing: { w, h, d: [items], alt, u: pixels per unit (4) }        x to the right, y up, origin at the lower left corner
 *   ['ln', x1, y1, x2, y2, o]            line                        o: c color, w width, d dashed
 *   ['ar', x1, y1, x2, y2, label, o]     arrow                       o.at 'm': label in the middle, o.l: label offset [dx, dy] in pixels
 *   ['dim', x1, y1, x2, y2, label, o]    distance with two heads     o.t: with end marks
 *   ['tx', x, y, text, o]                text, o.a: 'm' 's' 'e'      $...$ is math: $F_N$, $\theta$, $v_{0}$
 *   ['bx', x, y, w, h, label, o]         box, lower left corner      o.f fill
 *   ['ci', x, y, r, label, o]            circle
 *   ['dot', x, y, label, o]              point, o.p: compass direction of the label
 *   ['gr', x1, y1, x2, y2]               ground, wall or ceiling: hatched on the right side of the direction 1 -> 2
 *   ['ramp', x, y, length, deg, o]       incline with its angle at (x, y); o.m mirrored, o.lab angle label
 *   ['on', x, y, deg, items, o]          the items in coordinates along the incline (o.m mirrored)
 *   ['pa', [[x, y]...], o]               line through points, o.s smooth, o.z closed, o.f fill
 *   ['an', x, y, r, deg1, deg2, label]   angle
 *   ['sp', x1, y1, x2, y2, o]            spring, o.n coils, o.r radius
 *   ['pu', x, y, r, o]                   pulley, o.to: [x, y] of its support
 *   ['cart', x, y, w, h, label, o]       cart on wheels, x, y = left end on the ground
 *   ['fl', x, y, w, h, o]                fluid with a surface          ['cup', x, y, w, h, level]  open container
 *   ['wheel', x, y, r, o]                wheel with spokes, o.a turned by a degrees
 *   ['man', x, y, h]  ['grid', x, y, w, h, step]  ['lb', x, y, tx, ty, text] label with a thin leader
 * Graph:   { gx: [min, max, step, label], gy: [min, max, step, label], l: [[points or function, o]...], pt: [[x, y, label]], fill: [[from, to, line]], xt, yt: [[value, label]] }
 *          end: 1 puts the names of the axes at their ends, for axes without a scale
 * Forces:  { fbd: [[label, deg, length]...], inc: deg, up, down: lengths to keep free above and below the dot }      Bars: { bars: [[label, value]...], n: rows, neg: rows below zero }
 * Several: { row: [figures], caps: [texts] }
 */
(function (root) {
  'use strict';
  const A = root.APCSA = root.APCSA || {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const C = A.colors = { k: '#10203A', v: '#1F4FD1', a: '#D9540B', x: '#00866F', F: '#B5179E', p: '#6A35C9', s: '#C98A00', h: '#6B7686', o: '#FF7A1A', r: '#C61F35', g: '#1D7F45', l: '#CBD6E8', w: '#FFFFFF', b: '#D6E8F5', q: '#E9EEF6', y: '#FFE7A3', n: 'none', K: '#1F4FD1', U: '#00866F' };
  const col = c => c === undefined ? C.k : C[c] || c, n1 = x => Math.round(x * 100) / 100;
  const SYM = { theta: 'θ', alpha: 'α', beta: 'β', omega: 'ω', tau: 'τ', mu: 'μ', rho: 'ρ', lambda: 'λ', phi: 'φ', pi: 'π', ell: 'ℓ', Delta: 'Δ', Sigma: 'Σ', circ: '°', cdot: '·', times: '×', approx: '≈', le: '≤', ge: '≥', pm: '±', perp: '⊥', parallel: '∥', '%': '%' };

  /* label -> { svg, w, text }. Letters of formulas are italic, digits upright, sub and superscripts smaller */
  const MI = 'font-family="KaTeX_Math, serif" font-style="italic"', MU = 'font-family="KaTeX_Main, serif"';
  const rich = A.rich = (s, size) => {
    let svg = '', w = 0, text = '', shift = 0; const put = (t, at, k, dy) => { if (!t) return; const d = dy - shift; shift = dy; svg += '<tspan ' + at + (k !== 1 ? ' font-size="' + n1(size * k) + '"' : '') + (d ? ' dy="' + n1(d) + '"' : '') + '>' + esc(t) + '</tspan>'; w += [...t].reduce((a, c) => a + (/[ilI.,:;'|! ]/.test(c) ? .28 : /[mwMW%]/.test(c) ? .85 : /[A-Z]/.test(c) ? .66 : .52), 0) * size * k; text += t; };
    const math = (m, k, dy) => { let i = 0, run = '', it = null; const flush = () => { put(run, it ? MI : MU, k, dy); run = ''; }, add = (c, t) => { if (t !== it) { flush(); it = t; } run += c; };
      while (i < m.length) { const c = m[i]; let x;
        if (c === '_' || c === '^') { flush(); let g; if (m[i + 1] === '{') { let d = 1, e = i + 2; while (d && e < m.length) { if (m[e] === '{') d++; if (m[e] === '}') d--; e++; } g = m.slice(i + 2, e - 1); i = e; } else if (m[i + 1] === '\\') { x = /^\\[a-zA-Z]+/.exec(m.slice(i + 1))[0]; g = x; i += 1 + x.length; } else { g = m[i + 1]; i += 2; } if (g === '\\circ') { add('°', false); continue; } if (c === '_') text += /^\w$/.test(g) ? '' : '_'; math(g, k * .72, dy + (c === '_' ? .24 : -.38) * size * k); it = null; continue; }
        if (c === '\\') { if ((x = /^\\(?:text|mathrm)\{([^}]*)\}/.exec(m.slice(i)))) { flush(); it = null; put(x[1], '', k * (k < 1 ? 1 : 1), dy); i += x[0].length; continue; } if ((x = /^\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/.exec(m.slice(i)))) { flush(); it = null; const p = t => t.length > 1 && /[-+]/.test(t) ? '(' + t + ')' : t; math(p(x[1]) + '/' + p(x[2]), k, dy); i += x[0].length; continue; } if ((x = /^\\([a-zA-Z]+)\s?/.exec(m.slice(i)))) { const g = SYM[x[1]]; if (!g && !/^(sin|cos|tan)$/.test(x[1])) throw new Error('label: \\' + x[1]); add(g || x[1] + '\u2009', !!g && !/[ΔΣ°·×≈≤≥±⊥∥%]/.test(g)); i += x[0].length; continue; } add('\u2009', false); i += 2; continue; }
        if (c === '{' || c === '}') { i++; continue; } add(c === '-' ? '−' : c === '*' ? '·' : c, /[a-zA-Z]/.test(c)); i++; }
      flush(); };
    String(s).split(/\$([^$]*)\$/).forEach((p, i) => i % 2 ? math(p, 1, 0) : put(p, '', 1, 0)); if (shift) svg += '<tspan dy="' + n1(-shift) + '">\u200b</tspan>';
    return { svg, w, text };
  };
  let BOX = null;                                      // boxes of all labels while a drawing is made
  /* text at pixel position; a: m s e, halo keeps it readable on lines */
  const T = (x, y, s, o) => { if (s === undefined || s === null || s === '') return ''; o = o || {}; const z = o.s || 16, a = { m: 'middle', s: 'start', e: 'end' }[o.a || 'm'], lines = String(s).split('\n'); if (BOX) lines.forEach((l, i) => { const w = rich(l, z).w + 6, yy = y + (i - (lines.length - 1) / 2) * z * 1.15; BOX.push([a === 's' || a === 'start' ? x - 3 : a === 'end' ? x - w : x - w / 2, yy - z * .62, a === 'start' ? x + w : a === 'end' ? x + 3 : x + w / 2, yy + z * .66]); }); return lines.map((l, i) => '<text x="' + n1(x) + '" y="' + n1(y + z * .34 + (i - (lines.length - 1) / 2) * z * 1.15) + '" font-size="' + z + '" text-anchor="' + a + '" fill="' + col(o.c) + '"' + (o.b ? ' font-weight="700"' : '') + (o.t ? ' font-family="Archivo, sans-serif" font-weight="550"' : '') + (o.halo === 0 ? '' : ' stroke="#fff" stroke-width="' + (o.halo || 4) + '" paint-order="stroke" stroke-linejoin="round"') + '>' + rich(l, z).svg + '</text>').join(''); };
  const L = (x1, y1, x2, y2, o) => '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + col(o.c) + '" stroke-width="' + (o.w || 2) + '"' + (o.d ? ' stroke-dasharray="' + (o.d === 1 ? '6 5' : o.d) + '"' : '') + (o.cap === 0 ? '' : ' stroke-linecap="round"') + '/>';
  const head = (x, y, a, z, c) => { const p = (l, s) => n1(x - l * Math.cos(a) + s * Math.sin(a)) + ',' + n1(y - l * Math.sin(a) - s * Math.cos(a)); return '<polygon points="' + n1(x) + ',' + n1(y) + ' ' + p(z, z * .42) + ' ' + p(z * .78, 0) + ' ' + p(z, -z * .42) + '" fill="' + c + '"/>'; };
  const P = (pts, o) => !pts.length ? '' : '<path d="' + (o.s ? smooth(pts) : 'M' + pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L')) + (o.z ? 'Z' : '') + '" fill="' + (o.f ? col(o.f) : 'none') + '" stroke="' + (o.c === 'n' ? 'none' : col(o.c)) + '" stroke-width="' + (o.w || 2) + '"' + (o.d ? ' stroke-dasharray="' + (o.d === 1 ? '6 5' : o.d) + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"' + (o.op ? ' fill-opacity="' + o.op + '"' : '') + '/>';
  const smooth = p => { let s = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]); for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; s += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map(n1).join(' '); } return s; };
  const DIR = { n: [0, -1, 'm'], s: [0, 1, 'm'], e: [1, 0, 's'], w: [-1, 0, 'e'], ne: [.75, -.75, 's'], nw: [-.75, -.75, 'e'], se: [.75, .8, 's'], sw: [-.75, .8, 'e'] };

  /* arrow in pixels with its label */
  const arrow = (x1, y1, x2, y2, lab, o) => {
    o = o || {}; const len = Math.hypot(x2 - x1, y2 - y1); if (len < 1) return ''; const a = Math.atan2(y2 - y1, x2 - x1), w = o.w || 2.6, z = Math.min(len * .8, 5 + w * 2.8), c = col(o.c), ux = Math.cos(a), uy = Math.sin(a);
    let s = L(x1, y1, x2 - ux * z * .7, y2 - uy * z * .7, { c: o.c, w, d: o.d, cap: 0 }) + head(x2, y2, a, z, c); if (!lab) return s;
    const q = rich(lab, o.s || 16).w / 2; let x, y; if (o.at === 'm') { const nx = -uy, ny = ux, up = o.side === -1 ? 1 : -1; let k = up; if (Math.abs(nx) < .3 && ny * k > 0) k = -k; if (o.side) k = o.side; const g = 11 + Math.abs(nx) * q; x = (x1 + x2) / 2 + nx * k * g; y = (y1 + y2) / 2 + ny * k * g; } else { const g = 11 + Math.abs(ux) * q; x = x2 + ux * g; y = y2 + uy * (g - Math.abs(ux) * q + 2); }
    if (o.l) { x += o.l[0]; y += o.l[1]; } return s + T(x, y, lab, { c: o.lc || (o.c && o.c !== 'k' ? o.c : 'k'), s: o.s });
  };
  A.figParts = { T, L, P, arrow, head, col, n1 };

  /* items of a drawing -> svg string. H = height in units, u = pixels per unit */
  const draw = A.figItems = (items, H, u) => {
    let M = (x, y) => [x * u, (H - y) * u], D = 0, F = 1; const out = [];                    // M: units -> pixels, D: turn of the frame, F: -1 when mirrored
    const poly = (p, o) => P(p.map(q => M(...q)), Object.assign({ z: 1 }, o));
    const one = it => {
      const k = it[0], a = it.slice(1), last = a[a.length - 1], o = last && typeof last === 'object' && !Array.isArray(last) ? last : {}; let p, q;
      if (k === 'ln') { p = M(a[0], a[1]); q = M(a[2], a[3]); return L(...p, ...q, o); }
      if (k === 'ar') { p = M(a[0], a[1]); q = M(a[2], a[3]); return arrow(...p, ...q, typeof a[4] === 'string' ? a[4] : '', o); }
      if (k === 'dim') { p = M(a[0], a[1]); q = M(a[2], a[3]); const g = Math.atan2(q[1] - p[1], q[0] - p[0]), c = col(o.c || 'h'), e = 7, nx = Math.sin(g), ny = -Math.cos(g), t = o.t ? [p, q].map(z => L(z[0] - nx * e, z[1] - ny * e, z[0] + nx * e, z[1] + ny * e, { c: o.c || 'h', w: 1.4 })).join('') : ''; const lab = typeof a[4] === 'string' ? a[4] : '', wide = Math.abs(ny) > .7, lw = rich(lab, 16).w; return L(...p, ...q, { c: o.c || 'h', w: 1.4, cap: 0 }) + head(...p, g + Math.PI, 8, c) + head(...q, g, 8, c) + t + T((p[0] + q[0]) / 2 + (wide ? 0 : (o.side || 1) * (8 + lw / 2)) + (o.l ? o.l[0] : 0), (p[1] + q[1]) / 2 + (wide ? (Math.hypot(q[0] - p[0], q[1] - p[1]) > lw + 40 && !o.up ? 0 : o.up === -1 ? 13 : -12) : 0) + (o.l ? o.l[1] : 0), lab, { halo: 7 }); }
      if (k === 'tx') { p = M(a[0], a[1]); return T(p[0], p[1], a[2], o); }
      if (k === 'bx') { const [x, y, w, h] = a; p = M(x + w / 2, y + h / 2); return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { f: o.f || 'q', c: o.c, w: o.w, d: o.d, op: o.op }) + (typeof a[4] === 'string' ? T(p[0], p[1], a[4], { halo: 0, s: o.s, c: o.lc }) : ''); }
      if (k === 'ci') { p = M(a[0], a[1]); return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(a[2] * u) + '" fill="' + col(o.f || 'q') + '" stroke="' + col(o.c) + '" stroke-width="' + (o.w || 2) + '"' + (o.d ? ' stroke-dasharray="6 5"' : '') + '/>' + (typeof a[3] === 'string' ? T(p[0], p[1], a[3], { halo: 0, s: o.s, c: o.lc }) : ''); }
      if (k === 'dot') { p = M(a[0], a[1]); const r = o.r || 4, d = DIR[o.p || 'n']; return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + r + '" fill="' + col(o.c) + '"' + (o.hollow ? ' style="fill:#fff;stroke:' + col(o.c) + ';stroke-width:2"' : '') + '/>' + (typeof a[2] === 'string' ? T(p[0] + d[0] * (r + 7), p[1] + d[1] * (r + 10), a[2], { a: d[2], c: o.lc }) : ''); }
      if (k === 'gr') { p = M(a[0], a[1]); q = M(a[2], a[3]); const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len; let s = ''; for (let z = 5; z < len - 1; z += 10) s += 'M' + n1(p[0] + ux * z) + ' ' + n1(p[1] + uy * z) + 'l' + n1(-uy * 7 * F - ux * 6) + ' ' + n1(ux * 7 * F - uy * 6); return '<path d="' + s + '" stroke="' + C.h + '" stroke-width="1.3" fill="none"/>' + L(...p, ...q, { c: o.c, w: 2.2 }); }
      if (k === 'ramp') { const [x, y, len, deg] = a, m = o.m ? -1 : 1, t = deg * Math.PI / 180, B = len * Math.cos(t), h = len * Math.sin(t), r = o.r || Math.min(len * .3, 14); return poly([[x, y], [x + m * B, y], [x + m * B, y + h]], { f: o.f || 'q', c: o.c }) + (o.lab ? one(['an', x, y, r, o.m ? 180 - deg : 0, o.m ? 180 : deg, o.lab]) : ''); }
      if (k === 'on') { const M0 = M, D0 = D, F0 = F, t = a[2] * Math.PI / 180, m = o.m ? -1 : 1, [x0, y0] = a; M = (x, y) => M0(x0 + m * (x * Math.cos(t) - y * Math.sin(t)), y0 + x * Math.sin(t) + y * Math.cos(t)); D += a[2]; F *= m; const s = a[3].filter(Boolean).map(one).join(''); M = M0; D = D0; F = F0; return s; }
      if (k === 'pa') return P(a[0].map(z => M(...z)), Object.assign({}, o));
      if (k === 'an') { const [x, y, r, d1, d2] = a, N = 24, pts = Array.from({ length: N + 1 }, (_, i) => { const t = (d1 + (d2 - d1) * i / N) * Math.PI / 180; return M(x + r * Math.cos(t), y + r * Math.sin(t)); }), mid = (d1 + d2) / 2 * Math.PI / 180, lw = typeof a[5] === 'string' ? rich(a[5], 16).w : 0; q = M(x + r * Math.cos(mid), y + r * Math.sin(mid)); let s = P(pts, { c: o.c || 'k', w: o.w || 1.6 }); if (o.ar) { const e = pts[N], f = pts[N - 2]; s += head(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), 10, col(o.c)); } return s + (lw ? T(q[0] + Math.cos(mid) * (9 + lw / 2) + (o.l ? o.l[0] : 0), q[1] - Math.sin(mid) * 13 + (o.l ? o.l[1] : 0), a[5], { c: o.c }) : ''); }
      if (k === 'sp') { p = M(a[0], a[1]); q = M(a[2], a[3]); const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len, r = (o.r || 2) * u, N = o.n || 8, e = Math.min(8, len * .08), c = r * .55, z = len - 2 * e - 2 * c, pts = [p, [p[0] + ux * e, p[1] + uy * e]]; for (let i = 0; i <= N * 20; i++) { const f = i / (N * 20), g = f * N * 2 * Math.PI, along = e + z * f + c - c * Math.cos(g), per = r * Math.sin(g); pts.push([p[0] + ux * along - uy * per, p[1] + uy * along + ux * per]); } pts.push([q[0] - ux * e, q[1] - uy * e], q); return P(pts, { c: o.c || 'k', w: o.w || 1.7 }); }
      if (k === 'pu') { p = M(a[0], a[1]); let s = ''; if (o.to) { q = M(...o.to); s = L(...p, ...q, { w: 3 }); } return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(a[2] * u) + '" fill="#fff" stroke="' + C.k + '" stroke-width="2.4"/>' + s + '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="3.4" fill="' + C.k + '"/>'; }
      if (k === 'cart') { const [x, y, w, h] = a, r = o.r || Math.min(h * .22, 1.6), wh = z => { const c = M(x + z, y + r); return '<circle cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(r * u) + '" fill="#fff" stroke="' + C.k + '" stroke-width="2.2"/><circle cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="1.8" fill="' + C.k + '"/>'; }; return one(['bx', x, y + r * 1.25, w, h - r * 1.25, typeof a[4] === 'string' ? a[4] : '', { f: o.f || 'b', c: o.c, s: o.s }]) + wh(w * .2) + wh(w * .8); }
      if (k === 'fl') { const [x, y, w, h] = a; return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { f: o.f || 'b', c: 'n', op: o.op }) + (o.top === 0 ? '' : one(['ln', x, y + h, x + w, y + h, { c: '#4C8FBF', w: 2 }])); }
      if (k === 'cup') { const [x, y, w, h, lev] = a; return (lev ? one(['fl', x, y, w, lev, o]) : '') + P([[x, y + h], [x, y], [x + w, y], [x + w, y + h]].map(z => M(...z)), { w: 2.6, c: o.c }); }
      if (k === 'wheel') { p = M(a[0], a[1]); const r = a[2] * u, N = o.n || 6; let s = '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(r) + '" fill="' + col(o.f || 'q') + '" stroke="' + col(o.c) + '" stroke-width="' + (o.w || 3) + '"/>'; for (let i = 0; i < N; i++) { const t = ((o.a || 0) + 360 * i / N) * Math.PI / 180; s += L(p[0], p[1], p[0] + r * Math.cos(t), p[1] - r * Math.sin(t), { c: i || !o.mark ? 'h' : 'o', w: i || !o.mark ? 1.5 : 3.5 }); } return s + '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="4" fill="' + col(o.c) + '"/>' + (typeof a[3] === 'string' ? T(p[0], p[1] - r - 12, a[3]) : ''); }
      if (k === 'man') { const [x, y, h] = a, m = o.m ? -1 : 1, z = f => h * f, q1 = M(x, y + z(.88)); return '<circle cx="' + n1(q1[0]) + '" cy="' + n1(q1[1]) + '" r="' + n1(h * .11 * u) + '" fill="' + col(o.c) + '"/>' + P([[x, y + z(.77)], [x, y + z(.4)]].map(g => M(...g)), { w: 3.4, c: o.c }) + P([[x - z(.14), y], [x, y + z(.4)], [x + z(.14), y]].map(g => M(...g)), { w: 3.4, c: o.c }) + P((o.push ? [[x, y + z(.68)], [x + m * z(.36), y + z(.62)]] : [[x - z(.16), y + z(.42)], [x, y + z(.7)], [x + z(.16), y + z(.42)]]).map(g => M(...g)), { w: 3.4, c: o.c }); }
      if (k === 'grid') { const [x, y, w, h, st] = a; let s = ''; for (let z = x; z <= x + w + 1e-6; z += st) s += one(['ln', z, y, z, y + h, { c: 'l', w: 1.1 }]); for (let z = y; z <= y + h + 1e-6; z += st) s += one(['ln', x, z, x + w, z, { c: 'l', w: 1.1 }]); return s; }
      if (k === 'lb') { p = M(a[0], a[1]); q = M(a[2], a[3]); const t = q[0] - p[0], an = Math.abs(t) < 14 ? 'm' : t > 0 ? 's' : 'e'; return L(...p, ...q, { c: 'h', w: 1.2 }) + T(q[0] + (an === 's' ? 4 : an === 'e' ? -4 : 0), q[1] + (an === 'm' ? (q[1] > p[1] ? 11 : -11) : 0), a[4], { a: an, s: o.s }); }
      if (k === 'han') { p = M(a[0], a[1]); return '<g class="han" data-h="' + a[2] + '" tabindex="0" role="slider" aria-label="' + esc(o.t || a[2]) + '" aria-valuenow="' + n1(o.v === undefined ? 0 : o.v) + '"><circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="16" fill="transparent"/><circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + (o.r || 8) + '" fill="' + C.o + '" stroke="#fff" stroke-width="2.4"/></g>'; }
      if (k === 'svg') return a[0];
      throw new Error('figure: unknown item ' + k);
    };
    for (const it of items) if (it) out.push(one(it)); return out.join('');
  };

  /* graph -> [svg, width, height] in pixels; g.map(x, y) gives pixel positions */
  const graph = A.figGraph = g => {
    const [x0, x1, sx, lx] = g.gx, [y0, y1, sy, ly] = g.gy, W = g.w || 330, H = g.h || 230, tick = (v, s) => { const d = Math.max(0, -Math.floor(Math.log10(Math.abs(s)) + 1e-9)), t = (+v.toFixed(6)).toFixed(Math.min(3, String(+s.toFixed(4)).split('.')[1] ? String(+s.toFixed(4)).split('.')[1].length : 0)); return t.replace('-', '−'); };
    const ytick = []; if (g.yt) g.yt.forEach(t => ytick.push(t)); else if (sy) for (let v = Math.ceil(y0 / sy - 1e-9) * sy; v <= y1 + 1e-9; v += sy) ytick.push([v, tick(v, sy)]);
    const xtick = []; if (g.xt) g.xt.forEach(t => xtick.push(t)); else if (sx) for (let v = Math.ceil(x0 / sx - 1e-9) * sx; v <= x1 + 1e-9; v += sx) xtick.push([v, tick(v, sx)]);
    const yw = Math.max(0, ...ytick.map(t => rich(t[1], 14).w)), left = (ly && !g.end ? 24 : 6) + (yw ? yw + 10 : g.end ? 14 : 8), low = g.low === undefined ? y0 < 0 : g.low, far = g.mid ? 0 : x0 < 0, E = g.end ? 1 : 0, atEnd = (!xtick.length && y0 < 0 || E) && lx, bottom = (xtick.length ? 22 : 8) + (lx && !atEnd ? 24 : 6), top = E ? 34 : 12, right = E ? 26 : Math.max(16, atEnd ? rich(lx, 15).w / 2 + 8 : 0), X = x => left + (x - x0) / (x1 - x0) * W, Y = y => top + (y1 - y) / (y1 - y0) * H, ax = y0 <= 0 && y1 >= 0 ? 0 : y0, ay = x0 <= 0 && x1 >= 0 ? 0 : x0; let s = '';
    const gxs = g.grid === 0 ? 0 : g.sub ? sx / g.sub : sx, gys = g.grid === 0 ? 0 : g.sub ? sy / g.sub : sy;
    if (gxs) for (let v = Math.ceil(x0 / gxs - 1e-9) * gxs; v <= x1 + 1e-9; v += gxs) s += L(X(v), Y(y0), X(v), Y(y1), { c: 'l', w: 1.1, cap: 0 }); if (gys) for (let v = Math.ceil(y0 / gys - 1e-9) * gys; v <= y1 + 1e-9; v += gys) s += L(X(x0), Y(v), X(x1), Y(v), { c: 'l', w: 1.1, cap: 0 });
    if (g.xt && g.grid !== 0) xtick.forEach(t => { s += L(X(t[0]), Y(y0), X(t[0]), Y(y1), { c: 'l', w: 1.2, d: '3 4' }); }); if (g.yt && g.grid !== 0) ytick.forEach(t => { s += L(X(x0), Y(t[0]), X(x1), Y(t[0]), { c: 'l', w: 1.2, d: '3 4' }); });
    const lines = (g.l || []).map(([d, o]) => { o = o || {}; const pts = typeof d === 'function' ? Array.from({ length: 81 }, (_, i) => { const a = o.a === undefined ? x0 : o.a, b = o.b === undefined ? x1 : o.b, x = a + (b - a) * i / 80; return [x, d(x)]; }) : d; return { pts, o }; });
    (g.fill || []).forEach(([a, b, li, c]) => { const at = A.figAt(lines[li || 0].pts), N = 60, p = [[a, ax]]; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; p.push([x, at(x)]); } p.push([b, ax]); s += P(p.map(q => [X(q[0]), Y(q[1])]), { z: 1, f: c || 'v', c: 'n', op: .18 }); });
    s += L(X(ay), Y(y0), X(ay), Y(y1), { w: 2, cap: 0 }) + L(X(x0), Y(ax), X(x1), Y(ax), { w: 2, cap: 0 }); if (!sx && (!g.xt || E)) s += head(X(x1) + 8, Y(ax), 0, 11, C.k); if (!sy && (!g.yt || E)) s += head(X(ay), Y(y1) - 8, -Math.PI / 2, 11, C.k);
    xtick.forEach(t => { if (Math.abs(t[0] - ay) < 1e-9 && ax !== y0 && y0 < 0 && !low) return; s += T(X(t[0]), Y(low ? y0 : ax) + 14, t[1], { s: 14, t: !g.xt }); }); ytick.forEach(t => { s += T(X(far ? x0 : ay) - 8, Y(t[0]), t[1], { s: 14, a: 'e', t: !g.yt }); });
    if (E) { if (lx) s += T(X(x1) + 18, Y(ax), lx, { s: 17 }); if (ly) s += T(X(ay), Y(y1) - 21, ly, { s: 17 }); } else if (atEnd) s += T(X(x1) + 6, Y(ax) + 17, lx, { s: 15 }); else if (lx) s += T(X(x0) + W / 2, Y(y0) + (xtick.length ? 34 : 18), lx, { s: 15 }); if (ly && !E) s += rich(ly, 17).w <= 25 ? T(left - yw - (yw ? 18 : 10) - 4, top + H / 2, ly, { s: 17 }) : '<g transform="translate(' + n1(left - yw - (yw ? 18 : 10) - 4) + ' ' + n1(top + H / 2) + ') rotate(-90)">' + T(0, 0, ly, { s: 15 }) + '</g>';
    lines.forEach(({ pts, o }) => { const p = pts.map(q => [X(q[0]), Y(q[1])]); s += P(p, { c: o.c || 'k', w: o.w || 2.8, d: o.d, s: o.s }); if (o.ends) [p[0], p[p.length - 1]].forEach(q => { s += '<circle cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" r="4" fill="' + col(o.c) + '"/>'; }); if (o.lab) { const i = o.i === undefined ? p.length - 1 : o.i, d = DIR[o.p || 'n']; s += T(p[i][0] + d[0] * 10, p[i][1] + d[1] * 13, o.lab, { a: d[2], c: o.c && o.c !== 'k' ? o.c : 'k' }); } });
    (g.pt || []).forEach(q => { const o = q[3] || {}, d = DIR[o.p || 'ne'], x = X(q[0]), y = Y(q[1]); s += o.x ? P([[x - 5, y - 5], [x + 5, y + 5]], { c: o.c, w: 2.4 }) + P([[x - 5, y + 5], [x + 5, y - 5]], { c: o.c, w: 2.4 }) : '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + (o.r || 4.6) + '" fill="' + col(o.c) + '"/>'; if (q[2]) s += T(x + d[0] * 11, y + d[1] * 13, q[2], { a: d[2] }); });
    (g.tx || []).forEach(q => { s += T(X(q[0]), Y(q[1]), q[2], q[3]); });
    return [s, left + W + right, top + H + bottom, X, Y];
  };
  /* value of a line at x, from its points */
  A.figAt = d => typeof d === 'function' ? d : x => { for (let i = 1; i < d.length; i++) if (x <= d[i][0] + 1e-9 && x >= d[i - 1][0] - 1e-9) { const [a, b] = [d[i - 1], d[i]]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return NaN; };
  A.figLine = (g, i) => A.figAt(g.l[i || 0][0]);

  /* forces on one object: arrows start on the dot, equal directions lie side by side */
  const fbd = g => {
    const U = g.u || 24, by = {}, list = g.fbd.map(f => ({ lab: f[0], a: f[1], n: f[2] || 2, o: f[3] || {} })); list.forEach(f => { const k = Math.round(((f.a % 360) + 360) % 360); (by[k] = by[k] || []).push(f); });
    const bare = !g.fbd.length; let x0 = bare ? -74 : -30, x1 = -x0, y0 = g.up ? -g.up * U - 26 : bare ? -84 : -30, y1 = g.down ? g.down * U + 26 : bare ? 84 : 30, s = ''; const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    if (g.inc !== undefined) { const t = g.inc * Math.PI / 180, R = 92; s += L(-R * Math.cos(t), R * Math.sin(t), R * Math.cos(t), -R * Math.sin(t), { c: 'h', w: 1.4, d: 1 }); add(-R * Math.cos(t), Math.abs(R * Math.sin(t))); add(R * Math.cos(t), -Math.abs(R * Math.sin(t))); }
    Object.values(by).forEach(fs => fs.forEach((f, i) => { const t = f.a * Math.PI / 180, off = (i - (fs.length - 1) / 2) * 13, ox = -Math.sin(t) * off, oy = -Math.cos(t) * off, X = ox + Math.cos(t) * f.n * U, Y = oy - Math.sin(t) * f.n * U, w = rich(f.lab, 17).w, side = fs.length > 1 && i ? 1 : 0; s += arrow(ox, oy, X, Y, f.lab, Object.assign({ w: 2.8, s: 17, l: fs.length > 1 ? [-Math.sin(t) * (i ? 1 : -1) * (w / 2 + 3), -Math.cos(t) * (i ? 1 : -1) * 10] : null }, f.o)); add(X + Math.cos(t) * (w + 14) + (fs.length > 1 ? -Math.sin(t) * (i ? 1 : -1) * w : 0), Y - Math.sin(t) * 24); add(X - w / 2, Y); add(X + w / 2, Y); }));
    s += '<circle cx="0" cy="0" r="7" fill="' + C.k + '"/>'; if (g.lab) s += T(10, 16, g.lab, { a: 's' }); const m = 10; return ['<g transform="translate(' + n1(m - x0) + ' ' + n1(m - y0) + ')">' + s + '</g>', x1 - x0 + 2 * m, y1 - y0 + 2 * m];
  };
  /* bar chart with rows to count */
  const bars = g => {
    const U = 24, W = 50, n = g.n || Math.max(4, ...g.bars.map(b => b[1])), neg = g.neg || Math.max(0, ...g.bars.map(b => -b[1])), H = (n + neg) * U, w = g.bars.length * W + 20, top = 10, z = top + n * U; let s = '<rect x="1" y="' + top + '" width="' + w + '" height="' + H + '" fill="#fff" stroke="' + C.l + '"/>';
    for (let i = 0; i <= n + neg; i++) s += L(1, top + i * U, w + 1, top + i * U, { c: 'l', w: 1.1 }); g.bars.forEach(([lab, v, c], i) => { const x = 10 + i * W + 8; if (v) s += '<rect x="' + (x + 1) + '" y="' + n1(z - Math.max(v, 0) * U) + '" width="' + (W - 16) + '" height="' + n1(Math.abs(v) * U) + '" fill="' + col(c || 'h') + '" stroke="' + C.k + '" stroke-width="1.6"/>'; else if (v === 0) s += T(x + (W - 14) / 2, z - 11, '0', { s: 14, t: 1 }); s += T(x + (W - 14) / 2, top + H + 15, lab, { s: 16 }); }); s += L(1, z, w + 1, z, { w: 2.4 });
    return [s, w + 2, top + H + 30];
  };

  /* whole figure -> svg string */
  const wrap = (body, w, h, alt, cls, x, y) => '<svg class="fig' + (cls ? ' ' + cls : '') + '" viewBox="' + n1(x || 0) + ' ' + n1(y || 0) + ' ' + n1(w) + ' ' + n1(h) + '" style="width:' + n1(w / 17) + 'em" role="img" aria-label="' + esc(alt).replace(/"/g, '&quot;') + '">' + body + '</svg>';
  A.figSvg = g => { if (g.d) { const u = g.u || 4; BOX = []; const s = draw(g.d, g.h, u), x0 = Math.min(0, ...BOX.map(b => b[0])), y0 = Math.min(0, ...BOX.map(b => b[1])), x1 = Math.max(g.w * u, ...BOX.map(b => b[2])), y1 = Math.max(g.h * u, ...BOX.map(b => b[3])); BOX = null; return wrap(s, x1 - x0, y1 - y0, A.figText(g), '', x0, y0); } const r = g.gx ? graph(g) : g.fbd ? fbd(g) : g.bars ? bars(g) : null; if (!r) throw new Error('unknown figure'); return wrap(r[0], r[1], r[2], A.figText(g), g.bars ? 'fbars' : ''); };
  /* the figure in words, for screen readers and reviewers */
  const plain = s => String(s).split(/\$([^$]*)\$/).map((p, i) => i % 2 ? rich('$' + p + '$', 16).text : p).join(''), num = v => String(+(+v).toFixed(3)).replace('-', '−');
  A.figText = g => {
    if (g.row) return g.row.map((f, i) => (g.caps && g.caps[i] ? plain(g.caps[i]) + ': ' : '') + A.figText(f)).join(' | ');
    if (g.gx) return (g.alt ? g.alt + ' ' : '') + 'Graph of ' + plain(g.gy[3] || 'y') + ' versus ' + plain(g.gx[3] || 'x') + '. ' + (g.l || []).map(([d, o], i) => { o = o || {}; const name = o.lab ? 'Line ' + plain(o.lab) : (g.l.length > 1 ? 'Line ' + (i + 1) : 'The line'); if (typeof d !== 'function') return name + (o.s ? ' curves smoothly through ' : ' goes straight from point to point: ') + d.map(p => '(' + num(p[0]) + ', ' + num(p[1]) + ')').join(' ') + '.'; const a = o.a === undefined ? g.gx[0] : o.a, b = o.b === undefined ? g.gx[1] : o.b; return name + ' is a curve through ' + [0, 1, 2, 3, 4].map(k => { const x = a + (b - a) * k / 4; return '(' + num(x) + ', ' + num(d(x)) + ')'; }).join(' ') + '.'; }).join(' ') + (g.pt ? ' Points: ' + g.pt.map(p => (p[2] ? plain(p[2]) + ' ' : '') + '(' + num(p[0]) + ', ' + num(p[1]) + ')').join(' ') + '.' : '') + (g.xt ? ' Marks on the horizontal axis: ' + g.xt.map(t => plain(t[1]) + ' at ' + num(t[0])).join(', ') + '.' : '') + (g.yt ? ' Marks on the vertical axis: ' + g.yt.map(t => plain(t[1]) + ' at ' + num(t[0])).join(', ') + '.' : '');
    if (g.fbd) return (g.alt ? g.alt + ' ' : 'Free-body diagram. ') + g.fbd.map(f => plain(f[0]) + ' ' + ({ 0: 'to the right', 90: 'up', 180: 'to the left', 270: 'down' }[((f[1] % 360) + 360) % 360] || 'at ' + ((f[1] % 360) + 360) % 360 + '° counterclockwise from the right') + ', length ' + (f[2] || 2)).join('; ') + (g.inc !== undefined ? '; a dashed line shows the incline at ' + g.inc + '°' : '') + '.';
    if (g.bars) return (g.alt ? g.alt + ' ' : 'Bar chart. ') + g.bars.map(b => plain(b[0]) + ' ' + (b[1] === null ? 'left open' : b[1])).join(', ') + '.';
    return g.alt || 'Figure';
  };
  /* figure -> element */
  A.fig = g => { const el = document.createElement('div'); if (g.row) { el.className = 'figrow' + (g.row.length > 2 ? ' r3' : ''); g.row.forEach((f, i) => { const c = document.createElement('figure'); c.append(A.fig(f)); if (g.caps && g.caps[i]) { const t = document.createElement('figcaption'); t.innerHTML = A.inline(g.caps[i]); c.append(t); } el.append(c); }); return el; } el.className = 'figw'; el.innerHTML = A.figSvg(g); return el; };
  if (typeof module === 'object' && module.exports) module.exports = A;
})(typeof globalThis !== 'undefined' ? globalThis : this);
