/* widgets.js - the physics activities: number, formula, ranking, force diagram, bar charts, graph sketch, data plot, worked example.
 * Every activity calls o.done(firstTryCorrect) once, like the ones in assets/js/widgets.js. The formats are described in physics/content/README.md
 */
(function (A) {
  'use strict';
  const h = A.h, W = A.W, { once, fbBox, say, stem } = A.ui, { arrow, T, L, P } = A.figParts, G = [10, 9.8, 9.81];
  const svgEl = (vb, cls, label) => { const s = h('svg.fig' + (cls ? '.' + cls : ''), { viewBox: vb.join(' '), role: 'group', 'aria-label': label }); s.style.width = vb[2] / 17 + 'em'; return s; };
  const at = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const near = (x, v, tol) => Math.abs(x - v) <= (v === 0 ? 1e-9 + (tol || .02) * .5 : Math.abs(v) * (tol || .02) + 1e-12), vals = a => typeof a === 'function' ? G.map(a) : [a];
  /* drag with a pointer or move with the arrow keys. els: css selector of the handles; move(id, x, y), key(id, dx, dy) */
  const drag = (svg, move, key, end) => {
    let id = null; const h0 = e => { const t = e.target.closest('.han'); return t ? t.dataset.h : null; };
    svg.addEventListener('pointerdown', e => { id = h0(e); if (id !== null) { e.preventDefault(); svg.setPointerCapture(e.pointerId); } });
    svg.addEventListener('pointermove', e => { if (id !== null) { const [x, y] = at(svg, e); move(id, x, y); } });
    ['pointerup', 'pointercancel'].forEach(k => svg.addEventListener(k, () => { if (id !== null && end) end(id); id = null; }));
    svg.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], t = h0(e); if (!k || t === null) return; e.preventDefault(); e.stopPropagation(); key(t, k[0], k[1]); if (end) end(t); const n = svg.querySelector('.han[data-h="' + t + '"]'); if (n) n.focus(); });
  };
  A.dragHandles = drag; A.svgEl = svgEl;
  const handle = (x, y, id, label, r) => '<g class="han" data-h="' + id + '" tabindex="0" role="slider" aria-label="' + A.esc(label) + '" aria-valuenow="0"><circle cx="' + x + '" cy="' + y + '" r="17" fill="transparent"/><circle cx="' + x + '" cy="' + y + '" r="' + (r || 8) + '" fill="' + A.colors.o + '" stroke="#fff" stroke-width="2.4"/></g>';
  /* help that opens step by step */
  const helper = (o, solve) => { const hints = [].concat(o.hint || []), box = h('div.hints'); let n = 0; const hb = hints.length ? A.btn('Hint', () => { if (n < hints.length) box.append(h('p', { html: '<b>Hint ' + (n + 1) + '.</b> ' + A.inline(hints[n]) })); if (++n >= hints.length) hb.disabled = true; }, { icon: 'tip', cls: 'quiet' }) : null, sb = A.btn('Show the solution', solve, { cls: 'quiet' }); sb.hidden = true; return { hb, sb, box }; };

  const beside = (fig, rest) => fig ? h('div.figside', A.fig(fig), h('div', rest)) : rest;

  /* ---------------------------------------------------------------- number */
  W.num = o => {
    const fin = once(o), fb = fbBox(), parts = o.parts || [[null, o.a, o.unit]], ins = []; let tries = 0, over = false;
    const H = helper(o, () => { ins.forEach((x, i) => { x.value = A.fmt(vals(parts[i][1])[0]); x.classList.remove('no'); }); over = true; H.sb.hidden = true; say(fb, true, A.md('The answer: ' + parts.map(p => (p[0] ? p[0] + ' = ' : '') + '**' + A.fmt(vals(p[1])[0]) + (p[2] ? ' ' + p[2] : '') + '**').join(', ') + '.\n\n' + (o.why || ''))); });
    const what = (x, p) => {
      const v = vals(p[1]), tol = o.tol; if (v.some(z => near(x, z, tol))) return '';
      for (const [t, m] of p[3] || o.traps || []) if (vals(t).some(z => near(x, z, tol))) return m;
      if (v.some(z => z && near(-x, z, tol))) return 'The magnitude is right. Check the sign: which direction is positive?';
      for (const k of [1000, 100, 10, 60, 3600, 3.6]) if (v.some(z => z && (near(x, z * k, tol) || near(x, z / k, tol)))) return 'You are off by a factor of ' + k + '. Check the units.';
      if (v.some(z => z && near(x, z, .08))) return 'Very close. Keep more digits until the last step.';
      if (v.some(z => z && (near(x, z * 2, tol) || near(x, z / 2, tol)))) return 'You are off by a factor of 2.';
      return '';
    };
    const check = () => {
      if (over) return; const x = ins.map(i => A.num(i.value)); if (ins.every(i => !i.value.trim())) return ins[0].focus();
      if (x.some(z => Number.isNaN(z))) { say(fb, false, 'Type a number in each field, like 2.5 or 3.2e4. The unit is already there.'); return; }
      tries++; const good = x.map((z, i) => vals(parts[i][1]).some(v => near(z, v, o.tol))), all = good.every(Boolean); ins.forEach((i, k) => { i.classList.toggle('yes', good[k]); i.classList.toggle('no', !good[k]); }); fin(all && tries === 1);
      if (all) { over = true; H.sb.hidden = true; say(fb, true, A.md(o.why || 'Right.')); return; }
      const k = good.indexOf(false), m = what(x[k], parts[k]); say(fb, false, A.md((parts.length > 1 ? good.filter(Boolean).length + ' of ' + parts.length + ' are right. ' : 'Not yet. ') + (m || (tries > 1 ? 'Open the solution, close it again, and write it down yourself.' : 'Write down the law first, then put in the numbers.')))); if (tries > 1) H.sb.hidden = false;
    };
    const field = (p, i) => { const x = ins[i] = h('input.ans.nin', { type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': p[0] ? 'Answer ' + (i + 1) : 'Your answer', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); check(); } } }); return h('label.nf', p[0] && h('span', { html: A.inline(p[0] + ' =') }), x, p[2] && h('span.unitl', { html: A.inline(p[2]) })); };
    return h('div.w.numq', stem(o.num, o.kind || 'Calculate'), beside(o.fig, [h('div.bar', parts.map(field), A.btn('Check', check, { cls: 'main' }), H.hb, H.sb), H.box, fb]));
  };

  /* --------------------------------------------------------------- formula */
  const show = A.typed;
  /* what is wrong with a typed formula: '' = right */
  A.exprSay = (text, o) => {
    const names = o.vars, e = A.expr(text, names), key = A.expr(o.a), ok = A.same(e, key, names); if (ok) return '';
    for (const [t, m] of o.traps || []) if (A.same(e, A.expr(t), names)) return m;
    const r = [0, 1, 2, 3].map(k => { const x = A.values(names, k); return e.at(x) / key.at(x); }); if (r.every(q => isFinite(q) && Math.abs(q - r[0]) < 1e-6 * Math.abs(r[0]))) return r[0] < 0 && Math.abs(r[0] + 1) < 1e-6 ? 'Only the sign is wrong.' : 'The letters are right. Only the number in front is wrong.';
    const miss = key.vars.filter(v => !e.vars.includes(v)); if (miss.length) return 'The answer should also contain ' + miss.map(v => '*' + show(v) + '*').join(' and ') + '.'; const more = e.vars.filter(v => !key.vars.includes(v)); if (more.length) return 'Does the answer really depend on ' + more.map(v => '*' + show(v) + '*').join(' and ') + '?';
    return 'The right letters, but not in the right places. Check the units of your answer.';
  };
  W.expr = o => {
    const fin = once(o), fb = fbBox(), pre = h('div.xprev', { 'aria-live': 'polite' }); let tries = 0, over = false; const key = A.expr(o.a);
    const H = helper(o, () => { over = true; inp.value = ''; pre.innerHTML = A.tex((o.show ? o.show + ' = ' : '') + (o.tex || key.tex()), false); H.sb.hidden = true; say(fb, true, A.md(o.why || 'Read it once more and then derive it yourself.')); });
    const inp = h('input.ans', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Your formula', placeholder: 'type or tap', oninput: () => { over = false; paint(); }, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); check(); } } });
    const paint = () => { const v = inp.value.trim(); if (!v) { pre.innerHTML = ''; return null; } try { const e = A.expr(v, o.vars); pre.className = 'xprev'; pre.innerHTML = A.tex((o.show ? o.show + ' = ' : '') + e.tex(), false); return e; } catch (e) { pre.className = 'xprev bad'; pre.textContent = e.message; return null; } };
    const put = (t, back) => { const a = inp.selectionStart === null ? inp.value.length : inp.selectionStart; inp.setRangeText(t, a, inp.selectionEnd === null ? a : inp.selectionEnd, 'end'); if (back) inp.setSelectionRange(inp.selectionStart - back, inp.selectionStart - back); inp.focus(); paint(); };
    const check = () => { if (over || !inp.value.trim()) return inp.focus(); if (!paint()) return; tries++; const m = A.exprSay(inp.value, o); fin(!m && tries === 1); if (!m) { over = true; H.sb.hidden = true; say(fb, true, A.md(o.why || 'Right.')); } else { say(fb, false, A.md('Not yet. ' + m)); if (tries > 1) H.sb.hidden = false; } };
    const keys = h('div.keys', { role: 'group', 'aria-label': 'Letters and signs' }, o.vars.map(v => h('button.key', { type: 'button', onclick: () => put(show(v)), html: A.tex(A.expr(v, [v]).tex()) })), (o.keys || ['+', '−', '/', '( )', '²', '√']).map(k => h('button.key.op', { type: 'button', onclick: () => k === '( )' ? put('()', 1) : k === '√' ? put('sqrt()', 1) : k === '²' ? put('^2') : /^(sin|cos|tan)$/.test(k) ? put(k + '()', 1) : put(k) }, k)));
    return h('div.w.exprq', stem(o.expr, o.kind || 'Derive'), beside(o.fig, [keys, h('div.bar', o.show && h('span', { html: A.tex(o.show + ' =') }), inp, A.btn('Check', check, { cls: 'main' }), H.hb, H.sb), pre, H.box, fb]));
  };

  /* --------------------------------------------------------------- ranking */
  const dense = v => { const u = [...new Set(v)].sort((a, b) => b - a); return v.map(x => u.indexOf(x) + 1); };
  W.rank = o => {
    const fin = once(o), fb = fbBox(), n = o.items.length, want = dense(o.want), pick = Array(n).fill(0); let tries = 0, over = false;
    const line = r => { const g = []; o.items.forEach((x, i) => { (g[r[i] - 1] = g[r[i] - 1] || []).push(x[0]); }); return g.filter(Boolean).map(l => l.join(' = ')).join(' > '); };
    const rows = o.items.map((it, i) => h('li', h('span.it', h('b', it[0]), it[1] && h('span', { html: A.inline(it[1]) })), h('span.bins', { role: 'group', 'aria-label': 'Place of ' + it[0] }, Array.from({ length: n }, (_, k) => h('button.bin.pl', { type: 'button', 'aria-pressed': 'false', onclick: e => { if (over) return; pick[i] = k + 1; e.target.parentNode.querySelectorAll('.bin').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); } }, String(k + 1))))));
    const check = () => { if (over) return; if (pick.some(p => !p)) { say(fb, false, 'Give every line a place. Equal ones get the same number.'); return; } tries++; const mine = dense(pick.map(p => -p)), ok = mine.every((m, i) => m === want[i]); fin(ok && tries === 1); if (ok) { over = true; say(fb, true, A.md('**' + line(want) + '**. ' + (o.why || ''))); } else { let m = ''; for (let i = 0; i < n && !m; i++) for (let j = 0; j < n; j++) if (want[i] < want[j] && mine[i] >= mine[j] || want[i] === want[j] && mine[i] !== mine[j]) { m = 'Compare ' + o.items[i][0] + ' and ' + o.items[j][0] + ' again.'; break; } say(fb, false, 'Not yet. ' + m); if (tries > 1) sb.hidden = false; } };
    const sb = A.btn('Show the solution', () => { over = true; sb.hidden = true; say(fb, true, A.md('**' + line(want) + '**. ' + (o.why || ''))); }, { cls: 'quiet' }); sb.hidden = true;
    return h('div.w.rankq', stem(o.rank, 'Rank'), beside(o.fig, [h('p.quiet', '1 = ' + (o.top || 'greatest') + '. Equal ones get the same number.'), h('ul.sort', rows), h('div.bar', A.btn('Check', check, { cls: 'main' }), sb), fb]));
  };

  /* --------------------------------------------------------- force diagram */
  const FNAME = { F_g: 'gravity', F_N: 'normal force', F_f: 'friction', T: 'tension', F_T: 'tension', F_s: 'spring force', F_b: 'buoyant force' };
  W.fbdq = o => {
    const fin = once(o), fb = fbBox(), U = 26, R = 160, svg = svgEl([-R, -R, 2 * R, 2 * R], 'pad', 'Your free-body diagram'), inc = o.inc, snap = Array.from({ length: 24 }, (_, i) => i * 15).concat(inc === undefined ? [] : [inc, inc + 90, inc + 180, inc + 270].map(a => a % 360)), mod = a => ((a % 360) + 360) % 360, off = (a, b) => { const d = Math.abs(mod(a) - mod(b)); return Math.min(d, 360 - d); }; let list = [], tries = 0, over = false;
    const key = f => f[0], lab = n => '$' + n + '$', all = (o.bank || ['F_g', 'F_N', 'F_f', 'T']);
    const paint = () => {
      let s = ''; for (let i = 1; i <= 5; i++) s += '<circle r="' + i * U + '" fill="none" stroke="' + A.colors.l + '" stroke-width="1"/>'; s += L(-R + 8, 0, R - 8, 0, { c: 'l', w: 1.2 }) + L(0, -R + 8, 0, R - 8, { c: 'l', w: 1.2 }); if (inc !== undefined) { const t = inc * Math.PI / 180, c = Math.cos(t) * (R - 10), z = Math.sin(t) * (R - 10); s += L(-c, z, c, -z, { c: 'h', w: 1.6, d: 1 }); }
      const by = {}; list.forEach(f => (by[f.a] = by[f.a] || []).push(f)); let hs = ''; list.forEach(f => { const g = by[f.a], i = g.indexOf(f), t = f.a * Math.PI / 180, d = (i - (g.length - 1) / 2) * 13, ox = -Math.sin(t) * d, oy = -Math.cos(t) * d, x = ox + Math.cos(t) * f.n * U, y = oy - Math.sin(t) * f.n * U; s += arrow(ox, oy, x, y, lab(f.f), { w: 3.2, c: 'F', lc: 'k', s: 17, l: [Math.cos(t) * 9 + (g.length > 1 ? -Math.sin(t) * (i ? 14 : -14) : 0), -Math.sin(t) * 8 + (g.length > 1 ? -Math.cos(t) * (i ? 9 : -9) : 0)] }); if (!over) hs += handle(Math.round(x * 10) / 10, Math.round(y * 10) / 10, f.f, f.f + ', drag to turn and stretch'); });
      svg.innerHTML = s + '<circle r="7" fill="' + A.colors.k + '"/>' + hs; chips.forEach(c => c.setAttribute('aria-pressed', String(list.some(f => f.f === c.dataset.f))));
    };
    const set = (id, a, n) => { const f = list.find(z => z.f === id); if (!f) return; f.a = mod(snap.slice().sort((p, q) => off(p, a) - off(q, a))[0]); f.n = Math.max(1, Math.min(5, Math.round(n))); paint(); };
    drag(svg, (id, x, y) => { if (!over) set(id, Math.atan2(-y, x) * 180 / Math.PI, Math.hypot(x, y) / U); }, (id, dx, dy) => { const f = list.find(z => z.f === id); if (!f || over) return; if (dx) { const s = [...new Set(snap)].sort((a, b) => a - b), i = s.indexOf(f.a); set(id, s[(i - dx + s.length) % s.length], f.n); } else set(id, f.a, f.n + dy); });
    const chips = all.map(n => h('button.bin.chip', { type: 'button', 'data-f': n, 'aria-pressed': 'false', onclick: () => { if (over) return; const i = list.findIndex(f => f.f === n); if (i >= 0) list.splice(i, 1); else { const free = [45, 135, 315, 225, 60, 120].find(a => !list.some(f => f.a === a)); list.push({ f: n, a: free === undefined ? 30 : free, n: 3 }); } paint(); } }, h('span', { html: A.inline(lab(n) + (o.names && o.names[n] ? ' ' + o.names[n] : FNAME[n] ? ' ' + FNAME[n] : '')) })));
    const judge = () => {
      const w = o.want, extra = list.find(f => !w.some(x => x[0] === f.f)); if (extra) return o.not && o.not[extra.f] || '$' + extra.f + '$ does not belong here. Which object would exert it?';
      const miss = w.filter(x => !list.some(f => f.f === x[0])); if (miss.length) return miss.length > 1 ? A.plural(miss.length, 'force') + ' are still missing. What touches the object? And what pulls without touching it?' : 'One force is still missing. ' + (miss[0][0] === 'F_g' ? 'Something pulls without touching.' : 'What touches the object?');
      const turn = w.find(x => off(list.find(f => f.f === x[0]).a, x[1]) > 4); if (turn) return 'The direction of $' + turn[0] + '$ is not right. ' + ({ F_N: 'A normal force is always perpendicular to the surface.', F_g: 'Gravity points straight down, whatever the surface does.', T: 'A rope can only pull, along itself.', F_f: 'Friction is parallel to the surface. It points against the direction in which the object slides, or would slide, on that surface.' }[turn[0]] || '');
      for (const [a, c, b, why] of o.len || []) { const sum = z => z.split('+').reduce((s, t) => s + list.find(f => f.f === t).n, 0), x = sum(a), y = sum(b); if (c === '=' ? x !== y : x <= y) return 'All forces are there. Now the lengths: ' + why; }
      return '';
    };
    const check = () => { if (over || !list.length) return; tries++; const m = judge(); fin(!m && tries === 1); if (!m) { over = true; paint(); sb.hidden = true; say(fb, true, A.md(o.why || 'That is the complete diagram.')); } else { say(fb, false, A.md(m)); if (tries > 2) sb.hidden = false; } };
    const sb = A.btn('Show the solution', () => { list = o.want.map(x => ({ f: x[0], a: x[1], n: x[2] || 3 })); over = true; paint(); sb.hidden = true; say(fb, true, A.md(o.why || '')); }, { cls: 'quiet' }); sb.hidden = true; const el = h('div.w.fbdq', stem(o.fbdq, 'Draw the forces'), h('div.padw', o.fig ? A.fig(o.fig) : '', h('div', svg, h('div.chips', chips))), h('p.quiet', 'Tap a force to add or remove it. Drag the orange end to turn and stretch the arrow.'), h('div.bar', A.btn('Check', check, { cls: 'main' }), sb), fb);
    el.solve = () => { list = o.want.map(x => ({ f: x[0], a: x[1], n: x[2] || 3 })); paint(); check(); }; paint(); return el;
  };

  /* ------------------------------------------------------------ bar charts */
  W.barq = o => {
    const fin = once(o), fb = fbBox(), n = o.n || 6, neg = o.neg || 0, BW = 50, U = 24, given = o.given || []; let tries = 0, over = false; const val = o.at.map((c, i) => given.includes(i) ? c.want.slice() : c.want.map(() => 0));
    const charts = o.at.map((c, i) => {
      const w = o.cols.length * BW + 22, H = (n + neg) * U, svg = svgEl([0, 0, w, H + 42], 'barp', c.cap || 'Bar chart'); const paint = () => {
        const z = 10 + n * U; let s = '<rect x="1" y="10" width="' + (w - 2) + '" height="' + H + '" fill="#fff" stroke="' + A.colors.l + '"/>'; for (let k = 0; k <= n + neg; k++) s += L(1, 10 + k * U, w - 1, 10 + k * U, { c: 'l', w: 1.1 });
        o.cols.forEach((lab, k) => { const v = val[i][k], x = 11 + k * BW + 7; if (v) s += '<rect x="' + x + '" y="' + (z - Math.max(v, 0) * U) + '" width="36" height="' + Math.abs(v) * U + '" fill="' + (A.colors[(o.c || [])[k]] || A.colors.h) + '" stroke="' + A.colors.k + '" stroke-width="1.6"/>'; else s += T(x + 18, z - 11, '0', { s: 14, t: 1 }); s += T(x + 18, H + 27, lab, { s: 17 }); if (!given.includes(i) && !over) s += '<rect class="hit" data-k="' + k + '" x="' + (11 + k * BW) + '" y="10" width="' + BW + '" height="' + H + '" fill="transparent" tabindex="0" role="slider" aria-label="' + A.esc(A.rich(lab, 16).text) + '" aria-valuenow="' + v + '"/>'; }); svg.innerHTML = s + L(1, z, w - 1, z, { w: 2.4 });
      }; const put = (k, v) => { val[i][k] = Math.max(-neg, Math.min(n, v)); paint(); };
      svg.addEventListener('pointerdown', e => { const t = e.target.closest('.hit'); if (!t) return; const y = at(svg, e)[1], k = +t.dataset.k, lev = n - Math.floor((y - 10) / U), v = lev > 0 ? lev : lev - 1; put(k, val[i][k] === v ? (v > 0 ? v - 1 : v + 1) : v); });
      svg.addEventListener('keydown', e => { const t = e.target.closest('.hit'), d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!t || !d) return; e.preventDefault(); e.stopPropagation(); const k = t.dataset.k; put(+k, val[i][+k] + d); svg.querySelector('[data-k="' + k + '"]').focus(); });
      paint(); return { el: h('figure', svg, h('figcaption', { html: A.inline(c.cap || '') + (given.includes(i) ? ' (given)' : '') })), paint };
    });
    const check = () => { if (over) return; tries++; let m = ''; const bad = o.at.findIndex((c, i) => c.want.some((x, k) => x !== val[i][k])); if (bad >= 0) { const own = o.say && o.say(val); const tot = val.map(v => v.reduce((a, b) => a + b, 0)); m = own || (o.total !== 0 && tot.some(t => t !== tot[0]) ? 'Add the bars in each chart: ' + tot.join(', ') + '. Should these totals be equal here?' : 'The totals fit, but look at “' + A.inline(o.at[bad].cap || 'chart ' + (bad + 1)) + '” again.'); } fin(!m && tries === 1); if (!m) { over = true; charts.forEach(c => c.paint()); sb.hidden = true; say(fb, true, A.md(o.why || 'All bars are right.')); } else { say(fb, false, A.md(m)); if (tries > 1) sb.hidden = false; } };
    const solve = () => { o.at.forEach((c, i) => { val[i] = c.want.slice(); }); charts.forEach(c => c.paint()); }, sb = A.btn('Show the solution', () => { solve(); over = true; charts.forEach(c => c.paint()); sb.hidden = true; say(fb, true, A.md(o.why || '')); }, { cls: 'quiet' }); sb.hidden = true;
    const el = h('div.w.barq', stem(o.barq, 'Draw the bars'), o.fig && A.fig(o.fig), h('div.figrow', charts.map(c => c.el)), h('p.quiet', 'Tap in a column to set the height of its bar.'), h('div.bar', A.btn('Check', check, { cls: 'main' }), sb), fb); el.solve = () => { solve(); check(); }; return el;
  };

  /* ---------------------------------------------------- sketch a graph
   * knots: times; want: { y: value at each knot, s: shape of each piece: '-' straight, 'u' bends upward, 'n' bends downward }; bend: how far each piece bends (otherwise a good guess) */
  const bend = (a, b, s, k) => Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + (s === 'u' ? -1 : s === 'n' ? 1 : 0) * k * 4 * u * (1 - u)]; });
  A.sketchLine = (g, y, s) => { const k = o => g.bend ? g.bend[o] : Math.min((g.gy[1] - g.gy[0]) * .16, Math.abs(y[o + 1] - y[o]) * .25 || (g.gy[1] - g.gy[0]) * .16); return g.knots.slice(1).flatMap((x, i) => bend([g.knots[i], y[i]], [x, y[i + 1]], s[i], k(i))); };
  W.sketch = o => {
    const fin = once(o), fb = fbBox(), m = o.knots.length, y0 = o.start === undefined ? 0 : o.start; let y = Array(m).fill(y0), sh = Array(m - 1).fill('-'), tries = 0, over = false; if (o.fix) o.fix.forEach(i => { y[i] = o.want.y[i]; }); const box = h('div.figw'), step = o.gy[2] || (o.gy[1] - o.gy[0]) / 8, SH = { '-': 'straight', u: 'curve ∪', n: 'curve ∩' }; let map, svg;
    const paint = () => { const g = { gx: o.gx, gy: o.gy, w: o.w || 360, h: o.h || 240, xt: o.xt, yt: o.yt, l: (o.ref || []).concat([[A.sketchLine(o, y, sh), { c: o.c || 'v', w: 3.4 }]]) }, r = A.figGraph(g); map = r; const vb = [0, 0, r[1], r[2]]; if (!svg) { svg = svgEl(vb, 'sketchp', 'Your graph'); box.append(svg); drag(svg, (id, x, v) => { if (over) return; const lo = o.gy[0], hi = o.gy[1], val = lo + (map[4](lo) - v) / (map[4](lo) - map[4](hi)) * (hi - lo); y[+id] = Math.max(lo, Math.min(hi, Math.round(val / step) * step)); paint(); }, (id, dx, dy) => { if (over || !dy) return; y[+id] = Math.max(o.gy[0], Math.min(o.gy[1], y[+id] + dy * step)); paint(); }); } svg.innerHTML = r[0] + (over ? '' : o.knots.map((t, i) => (o.fix || []).includes(i) ? '' : handle(r[3](t).toFixed(1), r[4](y[i]).toFixed(1), i, 'Point at ' + t)).join('')); };
    const pieces = o.shapes === 0 ? null : h('div.chips', o.knots.slice(1).map((t, i) => { const b = h('button.bin', { type: 'button', onclick: () => { if (over) return; sh[i] = { '-': 'u', u: 'n', n: '-' }[sh[i]]; b.textContent = name(i); paint(); } }), name = i => (o.piece ? o.piece[i] : 'Piece ' + (i + 1)) + ': ' + SH[sh[i]]; b.textContent = name(i); b.up = () => { b.textContent = name(i); }; return b; }));
    const judge = () => { for (let i = 0; i < m; i++) if (Math.abs(y[i] - o.want.y[i]) > step * .51) return (o.say && o.say[i]) || 'Look at the point at ' + (o.at ? o.at[i] : A.rich(String((o.gx[3] || 't').replace(/\s*\(.*\)/, '')), 16).text + ' = ' + o.knots[i]) + ' again.'; for (let i = 0; i < m - 1; i++) if (sh[i] !== (o.want.s || [])[i] && o.want.s) return (o.sayS && o.sayS[i]) || 'All points are right. Now the shape of ' + (o.piece ? 'the part “' + o.piece[i] + '”' : 'piece ' + (i + 1)) + ': does the slope increase, decrease, or stay the same?'; return ''; };
    const check = () => { if (over) return; tries++; const t = judge(); fin(!t && tries === 1); if (!t) { over = true; paint(); sb.hidden = true; say(fb, true, A.md(o.why || 'That is the graph.')); } else { say(fb, false, A.md(t)); if (tries > 1) sb.hidden = false; } };
    const solve = () => { y = o.want.y.slice(); sh = (o.want.s || sh).slice(); if (pieces) [...pieces.children].forEach(b => b.up()); paint(); }, sb = A.btn('Show the solution', () => { solve(); over = true; paint(); sb.hidden = true; say(fb, true, A.md(o.why || '')); }, { cls: 'quiet' }); sb.hidden = true;
    const el = h('div.w.sketchq', stem(o.sketch, 'Sketch'), h('div.padw', o.fig ? A.fig(o.fig) : '', h('div', box, pieces)), h('p.quiet', 'Drag the orange points up and down.' + (pieces ? ' Tap a piece to change its shape.' : '')), h('div.bar', A.btn('Check', check, { cls: 'main' }), sb), fb); el.solve = () => { solve(); check(); }; paint(); return el;
  };

  /* ---------------------------------- plot data, draw the best line, read its slope */
  W.plot = o => {
    const fin = once(o), fb = fbBox(), D = o.data, [x0, x1, sx] = o.gx, [y0, y1, sy] = o.gy, sub = o.sub || 5, fit = A.fitLine(D); let k = 0, miss = 0, stage = 0, map, svg, e = [y0 + (y1 - y0) * .55, y0 + (y1 - y0) * .55]; const box = h('div.figw'), side = h('div.plots'), note = h('p.film-c');
    const paint = () => { const g = { gx: o.gx, gy: o.gy, sub, w: o.w || 400, h: o.h || 330, pt: D.slice(0, k).map(p => [p[0], p[1]]), l: stage ? [[[[x0, e[0]], [x1, e[1]]], { c: 'v', w: 2.4 }]] : [] }; map = A.figGraph(g); if (!svg) { svg = svgEl([0, 0, map[1], map[2]], 'plotp', 'Grid for your data'); box.append(svg); svg.addEventListener('pointerdown', ev => { if (stage) return; const [px, py] = at(svg, ev); place(x0 + (px - map[3](x0)) / (map[3](x1) - map[3](x0)) * (x1 - x0), y0 + (map[4](y0) - py) / (map[4](y0) - map[4](y1)) * (y1 - y0)); }); drag(svg, (id, px, py) => { if (stage !== 1) return; e[+id] = Math.max(y0 - (y1 - y0) * .3, Math.min(y1 * 1.1, y0 + (map[4](y0) - py) / (map[4](y0) - map[4](y1)) * (y1 - y0))); paint(); }, (id, dx, dy) => { if (stage === 1 && dy) { e[+id] += dy * (y1 - y0) / 120; paint(); } }); } const cl = v => Math.max(6, Math.min(map[2] - 6, v)); svg.innerHTML = map[0] + (stage === 1 ? handle(map[3](x0).toFixed(1), cl(map[4](e[0])).toFixed(1), 0, 'Left end of the line') + handle(map[3](x1).toFixed(1), cl(map[4](e[1])).toFixed(1), 1, 'Right end of the line') : ''); };
    const dec = [0, 1].map(i => Math.max(...D.map(p => (String(p[i]).split('.')[1] || '').length))), rows = D.map(p => h('tr', p.map((v, i) => h('td', A.fmt(v, dec[i]))))), lead = () => { rows.forEach((r, i) => { r.className = i < k ? 'done' : i === k ? 'now' : ''; }); note.textContent = stage === 0 ? 'Tap the grid where the marked row of the table belongs.' : stage === 1 ? 'Now drag the two ends until the line fits best. As many points above as below.' : ''; };
    const place = (x, y) => { const p = D[k], ok = Math.abs(x - p[0]) <= sx / sub * .75 && Math.abs(y - p[1]) <= sy / sub * .75; if (ok) { k++; if (k === D.length) stage = 1; bar.hidden = stage === 0; say(fb, true, stage ? 'All points are in place.' : 'Yes.'); } else { miss++; say(fb, false, 'You tapped at about (' + A.fmt(x) + ', ' + A.fmt(y) + '). One small square is ' + A.fmt(sx / sub) + ' wide and ' + A.fmt(sy / sub) + ' high.'); } paint(); lead(); };
    const line = () => { const m = (e[1] - e[0]) / (x1 - x0), at0 = x => fit[0] * x + fit[1], tol = (y1 - y0) * (o.tolLine || .06), dA = e[0] - at0(x0), dB = e[1] - at0(x1), a = D.filter(p => p[1] > e[0] + m * (p[0] - x0) + (y1 - y0) * .002).length, lo = D[0][0], hi = D[D.length - 1][0], d1 = e[0] + m * (lo - x0) - at0(lo), d2 = e[0] + m * (hi - x0) - at0(hi); if (Math.abs(d1) > tol || Math.abs(d2) > tol) { miss++; say(fb, false, a > D.length - 1 ? 'Almost all points are above your line. Move it up.' : a < 1 ? 'Almost all points are below your line. Move it down.' : 'Turn the line a little: the points at one end lie on one side of it.'); return; } stage = 2; bar.replaceChildren(); paint(); lead(); say(fb, true, 'A good best-fit line. It does not have to go through any point.'); ask(m); };
    const ask = m => { const q = o.slope || {}, w = W.num({ num: q.ask || 'What is the slope of your line? Use two points **on the line** that are far apart.', a: q.f ? q.f(m) : m, unit: q.unit, tol: q.tol || .05, why: q.why || o.why, traps: q.traps, kind: 'Slope', done: ok => fin(ok && miss < 2) }); w.classList.add('inner'); side.replaceChildren(w); el.slope = q.f ? q.f(m) : m; };
    const bar = h('div.bar', A.btn('Check the line', line, { cls: 'main' })); bar.hidden = true;
    const el = h('div.w.plotq', stem(o.plot, 'Plot'), o.fig && A.fig(o.fig), h('div.padw', h('div', h('table.t.data', h('thead', h('tr', [o.gx[3], o.gy[3]].map(c => h('th', { html: A.inline(c) })))), h('tbody', rows))), h('div', box, note, bar)), fb, side);
    el.solve = () => { while (k < D.length) place(...D[k]); e = [fit[0] * x0 + fit[1], fit[0] * x1 + fit[1]]; paint(); line(); const i = side.querySelector('input'); i.value = String(el.slope); [...side.querySelectorAll('button')].find(b => b.textContent === 'Check').click(); }; paint(); lead(); return el;
  };

  /* --------------------------------------------- worked example, step by step */
  W.ex = o => {
    const fin = once(o), box = h('ol.exs'), nx = A.btn('', () => more(), { cls: 'main' }); let i = 0; const name = () => { nx.lastChild.textContent = (i ? 'Next: ' : 'First: ') + A.rich(o.steps[i][0], 16).text; };
    const more = () => { const [t, b, f] = o.steps[i]; box.append(h('li', h('h4', { html: A.inline(t) }), h('div', { html: A.md(b) }), f && A.fig(f))); i++; if (i < o.steps.length) name(); else { nx.remove(); fin(true); } }; if (!nx.lastChild) nx.append(h('span')); name();
    return h('div.w.exq', stem(o.ex, 'Example'), beside(o.fig, [box, h('div.bar', nx)]));
  };

  const cap = (b, el) => h('div.figb', el, b.cap && h('p.cap', { html: A.inline(b.cap) }));
  A.moreBlocks = Object.assign(A.moreBlocks || {}, { num: W.num, expr: W.expr, rank: W.rank, fbdq: W.fbdq, barq: W.barq, sketch: W.sketch, plot: W.plot, ex: W.ex, sim: b => A.simBlock(b), fig: b => cap(b, A.fig(b.fig)) });
  /* the older activities can carry a figure, too */
  const base = A.block; A.block = (b, o) => { const el = base(b, o); if (b && b.fig && (b.sort || b.order || b.pairs || b.think)) el.querySelector('.stem').after(A.fig(b.fig)); return el; };
})(window.APCSA);
