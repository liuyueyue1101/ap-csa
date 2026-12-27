/* sim.js - runs the experiments. A.sims.NAME = o => spec, a page uses them as { sim: 'NAME', ... }
 * spec: params [[key, label, min, max, step, start, unit]], opts [[key, label, [names], start]], init(p) -> state, step(s, p, dt) -> true at the end,
 *       view [w, h, pixels per unit (otherwise it fits the page)], draw(s, p) -> figure items, graphs(s, p) -> [graph], out(s, p) -> [[label, value, unit, digits]], still: no clock, speed
 *       drag(id, x, y, p, s): a handle was moved
 * block: q text, set { key: value }, show [keys of the sliders to show], guess { q, o, right, why }, goal [{ t, ok(s, p), key: settings that reach it, or a list of them }], end text
 */
(function (A) {
  'use strict';
  const h = A.h, { once, fbBox, say, stem } = A.ui; A.sims = A.sims || {};
  /* keeps a row every `every` seconds */
  A.rec = (s, name, t, row, every) => { const l = s[name] = s[name] || []; if (!l.length || t - l[l.length - 1][0] >= (every || .04) - 1e-9) l.push([t].concat(row)); return l; };
  A.col = (l, i, j) => (l || []).map(r => [r[i], r[j]]);

  A.simBlock = o => {
    const make = A.sims[o.sim]; if (!make) throw new Error('unknown simulation ' + o.sim); const S = make(o), fin = once(o), p = {}, fb = fbBox(), goals = [].concat(o.goal || []), got = goals.map(() => false), [vw, vh, u = (S.graphs ? 520 : 800) / S.view[0]] = S.view;
    let s, run = false, over = false, raf = 0, last = 0, acc = 0, slow = false, picked = -1, shown = false; const dt = S.dt || 1 / 240;
    (S.params || []).forEach(q => { p[q[0]] = q[5]; }); (S.opts || []).forEach(q => { p[q[0]] = q[3] || 0; }); Object.assign(p, o.set || {});
    const svg = h('svg.stage', { viewBox: '0 0 ' + vw * u + ' ' + vh * u, role: 'group', 'aria-label': o.alt || S.alt || 'Experiment' }), side = h('div.sim-g'), outs = h('dl.outs'), ctl = h('div.ctl'), gl = h('ul.goals');
    const paint = () => {
      svg.innerHTML = A.figItems(S.draw(s, p), vh, u); const g = S.graphs ? S.graphs(s, p).filter(Boolean) : []; if (g.length) side.innerHTML = g.map(x => { const r = x.bars || x.d ? null : A.figGraph(Object.assign({ w: 250, h: 118 }, x)); return r ? '<svg class="fig" viewBox="0 0 ' + r[1] + ' ' + r[2] + '" role="img" aria-label="Graph">' + r[0] + '</svg>' : A.figSvg(x); }).join('');
      const v = S.out ? S.out(s, p).filter(Boolean) : []; if (outs.children.length !== v.length) outs.replaceChildren(...v.map(() => h('div', h('dt'), h('dd')))); v.forEach(([l, x, unit, d], i) => { const c = outs.children[i]; if (c.dataset.l !== l) { c.dataset.l = l; c.firstChild.innerHTML = A.inline(l); } c.lastChild.textContent = typeof x === 'string' ? x : A.fmt(x, d) + (unit ? (/[°%]/.test(unit) ? '' : '\u00a0') + unit : ''); });
    };
    const goalCheck = () => { let any = false; goals.forEach((g, i) => { if (!got[i] && g.ok(s, p)) { got[i] = true; any = true; gl.children[i].classList.add('done'); gl.children[i].firstChild.replaceChildren(A.icon('check')); if (g.why) gl.children[i].append(h('div.g-why', { html: A.inline(g.why) })); } }); if (any && got.every(Boolean)) { fin(true); say(fb, true, A.md(o.end || 'All goals reached.')); } return any; };
    const reveal = () => { if (o.guess && !shown) { shown = true; const ok = picked === o.guess.right; fin(ok); gOpts.forEach((b, i) => { b.disabled = true; b.classList.toggle('yes', i === o.guess.right); b.classList.toggle('no', i === picked && !ok); }); say(fb, ok, A.md((ok ? '' : 'Not what you expected? ') + o.guess.why)); } else if (!o.guess && !goals.length) { fin(true); if (o.end) say(fb, true, A.md(o.end)); } };
    const finish = () => { run = false; over = true; label(); goalCheck(); reveal(); };
    const label = () => { if (S.still) return; go.lastChild.textContent = run ? 'Pause' : over ? 'Again' : 'Run'; go.disabled = !!(o.guess && picked < 0); };
    const reset = () => { run = false; over = false; acc = 0; cancelAnimationFrame(raf); s = S.init ? S.init(p) : {}; s.t = s.t || 0; paint(); label(); };
    const tick = now => { if (!run || !svg.isConnected) return; const d = Math.min(.05, (now - last) / 1000); last = now; acc += d * (S.speed || 1) * (slow ? .2 : 1); while (acc >= dt && run) { acc -= dt; s.t += dt; if (S.step(s, p, dt)) { paint(); finish(); return; } } paint(); raf = requestAnimationFrame(tick); };
    const start = () => { if (over) reset(); run = !run; last = performance.now(); label(); if (run) raf = requestAnimationFrame(tick); };
    const go = A.btn('Run', start, { icon: 'play', cls: 'run' }), changed = () => { if (S.still) { s = S.init ? S.init(p) : s; s.t = 0; paint(); } else reset(); };
    const settle = () => { if (S.still) { goalCheck(); if (!goals.length && !o.guess) { fin(true); if (o.end && !shown) { shown = true; say(fb, true, A.md(o.end)); } } } };
    const ctls = {}; (S.params || []).filter(q => !o.show || o.show.includes(q[0])).forEach(([k, lab, lo, hi, st, , unit]) => { const d = String(st).includes('.') ? String(st).split('.')[1].length : 0, val = h('output'), r = h('input', { type: 'range', min: lo, max: hi, step: st, 'aria-label': lab.replace(/\$/g, '') }), put = v => { p[k] = +(+v).toFixed(6); val.textContent = A.fmt(p[k], d) + (unit ? (/[°%]/.test(unit) ? '' : '\u00a0') + unit : ''); r.value = p[k]; }; r.addEventListener('input', () => { put(r.value); changed(); }); r.addEventListener('change', settle); put(p[k]); ctls[k] = put; ctl.append(h('label.sl', h('span', { html: A.inline(lab) }), r, val)); });
    (S.opts || []).filter(q => !o.show || o.show.includes(q[0])).forEach(([k, lab, names]) => { const bs = names.map((n, i) => h('button.bin', { type: 'button', onclick: () => { put(i); changed(); settle(); }, html: A.inline(n) })), put = v => { p[k] = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === v))); }; put(p[k]); ctls[k] = put; ctl.append(h('div.sl', { role: 'group', 'aria-label': lab }, h('span', { html: A.inline(lab) }), h('span.choices', bs))); });
    if (S.drag) A.dragHandles(svg, (id, x, y) => { S.drag(id, x / u, vh - y / u, p, s); Object.keys(ctls).forEach(k => ctls[k](p[k])); changed(); }, (id, dx, dy) => { const c = svg.querySelector('.han[data-h="' + id + '"] circle'); S.drag(id, +c.getAttribute('cx') / u + dx, vh - +c.getAttribute('cy') / u + dy, p, s); Object.keys(ctls).forEach(k => ctls[k](p[k])); changed(); }, settle);
    const gOpts = o.guess ? o.guess.o.map((t, i) => h('button.bin', { type: 'button', html: A.inline(t), onclick: () => { if (shown) return; picked = i; gOpts.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); label(); if (S.still) { Object.assign(p, o.then || {}); Object.keys(ctls).forEach(k => ctls[k](p[k])); changed(); reveal(); } } })) : [];
    goals.forEach(g => gl.append(h('li', h('span.tick'), h('span', { html: A.inline(g.t) }))));
    const slowB = A.btn('Slow motion', () => { slow = !slow; slowB.setAttribute('aria-pressed', String(slow)); }, { cls: 'quiet' });
    const el = h('div.w.sim', o.q && stem(o.q, o.guess ? 'Predict, then run' : goals.length ? 'Your turn' : 'Experiment'), o.guess && h('div.guess', h('b', { html: A.inline(o.guess.q) }), h('div.choices', gOpts)), goals.length ? gl : null, h('div.sim-m' + (S.graphs ? '.two-g' : ''), h('div', svg, S.still ? null : h('div.bar', go, A.btn('Reset', reset, { icon: 'reset', cls: 'quiet' }), slowB), outs), S.graphs && side), ctl, fb);
    /* for the checks: reach everything without waiting */
    el.solve = () => {
      const fast = () => { if (S.still) { changed(); return; } reset(); for (let i = 0; i < 2e6; i++) { s.t += dt; if (S.step(s, p, dt)) { paint(); finish(); return; } } throw new Error('the simulation does not end'); };
      if (o.guess) { gOpts[o.guess.right].click(); if (!S.still) fast(); }
      goals.forEach((g, i) => { [].concat(g.key || {}).forEach(q => { Object.assign(p, q); Object.keys(ctls).forEach(k => ctls[k](p[k])); fast(); }); goalCheck(); if (!got[i]) throw new Error('goal “' + g.t + '” is not reached with its key'); });
      if (!o.guess && !goals.length) { if (S.still) settle(); else fast(); }
    };
    el.sim = { p, get s() { return s; }, S }; s = S.init ? S.init(p) : {}; s.t = 0; paint(); label(); return el;
  };
})(window.APCSA);
/* drawing helpers shared by the experiments */
(function (A) {
  'use strict';
  /* number line: X maps metres to stage units */
  A.ruler = (X, y, a, b, st, o) => { o = o || {}; const out = [['ln', X(a), y, X(b), y, { w: 2 }]]; for (let v = a; v <= b + 1e-9; v += st) out.push(['ln', X(v), y, X(v), y - 1.3, { w: 1.5 }], ['tx', X(v), y - 3.6, A.fmt(v), { s: 13, t: 1, halo: 0 }]); if (o.lab) out.push(['tx', X(b) + 1.5, y, o.lab, { a: 's', s: 14, halo: 0 }]); return out; };
  /* arrow for a signed quantity along x or y; nothing when it is zero */
  A.vec = (x, y, vx, vy, lab, c, o) => Math.hypot(vx, vy) < .25 ? null : ['ar', x, y, x + vx, y + vy, lab || '', Object.assign({ c, w: 3.2 }, o)];
  A.line = (pts, c, o) => [pts.length > 1 ? pts : [[0, 0], [0, 0]], Object.assign({ c, w: 2.8 }, o)];
  A.now = (x, y, c) => [x, y, '', { c: c || 'o', r: 5 }];
  /* goal test for the walk of lesson 1.3; here, because the practice page loads lesson files without the experiments */
  A.legsOk = target => s => { let x = target[0]; const T = 2; return s.end && target.slice(1).every((v, i) => { x += v * T; const r = s.tr.reduce((a, b) => Math.abs(b[0] - (i + 1) * T) < Math.abs(a[0] - (i + 1) * T) ? b : a); return Math.abs(r[1] - x) < .12; }) && Math.abs(s.tr[0][1] - target[0]) < .1; };
})(window.APCSA);
