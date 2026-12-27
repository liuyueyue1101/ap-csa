/* exam.js - full mock exams: Section I, break, Section II, score. Times, weights and bands come from A.course,
 * the way an answer is written and scored from A.frv (frqview.js for Java, physics/js/frq.js for paper) */
(function (A) {
  'use strict';
  const h = A.h, CO = A.course, MCQ = CO.mcq, FRQ = CO.frq, BREAK = 10 * 60, V = A.frv, sum = l => l.reduce((a, b) => a + b, 0);
  const st = id => A.store.get('exam-' + id, null), put = (id, s) => A.store.set('exam-' + id, s);
  /* section weights are official; the bands are an estimate, College Board does not publish cut scores */
  A.examScore = s => { const m = s.mcq ? s.mcq.ok / CO.nq * CO.wM : null, p = s.pts ? sum(s.pts.flat()) : null, f = p === null ? null : p / CO.maxF * CO.wF, t = m === null || f === null ? null : m + f, k = CO.bands.findIndex(b => t >= b); return { m, p, f, t, ap: t === null ? null : k < 0 ? 1 : 5 - k }; };
  const wipe = (id, E) => { A.store.set('exam-' + id, null); A.store.set('run-' + id, null); E.frq.forEach(f => V.clear(id + '-' + f)); };

  A.exam1 = (id, root) => {
    const E = A.exams[id], S = st(id) || { stage: 'start' }, save = () => put(id, S), FR = E.frq.map(f => A.frqs[f]);
    const show = () => ({ start: intro, mcq: sec1, pause: rest, frq: sec2, score })[S.stage]();
    const to = x => { S.stage = x; save(); show(); window.scrollTo(0, 0); };
    function intro() {
      root.replaceChildren(h('div.plainp', h('h1', E.title), h('p.lead', 'Same length, same timing, and same layout as the exam on ' + CO.short + '.'), h('div.sect', h('section', h('h2', 'Section I'), h('p', CO.nq + ' multiple-choice questions, ' + MCQ / 60 + ' minutes, ' + CO.wM + ' percent of the score.'), h('p', 'That is ' + A.plural(Math.floor(A.PACE / 60), 'minute') + ' ' + A.plural(Math.floor(A.PACE) % 60, 'second') + ' per question. No points are lost for a wrong answer.')), h('section', h('h2', 'Section II'), h('p', '4 free-response questions, ' + FRQ / 60 + ' minutes, ' + CO.wF + ' percent of the score.'), h('p', CO.frqNote))), A.text('- Sit at a desk with scratch paper and a pencil.\n- Put the phone in another room.\n- Do it in one sitting: ' + MCQ / 60 + ' minutes, a 10-minute break, ' + FRQ / 60 + ' minutes. If that is not possible, do the two sections on different days. The clock stops when you leave.'), h('div.bar', A.btn(A.store.get('run-' + id, null) ? 'Continue Section I' : 'Start Section I', () => to('mcq'), { cls: 'go' }), A.btn('Do only Section II', () => to('frq')), V.booklet && V.booklet(id), A.link('All exams', 'exam.html', 'quiet'))));
    }
    function sec1() {
      A.runner(root, { key: id, title: 'Section I', qs: E.mcq, secs: MCQ, seed: id, submit: 'Submit Section I', onquit: () => { location.href = 'exam.html'; }, onfinish: r => { S.mcq = { ans: r.ans, t: r.t, used: r.used, ok: A.score({ qs: E.mcq, ans: r.ans }) }; A.logRun({ qs: E.mcq, ans: r.ans, t: r.t, mode: 'x' }); S.breakTo = Date.now() + BREAK * 1000; to('pause'); } });
    }
    function rest() {
      const c = h('b.clk.huge'), iv = setInterval(() => { if (!c.isConnected) return clearInterval(iv); const l = (S.breakTo - Date.now()) / 1000; c.textContent = A.clock(l); }, 500); c.textContent = A.clock((S.breakTo - Date.now()) / 1000);
      root.replaceChildren(h('div.plainp.mid', h('h1', 'Break'), c, h('p', 'Section I is saved. Stand up, have a drink of water, look out the window. The score comes after Section II.'), h('div.bar', A.btn('Start Section II', () => to('frq'), { cls: 'go' }), A.btn('Stop here and review Section I', () => to('score'), { cls: 'quiet' }))));
    }
    function sec2() {
      S.fleft = S.fleft === undefined ? FRQ : S.fleft; S.fi = S.fi || 0; save(); let last = Date.now(), n = 0; const clk = h('span.clk', { role: 'timer' }), body = h('div.frq-w'), tabs = h('div.bar.tabs', { role: 'group', 'aria-label': 'Questions' }), leave = () => { clearInterval(iv); save(); };
      const done = () => { leave(); S.fused = FRQ - S.fleft; to('score'); };
      const iv = setInterval(() => { if (!clk.isConnected) return clearInterval(iv); const now = Date.now(); S.fleft -= (now - last) / 1000; S.ft = S.ft || [0, 0, 0, 0]; S.ft[S.fi] += (now - last) / 1000; last = now; clk.textContent = A.clock(S.fleft); clk.classList.toggle('low', S.fleft < 300); if (++n % 8 === 0) save(); if (S.fleft <= 0) { S.fleft = 0; done(); } }, 500); clk.textContent = A.clock(S.fleft);
      const draw = () => { const f = FR[S.fi]; tabs.replaceChildren(...FR.map((x, i) => h('button.qn' + (i === S.fi ? '.cur' : '') + (V.has(x, id + '-' + x.id) ? '.has' : '.open'), { type: 'button', 'aria-label': 'Question ' + (i + 1), onclick: () => { S.fi = i; save(); draw(); } }, String(i + 1)))); body.replaceChildren(h('div', h('p.quiet', 'Question ' + f.type + ', ' + A.FRQ_TYPE[f.type][1] + ' points'), A.frqPrompt(f)), h('div.frq-e', V.write(f, id + '-' + f.id, draw))); window.scrollTo(0, 0); };
      root.replaceChildren(h('div.paperp', h('header.run-t', h('b', 'Section II'), h('div.clk-w', clk), h('div.bar', A.btn('Reference', () => A.sheet(CO.ref, A.refSheet()), { cls: 'quiet' }), A.btn('Save and leave', () => { leave(); location.href = 'exam.html'; }, { cls: 'quiet' }))), h('div.run-w', body), h('footer.run-f', h('span.run-n', A.name()), tabs, A.btn('Submit Section II', () => { if (confirm('Submit all four answers?')) done(); }, { cls: 'go' })))); draw();
    }
    function score() {
      S.pts = S.pts || []; S.seen = S.seen || []; const frqDone = S.fused !== undefined, head = h('div.res-top'), todo = () => V.byHand && frqDone ? FR.filter((f, i) => !S.seen[i]).length : 0;   // answers on paper: there is no total before each one was opened and scored
      const rec = () => { const r = A.examScore(S), n = todo(), full = frqDone && !n, a = A.store.get('exam-results', {}); a[id] = { ok: S.mcq ? S.mcq.ok : null, p: frqDone ? r.p : null, t: full ? r.t : null, ap: full ? r.ap : null, d: S.d || (S.d = A.day()) }; A.store.set('exam-results', a); if (S.mcq && frqDone) A.progress.mark('exam-' + id); save();
        head.replaceChildren(h('div.big', h('b', r.t === null || !full ? '\u2013' : String(Math.round(r.t))), h('span', 'of 100')), h('div.prose', h('p', S.mcq ? 'Section I: ' + S.mcq.ok + ' of ' + CO.nq + ' correct, ' + A.clock(S.mcq.used) + ' used.' : 'Section I is not done yet.'), h('p', n ? 'Section II: ' + A.clock(S.fused) + ' used. ' + (n < FR.length ? A.plural(n, 'question') + (n === 1 ? ' is' : ' are') + ' not scored yet.' : 'Your points are not counted yet. Open each question below and compare it with your paper. Then you will see your score.') : frqDone ? 'Section II: ' + r.p + ' of ' + CO.maxF + ' points, ' + A.clock(S.fused) + ' used.' : 'Section II is not done yet.'), r.ap && full && h('p', 'This is roughly an AP score of ', h('strong', String(r.ap)), '. It is an estimate: College Board does not publish the exact cutoffs, and they change a little every year.'))); };
      const frqs = frqDone ? FR.map((f, i) => { return h('details.rev-i.f', { ontoggle: e => { const d = e.target; if (d.open && !S.seen[i]) { S.seen[i] = 1; rec(); } if (d.open && d.childNodes.length === 1) d.append(h('div.rev-b', h('details', h('summary', 'Show the question'), A.frqPrompt(f)), V.score(f, id + '-' + f.id, S.pts[i], v => { S.pts[i] = v; rec(); }))); } }, h('summary', h('b', String(i + 1)), h('span.rev-s', f.title), h('span.num', S.ft ? A.clock(S.ft[i]) : ''))); }) : [];
      if (frqDone) FR.forEach((f, i) => { if (!S.pts[i]) S.pts[i] = V.auto(f, id + '-' + f.id); });
      rec(); root.replaceChildren(h('div.res', h('h1', E.title + ': your score'), head, frqDone && h('div', h('h2', 'Section II: score your answers'), h('p.quiet', V.hint), frqs), !frqDone && S.mcq && h('div.bar', A.btn('Start Section II', () => to('frq'), { cls: 'go' })), !S.mcq && h('div.bar', A.btn('Start Section I', () => to('mcq'), { cls: 'go' })),
        S.mcq && h('div', h('h2', 'Section I: every question'), h('p.quiet', 'Open the red ones first and say what went wrong. This is the most useful hour of the whole exam.'), A.reviewList({ qs: E.mcq, ans: S.mcq.ans, t: S.mcq.t, seed: id })), h('div.bar', A.link('All exams', 'exam.html'), A.btn('Clear this exam and take it again', () => { if (confirm('Delete all your answers for this exam? The score stays in your history until the new one is finished.')) { wipe(id, E); location.reload(); } }, { cls: 'quiet' }))));
    }
    document.title = E.title + ' - ' + CO.name; show();
  };

  /* exam.html: one exam (?exam=2), or the list. o: lead, look (table), after, real (texts) */
  A.examPage = o => {
    const id = A.param('exam'), main = document.getElementById('main'), P = A.plan;
    if (A.cat.exams.some(e => e.id === id)) { main.className = 'bleed'; A.load('content/exams/exam-' + id + '.js').then(() => Promise.all(A.exams[id].frq.map(f => A.load('content/frq/' + f + '.js')))).then(() => A.exam1(id, main)).catch(e => { console.error(e); main.replaceChildren(h('div.plainp', h('h1', 'This exam could not be loaded'), h('p', e.message), A.link('All exams', 'exam.html'))); }); return; }
    A.frame('exam.html'); const R = A.store.get('exam-results', {});
    const when = e => { const it = 'exam-' + e + '/1', d = P.when(it); return d !== null ? 'planned for the week of ' + A.fmtDay(d, { month: 'long', day: 'numeric' }) : P.weeks.some(w => w.s.some(s => s.includes(it))) ? 'no longer in your plan, because of the weeks off' : 'a spare, not in your plan'; };
    main.replaceChildren(h('h1', 'Mock exams'), h('p.lead', o.lead),
      h('ul.exams', A.cat.exams.map(e => { const r = R[e.id], open = st(e.id), on = open && open.stage !== 'start'; return h('li', h('a', { href: 'exam.html?exam=' + e.id }, h('b', e.title), h('span', r && r.t !== null ? Math.round(r.t) + ' of 100, about AP ' + r.ap : r && r.ok !== null ? 'Section I: ' + r.ok + ' of ' + CO.nq + (r.p === null ? '' : ', Section II not scored yet') : on ? 'started' : when(e.id)), h('span.num', r ? A.fmtDay(r.d) : ''), h('span.btn', r && r.t !== null ? 'See the result' : on ? 'Continue' : 'Open'))); })),
      h('section.unit', h('h2', 'What the real exam looks like'), A.table(o.look), h('p', o.after)),
      h('section.unit', h('h2', 'Real questions from College Board'), h('p', o.real), A.realList(), A.realMcq()));
  };
})(window.APCSA);
