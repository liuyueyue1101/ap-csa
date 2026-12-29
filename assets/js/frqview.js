/* frqview.js - free-response workspace: prompt, editor, checks, rubric. Used by the FRQ lab and by Section II of the mock exams.
 * FRQ data: { type 1-4, title, b: [prompt blocks], start, sol, tests: [[label, statements]], rubric: [{ t, by: [test labels] }], pre, files, slips: [text], wrong }
 */
(function (A) {
  'use strict';
  const h = A.h; A.FRQ_TYPE = { 1: ['Methods and control structures', 7, 22], 2: ['Class design', 7, 22], 3: ['Data analysis with ArrayList', 5, 20], 4: ['2D array', 6, 24] };   // name, points, minutes
  A.frqPrompt = f => h('div.frq-p', f.b.map(b => typeof b === 'string' ? A.text(b, 'prose') : b.code ? h('div', A.code(A.allman(b.code), { nonum: 1 }), b.cap && h('p.cap', { html: A.inline(b.cap) })) : A.block(b)));
  A.frqEditor = (f, key, exam) => A.editor({ value: f.start, key, rows: 24, plain: exam, label: 'Your answer' });

  /* rubric with a suggestion from the tests; the student decides. pts: saved list of 0/1 or null */
  A.rubric = (f, code, pts, onchange) => {
    const g = A.grade(JavaLite, code, f.sol, f.tests, { files: f.files, pre: f.pre }), ce = g[0].err && g[0].err.kind === 'compile' && !g[0].err.inTest;
    const auto = A.autoPts(JavaLite, f, g, code).map(Boolean), val = pts ? pts.slice() : auto.map(Number), sum = h('b'); const paint = () => { sum.textContent = val.reduce((a, b) => a + b, 0) + ' of ' + val.length + ' points'; };
    const rows = f.rubric.map((r, i) => { const c = h('input', { type: 'checkbox', checked: val[i] ? true : null, onchange: () => { val[i] = c.checked ? 1 : 0; paint(); onchange(val.slice()); } }); return h('li', h('label', c, h('span', { html: A.inline(r.t) }), h('small', { html: auto[i] ? r.see && !r.by ? 'found in your code' : 'tests passed' : A.inline(A.unseen(JavaLite, f, r, code) || 'check by hand') }))); }); paint(); if (!pts) onchange(val.slice());
    return h('div.rub', ce ? h('div', A.errorBox(g[0].err), h('p.quiet', 'The tests cannot run until this is fixed. On the real exam, nothing points out such an error, but readers forgive many small slips. Score your answer by hand.')) : W.testList(g), h('div.rub-h', h('h3', 'Scoring guide'), sum), h('p.quiet', 'Points are checked where the tests prove them. For the others, compare your code with the solution, and give yourself a point only if that part really works.'), h('ul.rub-l', rows));
  };
  const W = A.W;
  A.frqSolution = f => h('div', h('h3', 'One solution'), A.code(A.allman(f.sol)), f.slips && h('div', h('h3', 'Where points get lost'), A.text(f.slips.map(s => '- ' + s).join('\n'))));

  /* how the mock exams write, keep and score an answer */
  const code = (f, key) => A.store.get('code-' + key, null) || f.start;
  A.frv = {
    write: (f, key) => A.frqEditor(f, key, true).el, has: (f, key) => code(f, key).trim() !== f.start.trim(), clear: key => A.store.set('code-' + key, null),
    auto: (f, key) => A.autoPts(JavaLite, f, A.grade(JavaLite, code(f, key), f.sol, f.tests, { files: f.files, pre: f.pre }), code(f, key)),
    score: (f, key, pts, onchange) => h('div', h('h3', 'Your answer'), A.code(code(f, key)), A.rubric(f, code(f, key), pts, onchange), A.frqSolution(f)),
    hint: 'Open each question. Points that the tests can prove are already counted. Check the others yourself or with your teacher.'
  };

  /* one FRQ with timer, for the lab */
  A.frqLab = (f, root) => {
    const key = 'frq-' + f.id, ed = A.frqEditor(f, key, false), out = h('div'), all = A.store.get('frq-results', {}), T = A.FRQ_TYPE[f.type][2] * 60; let left = T, iv = null, tries = 0, secs = 0;
    const clk = h('span.clk', A.clock(left)), start = A.btn('Start the clock', () => { if (iv) { clearInterval(iv); iv = null; start.lastChild.textContent = 'Resume'; return; } let last = Date.now(); start.lastChild.textContent = 'Pause'; iv = setInterval(() => { if (!clk.isConnected) return clearInterval(iv); const n = Date.now(); left -= (n - last) / 1000; secs += (n - last) / 1000; last = n; clk.textContent = left >= 0 ? A.clock(left) : '+' + A.clock(-left); clk.classList.toggle('low', left < 180); }, 500); }, { cls: 'quiet' });
    const keep = pts => { all[f.id] = { pts, d: A.day(), m: Math.round(secs / 60) }; A.store.set('frq-results', all); A.progress.mark('frq-' + f.id); };
    const check = A.btn('Check my code', () => { const c = ed.get(); tries++; const g = A.grade(JavaLite, c, f.sol, f.tests, { files: f.files, pre: f.pre }), e = g[0].err; ed.mark(0); if (e && e.kind === 'compile' && !e.inTest) { ed.mark(e.line); out.replaceChildren(A.errorBox(e)); return; } const ok = g.every(t => t.ok), un = f.type === 2 ? f.rubric.map(r => A.unseen(JavaLite, f, r, c)).filter((x, i, a) => x && a.indexOf(x) === i) : []; out.replaceChildren(ok ? h('div.feedback.show.yes', A.icon('check'), h('div', 'All tests pass. Now score it with the guide and compare it with the solution.')) : '', un.length ? h('div.feedback.show.no', A.icon('x'), h('div', { html: A.inline('No test can see this, but a reader takes off a point for it: ' + un.join('; ') + '.') })) : '', W.testList(g)); }, { cls: 'run', icon: 'play' });
    const score = A.btn('Score my answer', () => { if (iv) start.click(); out.replaceChildren(A.rubric(f, ed.get(), null, keep), A.frqSolution(f)); }, { cls: 'main' });
    const reset = A.btn('Start over', () => { if (!ed.changed() || confirm('Delete your answer and start with an empty one?')) { ed.reset(); out.replaceChildren(); left = T; clk.textContent = A.clock(left); } }, { icon: 'reset', cls: 'quiet' });
    const [ty, max] = A.FRQ_TYPE[f.type]; root.replaceChildren(h('div.frq', h('header.frq-h', h('div', h('a', { href: 'frq.html' }, 'FRQ lab'), h('h1', f.title), h('p.quiet', 'Question ' + f.type + ': ' + ty + ', ' + max + ' points')), h('div.clk-w', clk, start)), h('div.frq-w', A.frqPrompt(f), h('div.frq-e', ed.el, h('div.bar', check, score, A.btn('Reference', () => A.sheet('Java reference', A.refSheet()), { cls: 'quiet' }), reset), h('p.quiet', 'Write the whole answer before you check it. The real exam has no compiler.'), out)))); document.title = f.title + ' - ' + A.course.name;
  };
})(window.APCSA);
