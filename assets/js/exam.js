/* exam.js - full mock exams: Section I, break, Section II, score */
(function (A) {
  'use strict';
  const h = A.h, MCQ = 90 * 60, FRQ = 90 * 60, BREAK = 10 * 60;
  const st = id => A.store.get('exam-' + id, null), put = (id, s) => A.store.set('exam-' + id, s);
  /* section weights are official (55 and 45 percent); the bands are an estimate, College Board does not publish cut scores */
  A.examScore = s => { const m = s.mcq ? s.mcq.ok / 42 * 55 : null, p = s.pts ? s.pts.flat().reduce((a, b) => a + b, 0) : null, f = p === null ? null : p / 25 * 45, t = m === null || f === null ? null : m + f; return { m, p, f, t, ap: t === null ? null : t >= 76 ? 5 : t >= 60 ? 4 : t >= 45 ? 3 : t >= 35 ? 2 : 1 }; };
  const wipe = (id, E) => { A.store.set('exam-' + id, null); A.store.set('run-' + id, null); E.frq.forEach(f => A.store.set('code-' + id + '-' + f, null)); };

  A.exam1 = (id, root) => {
    const E = A.exams[id], S = st(id) || { stage: 'start' }, save = () => put(id, S), FR = E.frq.map(f => A.frqs[f]);
    const show = () => ({ start: intro, mcq: sec1, pause: rest, frq: sec2, score })[S.stage]();
    const to = x => { S.stage = x; save(); show(); window.scrollTo(0, 0); };
    function intro() {
      root.replaceChildren(h('div.plainp', h('h1', E.title), h('p.lead', 'Same size, same clock and same layout as the exam on May 12.'), h('div.sect', h('section', h('h2', 'Section I'), h('p', '42 multiple-choice questions, 90 minutes, 55 percent of the score.'), h('p', 'Up to 2 minutes 8 seconds per question. No points are lost for a wrong answer.')), h('section', h('h2', 'Section II'), h('p', '4 free-response questions, 90 minutes, 45 percent of the score.'), h('p', 'About 22 minutes per question. No compiler and no color in the editor, as in the real exam.'))), A.text('- Sit at a desk with scratch paper and a pencil.\n- Put the phone in another room.\n- Do it in one go: 90 minutes, 10 minutes break, 90 minutes. If that is not possible, do the sections on two days. The clock stops when you leave.'), h('div.bar', A.btn(A.store.get('run-' + id, null) ? 'Continue Section I' : 'Start Section I', () => to('mcq'), { cls: 'go' }), A.btn('Only Section II', () => to('frq')), A.link('All exams', 'exam.html', 'quiet'))));
    }
    function sec1() {
      A.runner(root, { key: id, title: 'Section I', qs: E.mcq, secs: MCQ, seed: id, submit: 'Submit Section I', onquit: () => { location.href = 'exam.html'; }, onfinish: r => { S.mcq = { ans: r.ans, t: r.t, used: r.used, ok: A.score({ qs: E.mcq, ans: r.ans }) }; A.logRun({ qs: E.mcq, ans: r.ans, t: r.t, mode: 'x' }); S.breakTo = Date.now() + BREAK * 1000; to('pause'); } });
    }
    function rest() {
      const c = h('b.clk.huge'), iv = setInterval(() => { if (!c.isConnected) return clearInterval(iv); const l = (S.breakTo - Date.now()) / 1000; c.textContent = A.clock(l); }, 500); c.textContent = A.clock((S.breakTo - Date.now()) / 1000);
      root.replaceChildren(h('div.plainp.mid', h('h1', 'Break'), c, h('p', 'Section I is saved. Stand up, drink something, look out of the window. The score comes after Section II.'), h('div.bar', A.btn('Start Section II', () => to('frq'), { cls: 'go' }), A.btn('Stop here and see Section I', () => to('score'), { cls: 'quiet' }))));
    }
    function sec2() {
      S.fleft = S.fleft === undefined ? FRQ : S.fleft; S.fi = S.fi || 0; save(); let last = Date.now(), n = 0; const clk = h('span.clk', { role: 'timer' }), body = h('div.frq-w'), tabs = h('div.bar.tabs', { role: 'group', 'aria-label': 'Questions' }), leave = () => { clearInterval(iv); save(); };
      const done = () => { leave(); S.fused = FRQ - S.fleft; to('score'); };
      const iv = setInterval(() => { if (!clk.isConnected) return clearInterval(iv); const now = Date.now(); S.fleft -= (now - last) / 1000; S.ft = S.ft || [0, 0, 0, 0]; S.ft[S.fi] += (now - last) / 1000; last = now; clk.textContent = A.clock(S.fleft); clk.classList.toggle('low', S.fleft < 300); if (++n % 8 === 0) save(); if (S.fleft <= 0) { S.fleft = 0; done(); } }, 500); clk.textContent = A.clock(S.fleft);
      const draw = () => { const f = FR[S.fi], ed = A.frqEditor(f, id + '-' + f.id, true); tabs.replaceChildren(...FR.map((x, i) => h('button.qn' + (i === S.fi ? '.cur' : '') + ((A.store.get('code-' + id + '-' + x.id, '') || '').trim() && A.store.get('code-' + id + '-' + x.id, '').trim() !== x.start.trim() ? '.has' : '.open'), { type: 'button', 'aria-label': 'Question ' + (i + 1), onclick: () => { S.fi = i; save(); draw(); } }, String(i + 1)))); body.replaceChildren(h('div', h('p.quiet', 'Question ' + f.type + ', ' + A.FRQ_TYPE[f.type][1] + ' points'), A.frqPrompt(f)), h('div.frq-e', ed.el)); window.scrollTo(0, 0); };
      root.replaceChildren(h('div.paperp', h('header.run-t', h('b', 'Section II'), h('div.clk-w', clk), h('div.bar', A.btn('Reference', () => A.sheet('Java reference', A.refSheet()), { cls: 'quiet' }), A.btn('Save and leave', () => { leave(); location.href = 'exam.html'; }, { cls: 'quiet' }))), h('div.run-w', body), h('footer.run-f', h('span.run-n', A.name()), tabs, A.btn('Submit Section II', () => { if (confirm('Submit all four answers?')) done(); }, { cls: 'go' })))); draw();
    }
    function score() {
      S.pts = S.pts || []; const frqDone = S.fused !== undefined, head = h('div.res-top'), rec = () => { const r = A.examScore(S), a = A.store.get('exam-results', {}); a[id] = { ok: S.mcq ? S.mcq.ok : null, p: frqDone ? r.p : null, t: frqDone ? r.t : null, ap: frqDone ? r.ap : null, d: S.d || (S.d = A.day()) }; A.store.set('exam-results', a); if (S.mcq && frqDone) A.progress.mark('exam-' + id); save();
        head.replaceChildren(h('div.big', h('b', r.t === null || !frqDone ? '\u2013' : String(Math.round(r.t))), h('span', 'of 100')), h('div.prose', h('p', S.mcq ? 'Section I: ' + S.mcq.ok + ' of 42 correct, ' + A.clock(S.mcq.used) + ' used.' : 'Section I is not done yet.'), h('p', frqDone ? 'Section II: ' + r.p + ' of 25 points, ' + A.clock(S.fused) + ' used.' : 'Section II is not done yet.'), r.ap && frqDone && h('p', 'This is roughly an AP score of ', h('strong', String(r.ap)), '. It is an estimate: College Board does not publish the exact limits, and they move a little every year.'))); };
      const frqs = frqDone ? FR.map((f, i) => { const code = A.store.get('code-' + id + '-' + f.id, null) || f.start; return h('details.rev-i.f', { ontoggle: e => { const d = e.target; if (d.open && d.childNodes.length === 1) d.append(h('div.rev-b', h('details', h('summary', 'Show the question'), A.frqPrompt(f)), h('h3', 'Your answer'), A.code(code), A.rubric(f, code, S.pts[i], v => { S.pts[i] = v; rec(); }), A.frqSolution(f))); } }, h('summary', h('b', String(i + 1)), h('span.rev-s', f.title), h('span.num', S.ft ? A.clock(S.ft[i]) : ''))); }) : [];
      if (frqDone) FR.forEach((f, i) => { if (!S.pts[i]) { const code = A.store.get('code-' + id + '-' + f.id, null) || f.start, g = A.grade(JavaLite, code, f.sol, f.tests, { files: f.files, pre: f.pre }); S.pts[i] = A.autoPts(JavaLite, f, g, code); } });
      rec(); root.replaceChildren(h('div.res', h('h1', E.title + ': your score'), head, frqDone && h('div', h('h2', 'Section II: score your answers'), h('p.quiet', 'Open each question. Points that the tests can prove are already counted. Check the others yourself or with your teacher.'), frqs), !frqDone && S.mcq && h('div.bar', A.btn('Start Section II', () => to('frq'), { cls: 'go' })), !S.mcq && h('div.bar', A.btn('Start Section I', () => to('mcq'), { cls: 'go' })),
        S.mcq && h('div', h('h2', 'Section I: every question'), h('p.quiet', 'Open the red ones first and say what went wrong. This is the most useful hour of the whole exam.'), A.reviewList({ qs: E.mcq, ans: S.mcq.ans, t: S.mcq.t, seed: id })), h('div.bar', A.link('All exams', 'exam.html'), A.btn('Clear this exam and take it again', () => { if (confirm('Delete all answers of this exam? The score stays in your history until the new one is finished.')) { wipe(id, E); location.reload(); } }, { cls: 'quiet' }))));
    }
    document.title = E.title + ' - AP CSA'; show();
  };
})(window.APCSA);
