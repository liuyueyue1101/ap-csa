/* mathx.js - numbers and formulas as text: read them (typed or TeX), work out their value, write them as TeX.
 * No page code here, the checks in scripts/ use it too.
 * Names: v_0 -> v0, m_{1} -> m1, \theta -> theta, \mu_k -> muk, \Delta t -> Dt
 */
(function (root) {
  'use strict';
  const A = root.APCSA = root.APCSA || {};
  const GREEK = { alpha: 'α', beta: 'β', theta: 'θ', omega: 'ω', rho: 'ρ', mu: 'μ', tau: 'τ', lambda: 'λ', phi: 'φ', ell: 'ℓ', Omega: 'Ω' }, GR = Object.fromEntries(Object.entries(GREEK).map(([k, v]) => [v, k]));
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs };

  /* text -> tokens [kind, value]: n number, v name, f function, op */
  function lex(s, names) {
    const out = [], tex = /[\\{}]/.test(s); let i = 0; s = s.replace(/[−–]/g, '-').replace(/µ/g, 'μ').replace(/[·×⋅]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, tex ? '\\sqrt' : 'sqrt').replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/°/g, tex ? '^\\circ' : 'deg');
    const known = (names || []).slice().sort((a, b) => b.length - a.length), sub = () => { let t = ''; if (s[i] === '_') { i++; if (s[i] === '{') { const e = s.indexOf('}', i); t = s.slice(i + 1, e).replace(/\\(text|mathrm|rm)\{?/g, '').replace(/[^\w]/g, ''); i = e + 1; if (s[i] === '}') i++; } else t = s[i] === '\\' ? '' : s[i++]; } while (s[i] === "'") { t += 'p'; i++; } return t; };
    while (i < s.length) {
      const c = s[i], r = s.slice(i); let m;
      if (/\s/.test(c)) { i++; continue; }
      if ((m = /^\d+(\.\d+)?|^\.\d+/.exec(r))) { out.push(['n', parseFloat(m[0])]); i += m[0].length; continue; }
      if (c === '\\') {
        if ((m = /^\\([a-zA-Z]+)/.exec(r))) {
          const w = m[1]; i += m[0].length;
          if (/^(left|right|displaystyle|quad|qquad|big|Big)$/.test(w)) continue;
          if (/^[dt]?frac$/.test(w)) { out.push(['frac']); continue; }
          if (w === 'cdot' || w === 'times') { out.push(['op', '*']); continue; }
          if (w === 'pi') { out.push(['n', Math.PI, 'π']); continue; }
          if (w === 'circ') { out.push(['deg']); continue; }
          if (w === 'Delta') { while (/\s/.test(s[i])) i++; const v = s[i] === '\\' ? /^\\([a-zA-Z]+)/.exec(s.slice(i))[1] : s[i]; i += s[i] === '\\' ? v.length + 1 : 1; out.push(['v', 'D' + v + sub()]); continue; }
          if (FN[w]) { out.push(['f', w]); continue; }
          if (GREEK[w]) { out.push(['v', w + sub()]); continue; }
          if (w === 'text' || w === 'mathrm') { const e = s.indexOf('}', i); const t = s.slice(i + 1, e).trim(); i = e + 1; if (t) out.push(['v', t.replace(/\W/g, '')]); continue; }
          throw new Error('unknown \\' + w);
        }
        i += 2; continue;                                              // \, \; \! and an escaped space
      }
      if (GR[c]) { const g = GR[c], k = !tex && names && known.find(n => n.startsWith(g) && (g + s.slice(i + 1).replace(/_/g, '')).startsWith(n)); i++; if (k) for (let n = g.length; n < k.length; i++) if (s[i] !== '_') n++; out.push(['v', k || (tex || !names ? g + sub() : g)]); continue; }
      if (c === 'π') { i++; out.push(['n', Math.PI, 'π']); continue; }
      if ('+-*/^(){}[]'.includes(c)) { i++; out.push(['op', c]); continue; }
      if (/[a-zA-Z]/.test(c)) {
        if (tex) { i++; out.push(['v', c + sub()]); continue; }
        if ((m = /^(sqrt|sin|cos|tan|abs)/.exec(r))) { i += m[0].length; out.push(['f', m[0]]); continue; }
        if ((m = /^pi(?![a-z])/.exec(r))) { i += 2; out.push(['n', Math.PI, 'π']); continue; }
        if ((m = /^deg(?![a-z])/.exec(r))) { i += 3; out.push(['deg']); continue; }
        if (names) { const flat = r.replace(/_/g, ''), k = known.find(n => flat.startsWith(n)); if (!k) throw new Error('“' + /^[a-zA-Z_0-9]+/.exec(r)[0] + '” is not one of the given letters'); let n = 0; while (n < k.length) { if (s[i] !== '_') n++; i++; } out.push(['v', k]); continue; }
        m = /^[a-zA-Z]\w*/.exec(r); i += m[0].length; out.push(['v', m[0].replace(/_/g, '')]); continue;
      }
      throw new Error('“' + c + '” cannot be read');
    }
    return out;
  }
  /* tokens -> tree. A product without a sign has the same rank as * and /, so 1/2 m v^2 is (1/2) m v^2 */
  function parse(s, names) {
    const t = lex(String(s), names); let i = 0; const is = (k, v) => t[i] && t[i][0] === k && (v === undefined || t[i][1] === v), need = v => { if (!is('op', v)) throw new Error('“' + v + '” is missing'); i++; };
    const group = () => { if (is('op', '{')) { i++; const e = expr(); need('}'); return e; } if (is('n') && String(t[i][1]).length > 1 && !t[i][2]) { const d = String(t[i][1]); t.splice(i, 1, ['n', +d[0]], ['n', +d.slice(1)]); } return atom(); };
    const atom = () => {
      const k = t[i]; if (!k) throw new Error('something is missing at the end'); i++;
      if (k[0] === 'n') return ['n', k[1], k[2]]; if (k[0] === 'v') return ['v', k[1]];
      if (k[0] === 'frac') { const a = group(), b = group(); return ['/', a, b]; }
      if (k[0] === 'f') { let p = null; if (is('op', '^')) { i++; p = group(); } if (k[1] === 'sqrt' && is('op', '[')) { i++; const n = expr(); need(']'); return ['^', group(), ['/', ['n', 1], n]]; } let a = is('op', '{') ? group() : atom(); if (is('deg') || is('op', '^') && t[i + 1] && t[i + 1][0] === 'deg') { i += is('deg') ? 1 : 2; a = ['*', a, ['n', Math.PI / 180, '°']]; } const f = [k[1] === 'sqrt' ? 'sqrt' : 'f', a, k[1]]; return p ? ['^', f, p] : f; }
      if (k[0] === 'op' && (k[1] === '(' || k[1] === '{' || k[1] === '[')) { const e = expr(); need({ '(': ')', '{': '}', '[': ']' }[k[1]]); return e; }
      throw new Error(k[0] === 'op' ? '“' + k[1] + '” is in the wrong place' : 'cannot be read');
    };
    const power = () => { let a = atom(); while (is('op', '^') || is('deg')) { if (is('deg')) { i++; a = ['*', a, ['n', Math.PI / 180, '°']]; continue; } i++; if (is('deg')) { i++; a = ['*', a, ['n', Math.PI / 180, '°']]; continue; } let e; if (is('op', '{')) e = group(); else if (is('op', '-')) { i++; e = ['neg', atom()]; } else e = atom(); a = ['^', a, e]; } return a; };
    const unary = () => { if (is('op', '-')) { i++; return ['neg', unary()]; } if (is('op', '+')) { i++; return unary(); } return power(); };
    const term = () => { let a = unary(); for (;;) { if (is('op', '*')) { i++; a = ['*', a, unary()]; } else if (is('op', '/')) { i++; a = ['/', a, unary()]; } else if (t[i] && (t[i][0] !== 'op' || '({['.includes(t[i][1]))) a = ['*', a, power()]; else return a; } };
    const expr = () => { let a = term(); while (is('op', '+') || is('op', '-')) { const o = t[i++][1]; a = [o, a, term()]; } return a; };
    const e = expr(); if (i < t.length) throw new Error('“' + (t[i][1] || '') + '” is in the wrong place'); return e;
  }
  const run = (e, x) => { switch (e[0]) { case 'n': return e[1]; case 'v': if (!(e[1] in x)) throw new Error('no value for ' + e[1]); return x[e[1]]; case '+': return run(e[1], x) + run(e[2], x); case '-': return run(e[1], x) - run(e[2], x); case '*': return run(e[1], x) * run(e[2], x); case '/': return run(e[1], x) / run(e[2], x); case '^': return Math.pow(run(e[1], x), run(e[2], x)); case 'neg': return -run(e[1], x); case 'sqrt': return Math.sqrt(run(e[1], x)); case 'f': return FN[e[2]](run(e[1], x)); } };
  const vars = (e, s) => { s = s || new Set(); if (e[0] === 'v') s.add(e[1]); else e.slice(1).forEach(k => Array.isArray(k) && vars(k, s)); return s; };

  /* tree -> TeX */
  const nameTex = n => { const d = /^D([a-zA-Z].*)$/.exec(n); if (d && n !== 'D') return '\\Delta ' + nameTex(d[1]); const g = Object.keys(GREEK).find(k => n.startsWith(k)), a = g ? '\\' + g + ' ' : n[0], b = n.slice(g ? g.length : 1); return b ? a.trim() + '_{' + (b.length > 1 && /[a-z]{2}/.test(b) ? '\\text{' + b + '}' : b) + '}' : a; };
  const rank = e => ({ '+': 1, '-': 1, neg: 1, '*': 2, '/': 3 }[e[0]] || (e[0] === '^' ? 4 : 5));
  const tex = (e, r) => { let s; switch (e[0]) { case 'n': s = e[2] ? (e[2] === 'π' ? '\\pi ' : '^\\circ') : String(+e[1].toPrecision(6)); break; case 'v': s = nameTex(e[1]); break; case '+': s = tex(e[1], 1) + '+' + tex(e[2], 1); break; case '-': s = tex(e[1], 1) + '-' + tex(e[2], 2); break; case '*': s = tex(e[1], 2) + (e[2][0] === 'n' && e[2][2] !== '°' && e[2][2] !== 'π' || e[2][0] === '^' && e[2][1][0] === 'n' ? '\\cdot ' : ' ') + tex(e[2], 2); break; case '/': return '\\frac{' + tex(e[1], 0) + '}{' + tex(e[2], 0) + '}'; case '^': s = (['f', 'sqrt', '/', '^'].includes(e[1][0]) ? '\\left(' + tex(e[1], 0) + '\\right)' : tex(e[1], 5)) + '^{' + tex(e[2], 0) + '}'; break; case 'neg': s = '-' + tex(e[1], 2); break; case 'sqrt': return '\\sqrt{' + tex(e[1], 0) + '}'; case 'f': return '\\' + e[2] + '\\left(' + tex(e[1], 0) + '\\right)'; } return rank(e) < (r || 0) ? '\\left(' + s + '\\right)' : s; };

  /* the text that an on-screen key types: muk -> μk */
  A.typed = v => { const g = Object.keys(GREEK).find(k => v.startsWith(k)); return g ? GREEK[g] + v.slice(g.length) : v; };
  A.expr = (s, names) => { const e = parse(s, names); return { tree: e, vars: [...vars(e)], at: x => run(e, x), tex: () => tex(e, 0) }; };
  /* random values: angles between 11 and 69 degrees, everything else between 0.6 and 3.4 */
  A.values = (names, k) => { const r = A.rng(977 * (k + 1)), x = {}; [...names].sort().forEach(n => { const u = r(); x[n] = /^(theta|phi|alpha0|beta)/.test(n) ? .2 + u : .6 + 2.8 * u; }); return x; };
  A.same = (a, b, more) => { const ea = typeof a === 'string' ? A.expr(a) : a, eb = typeof b === 'string' ? A.expr(b) : b, names = new Set([...ea.vars, ...eb.vars, ...(more || [])]); let hit = 0; for (let k = 0; k < 90 && hit < 9; k++) { const x = A.values(names, k), p = ea.at(x), q = eb.at(x); if (!isFinite(p) && !isFinite(q)) continue; if (!(Math.abs(p - q) <= 1e-7 * Math.max(1e-9, Math.abs(p), Math.abs(q)))) return false; hit++; } return hit > 2; };

  /* a number typed by a person: 2.5, −3, 1,200, 3.2e5, 3.2 x 10^5, 3/4 */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  A.num = s => {
    const q = /^\s*([-−–]?)(\d+)\s+(\d+)\/(\d+)\s*$/.exec(s); if (q) return (q[1] ? -1 : 1) * (+q[2] + q[3] / q[4]);   // 1 2/3
    s = String(s).trim().replace(/[−–]/g, '-').replace(/\\times|[×x*·]\s*(?=10\s*\^?)/g, '×').replace(/,(?=\d{3}(\D|$))/g, '').replace(/\s+/g, '').replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (m, e) => '10^' + e.replace('⁻', '-').replace(/[⁰-⁹¹²³]/g, c => SUP.indexOf(c)));
    let m; if ((m = /^([-+]?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(s))) return m[1] / m[2]; if ((m = /^([-+]?\d*\.?\d+)×10\^?[({]?([-+]?\d+)[)}]?$/.exec(s))) return m[1] * Math.pow(10, +m[2]); if ((m = /^10\^[({]?([-+]?\d+)[)}]?$/.exec(s))) return Math.pow(10, +m[1]); return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? parseFloat(s) : NaN;
  };
  /* '4.0 × 10³ Pa' -> [4000, 'Pa'], null for anything that does not start with a number */
  A.numUnit = x => {
    const s = x.replace(/\$/g, '').replace(/\\(text|mathrm)\{([^}]*)\}/g, '$2').replace(/\\[,;! ]/g, ' ').replace(/\\times/g, '×').replace(/[−–]/g, '-').replace(/\u00a0/g, ' ').trim(), m = /^(?:about |by |≈ ?)?([-+]?\d[\d,]*(?:\.\d+)?|[-+]?\.\d+)(?:\s*×\s*10(?:\^\{?(-?\d+)\}?|([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)))?(?![\d.,/]*\d)\s*(.*)$/.exec(s);
    if (!m) return null; const e = m[2] !== undefined ? +m[2] : m[3] ? +m[3].replace('⁻', '-').replace(/[^-]/g, c => SUP.indexOf(c)) : 0; return [parseFloat(m[1].replace(/,/g, '')) * Math.pow(10, e), m[4].trim()];
  };
  /* sort keys for answer options: numbers with the same unit, or multiples of the same quantity ($\frac14K$, $K$, $4K$); otherwise null */
  const times = x => { const s = x.replace(/\\tfrac|\\dfrac/g, '\\frac'); let m; if ((m = /^(\d+(?:\.\d+)?) times\b/.exec(s))) return +m[1]; if ((m = /^\$\\frac(?:\{(\d+)\}\{(\d+)\}|(\d)(\d))\$ (?:as|of)\b/.exec(s))) return (m[1] || m[3]) / (m[2] || m[4]); if (/^twice\b/.test(s)) return 2; if (/^half\b/.test(s)) return .5; if (/^one third\b/.test(s)) return 1 / 3; if (/^one quarter\b/.test(s)) return .25; return /^(equal|the same|unchanged)\b/.test(s) ? 1 : NaN; };
  A.optNums = list => {
    if (list.some(x => typeof x !== 'string')) return null;
    const w = list.map(times); if (w.every(x => !Number.isNaN(x)) && new Set(w).size === list.length) return w;                                    // half as large, equal, 4 times as large
    const n = list.map(A.numUnit); if (n.every(x => x && x[1] === n[0][1])) return n.map(x => x[0]);
    const m = list.map(x => /^([a-z]+) (\d)$/i.exec(x) || /^(?:from )?(-?[\d.]+) ([a-z]+) to [\d.]+ \2$/i.exec(x)); if (m.every(Boolean)) return m.map(x => +(isNaN(x[1]) ? x[2] : x[1]));   // arrow 3; 4 s to 6 s
    if (list.every(x => /^\$[^$]+\$$/.test(x))) try {
      const e = list.map(x => A.expr('\\,' + x.slice(1, -1))), names = new Set(e.flatMap(x => x.vars)), v = [0, 1, 2].map(k => { const x = A.values(names, k); return e.map(z => z.at(x)); }), i = v[0].findIndex(z => z !== 0), q = v.map(r => r.map(z => z / r[i]));
      if (q.every(r => r.every((z, j) => isFinite(z) && Math.abs(z - q[0][j]) < 1e-9 * Math.max(1, Math.abs(z)))) && v[0][i] > 0) return q[0];
    } catch (err) { /* not a formula */ }
    return null;
  };
  /* signed area between the points of a graph and the axis, from a to b */
  A.area = (p, a, b) => { let s = 0; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = a === undefined ? x0 : Math.max(x0, a), r = b === undefined ? x1 : Math.min(x1, b), at = x => y0 + (y1 - y0) * (x - x0) / (x1 - x0); if (r > l) s += (at(l) + at(r)) / 2 * (r - l); } return s; };
  /* a number for people: 3 significant digits, no exponent for everyday sizes */
  A.fmt = (x, d) => { if (!isFinite(x)) return '–'; const a = Math.abs(x); if (d !== undefined && a < 1e5) return x.toFixed(d).replace(/^-(0(\.0*)?)$/, '$1').replace('-', '−'); if (a && (a >= 1e5 || a < 1e-3)) { const e = Math.floor(Math.log10(a) + 1e-9); return (x / Math.pow(10, e)).toFixed(d === undefined ? 2 : d).replace('-', '−') + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, c => SUP[c]); } return (d === undefined ? String(+x.toPrecision(3)) : x.toFixed(d)).replace('-', '−'); };
  /* best-fit line through points: [slope, value at zero] */
  A.fitLine = d => { const n = d.length, mx = d.reduce((a, p) => a + p[0], 0) / n, my = d.reduce((a, p) => a + p[1], 0) / n, m = d.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / d.reduce((a, p) => a + (p[0] - mx) ** 2, 0); return [m, my - m * mx]; };
  if (typeof module === 'object' && module.exports) module.exports = A;
})(typeof globalThis !== 'undefined' ? globalThis : this);
