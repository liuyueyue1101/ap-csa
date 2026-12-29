/* frq.js - free-response questions on paper: prompt, checklist, scoring guide, printed answer sheet. Used by the FRQ lab and by Section II of the mock exams.
 * Data: { type 1-4, title, about, topics, b: [prompt blocks], parts: [{ p: 'A (i)', q: text or blocks, paper: figure to complete, r: [one text per point], s: solution, x: check of the result }], slips }
 */
(function (A) {
  'use strict';
  const h = A.h, sum = l => l.reduce((a, b) => a + b, 0);
  A.FRQ_TYPE = { 1: ['Mathematical routines', 10, 22], 2: ['Translation between representations', 12, 27], 3: ['Experimental design and analysis', 10, 27], 4: ['Qualitative/quantitative translation', 8, 19] };   // name, points, minutes
  const blocks = b => [].concat(b).map(x => typeof x === 'string' ? A.text(x, 'prose') : A.block(x)), size = f => sum(f.parts.map(p => p.r.length));
  A.frqPrompt = f => h('div.frq-p', blocks(f.b), f.parts.map(p => h('div.fp', h('b.fp-l', p.p), h('div.fp-b', blocks(p.q)), p.paper && h('div.fp-f', A.fig(p.paper)))));

  /* which parts are on paper: ticked by the student */
  const get = key => A.store.get('paper-' + key, null) || [], ticks = (f, key, redraw) => {
    const v = f.parts.map((p, i) => get(key)[i] ? 1 : 0); return h('ul.ticks', { 'aria-label': 'Parts on paper' }, f.parts.map((p, i) => { const c = h('input', { type: 'checkbox', checked: v[i] ? true : null, onchange: () => { v[i] = c.checked ? 1 : 0; A.store.set('paper-' + key, v); if (redraw) redraw(); } }); return h('li', h('label', c, h('span', 'Part ' + p.p))); }));
  };

  /* writing on paper takes long, and nobody touches the computer: keep the screen on while el is on the page */
  let lock = null; const awake = el => { const ask = () => { if (!el.isConnected) return document.removeEventListener('visibilitychange', ask); if (navigator.wakeLock && document.visibilityState === 'visible' && (!lock || lock.released)) navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => { /* not allowed, for example with a low battery */ }); }; document.addEventListener('visibilitychange', ask); setTimeout(ask, 0); return el; };

  /* compare a result that looks different */
  const same = p => { const x = p.x, w = x.a ? A.W.expr({ expr: 'Type your final expression. It is compared by value, so another form is fine.', kind: 'Compare', a: x.a, vars: x.vars, show: x.show, keys: x.keys }) : A.W.num({ num: 'Type your result. Any value in the range given in the guide counts.', kind: 'Compare', a: (x.lo + x.hi) / 2, unit: x.unit, tol: (x.hi - x.lo) / (x.hi + x.lo) }); return h('details.same', h('summary', x.a ? 'My expression looks different. Is it the same?' : 'Is my value close enough?'), w); };

  /* solution and points, part by part. pts: saved list of 0/1 or null */
  A.review1 = (f, pts, onchange) => {
    const n = size(f), val = pts && pts.length === n ? pts.slice() : Array(n).fill(0), tot = h('b'), of = []; let k = 0;
    const paint = () => { tot.textContent = sum(val) + ' of ' + n + ' points'; of.forEach(([el, a, b]) => { el.textContent = sum(val.slice(a, b)) + ' of ' + (b - a); }); };
    const parts = f.parts.map(p => { const a = k, el = h('span.num'); k += p.r.length; of.push([el, a, k]);
      const rows = p.r.map((t, i) => { const c = h('input', { type: 'checkbox', checked: val[a + i] ? true : null, onchange: () => { val[a + i] = c.checked ? 1 : 0; paint(); onchange(val.slice()); } }); return h('li', h('label', c, h('span', { html: A.inline(t) }))); });
      return h('section.rv', h('div.rv-h', h('h3', 'Part ' + p.p), el), h('div.rv-w', h('div.rv-s', blocks(p.s)), h('div', h('p.quiet', p.r.length === 1 ? 'One point, if this is on your paper:' : 'One point for each of these on your paper:'), h('ul.rub-l', rows), p.x && same(p)))); });
    paint(); return h('div.rvs', h('div.rub-h', h('h2', 'Solution and points'), tot), parts, f.slips && h('div.note.trap', A.icon('trap'), h('div', h('b', 'Where points get lost'), A.text(f.slips.map(s => '- ' + s).join('\n')))));
  };

  /* how the mock exams keep and score an answer on paper */
  A.frv = {
    byHand: true, write: (f, key, redraw) => awake(h('div.onpaper', h('h2', 'Write on paper'), h('p', 'Write your answer in your booklet, as on the exam. Complete the empty diagrams there, or copy them. Label every part.'), h('p.quiet', 'Check off each part when it is on paper, so that you can see what is left.'), ticks(f, key, redraw))),
    has: (f, key) => get(key).some(Boolean), clear: key => A.store.set('paper-' + key, null), auto: f => Array(size(f)).fill(0), score: (f, key, pts, onchange) => A.review1(f, pts, onchange),
    hint: 'Take your papers and a pen in a different color. Open each question, compare every part with the solution, and check off the points that are really on your paper. If you are not sure, do not give yourself the point.',
    booklet: id => A.link('Print the answer booklet', 'booklet.html?exam=' + id)
  };

  /* one question with timer, for the lab */
  A.frqLab = (f, root) => {
    const key = 'lab-' + f.id, all = A.store.get('frq-results', {}), [ty, max, mins] = A.FRQ_TYPE[f.type], T = mins * 60, old = all[f.id]; let left = T, iv = null, secs = 0;
    const clk = h('span.clk', { role: 'timer' }, A.clock(left)), out = h('div.frq-out'), lab = t => { start.lastChild.textContent = t; };
    const stop = () => { if (iv) { clearInterval(iv); iv = null; lab('Resume'); } }, start = A.btn('Start the clock', () => { if (iv) return stop(); let last = Date.now(); lab('Pause'); iv = setInterval(() => { if (!clk.isConnected) return clearInterval(iv); const n = Date.now(); left -= (n - last) / 1000; secs += (n - last) / 1000; last = n; clk.textContent = left >= 0 ? A.clock(left) : '+' + A.clock(-left); clk.classList.toggle('low', left < 180); }, 500); }, { cls: 'quiet' });
    const keep = pts => { all[f.id] = { pts, d: A.day(), m: Math.round(secs / 60) || (old && old.m) || 0 }; A.store.set('frq-results', all); A.progress.mark('frq-' + f.id); };
    const show = pts => { out.replaceChildren(A.review1(f, pts, keep)); }, score = A.btn('Score my answer', () => { stop(); show(old ? old.pts : null); if (!old) keep(Array(size(f)).fill(0)); out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, { cls: 'main' });
    root.replaceChildren(h('div.frq', h('header.frq-h', h('div', h('a', { href: 'frq.html' }, 'FRQ lab'), h('h1', f.title), h('p.quiet', 'Question ' + f.type + ': ' + ty + ', ' + max + ' points, about ' + mins + ' minutes')), h('div.clk-w', clk, start)),
      h('div.frq-w', awake(A.frqPrompt(f)), h('div.frq-e', h('div.onpaper', h('h2', 'Write on paper'), h('p', 'On the exam, you read the question on the screen and write by hand in a booklet. Practice it the same way: paper, pencil, ruler, calculator.'), h('div.bar', A.link('Print the answer sheet', 'booklet.html?q=' + f.id), A.btn('Equation sheet', () => A.sheet('Equation sheet', A.refSheet()), { cls: 'quiet' })), h('p.quiet', 'Check off each part when it is on paper.'), ticks(f, key), h('div.bar', score), old && h('p.quiet', 'Last time: ' + sum(old.pts) + ' of ' + max + ' points on ' + A.fmtDay(old.d) + '.')))), out)); document.title = f.title + ' - ' + A.course.name;
  };

  /* answer sheets to print: empty space, diagrams and grids. list: questions, o.q: with the questions */
  A.booklet = (root, list, o) => {
    const body = h('div.bk'), draw = q => { body.replaceChildren(...list.map((f, i) => h('section.bk-q', h('div.bk-h', h('b', o.exam ? 'Question ' + (i + 1) : f.title), h('span', A.FRQ_TYPE[f.type][1] + ' points'), h('span', 'Name: ' + (A.name() || '____________________'))), q && h('div.bk-b', blocks(f.b)), f.parts.map(p => { const n = p.r.length, words = !p.x && !p.paper; return h('div.bk-p', h('b.fp-l', p.p), h('div', q && blocks(p.q), p.paper && A.fig(p.paper), p.on ? h('p.quiet', 'Answer on the grid from part C (i).') : h('div.bk-s', { style: 'height:' + (p.paper ? 1.2 : words ? 1.7 + n * 1.25 : 2.4 + n * 1.5) + 'cm' }))); })))); };
    const c = h('input', { type: 'checkbox', checked: o.q ? true : null, onchange: () => draw(c.checked) }); draw(o.q);
    root.replaceChildren(h('div.bk-t', h('h1', o.title), h('p', 'The empty space is for your answers. You will get a booklet like this on the exam, too. If you have no printer, copy the diagrams and grids onto paper.'), h('div.bar', A.btn('Print', () => window.print(), { cls: 'main' }), h('label.bk-c', c, h('span', 'print the questions, too')), A.link('Back', o.back, 'quiet'))), body); document.title = o.title + ' - ' + A.course.name;
  };
})(window.APCSA);
/* the list of all questions, by type */
(function (A) {
  'use strict';
  const h = A.h, sum = l => l.reduce((a, b) => a + b, 0), W = { 1: 'w-mr', 2: 'w-tbr', 3: 'w-lab', 4: 'w-qqt' };
  const WHAT = { 1: 'Derive expressions in several steps and calculate with them. One part asks for a picture, such as a free-body diagram, bars, or a sketched graph. The last part asks for a claim with reasons.', 2: 'Show one situation in several ways: a diagram, a formula, a graph. At the end say how they fit together.', 3: 'Plan an experiment, choose what to graph so that the points lie on a line, draw the graph, and get a value from its slope.', 4: 'Decide first and explain it in words. Then derive the formula. Then show that words and formula agree.' };
  A.frqHome = main => {
    const T = A.FRQ_TYPE, R = A.store.get('frq-results', {}), row = (url, t, about, num, pct) => h('li', h('a.set', { href: url }, h('b', t), h('span', about), h('span.num', num), pct === undefined ? h('span') : h('span.meter', h('i' + (pct >= .8 ? '.good' : ''), { style: 'width:' + pct * 100 + '%' }))));
    main.replaceChildren(h('h1', 'FRQ lab'), h('p.lead', 'The four free-response questions are half of the score. You know in advance what kind of question each one is. Learn the form, then practice it on paper with a clock.'),
      ...[1, 2, 3, 4].map(t => { const w = A.cat.lessons.find(l => l.id === W[t]); return h('section.unit', h('h2', 'Question ' + t + ': ' + T[t][0]), h('p', T[t][1] + ' points, about ' + T[t][2] + ' minutes. ' + WHAT[t]), h('ul.sets', w && row(w.url, w.title, 'Workshop: how this question works and where the points are', w.mins + ' minutes'), A.cat.frqs.filter(f => f.type === t).map(f => { const r = R[f.id], p = r ? sum(r.pts) : 0; return row('frq.html?q=' + f.id, f.title, f.about, r ? p + ' of ' + T[t][1] + ' points' : T[t][2] + ' minutes', p / T[t][1]); }))); }),
      h('section.unit', h('h2', 'Real questions from College Board'), h('p', 'Save these for the weeks in which the schedule asks for them. All three sets have the same types of questions and the same points as your exam. The papers of 2025 and 2026 still allow 1 hour and 40 minutes; you have 95 minutes. The student answers show what real readers gave points for.'), A.realList()));
  };
})(window.APCSA);
