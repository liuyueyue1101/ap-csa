/* unit.js - the fast lane. A.checkBox: after a unit check, which lessons may be skipped. A.unitPage: unit.html?u=3, one unit at a glance */
(function (A) {
  'use strict';
  const h = A.h, S = A.store, CO = A.course, lesson = t => A.cat.lessons.find(l => l.topic === t), skips = () => S.get('skips', {});
  A.skip = (id, on) => { const v = skips(); if (on) v[id] = A.day(); else delete v[id]; S.set('skips', v); A.progress.mark(id, on); };
  A.checkBox = (qs, ans) => {
    const by = {}, box = h('section.cbx'); qs.forEach((q, i) => { const o = by[q.t] = by[q.t] || { n: 0, ok: 0 }; o.n++; if (ans[i] === A.rightIndex(q)) o.ok++; });
    const rows = Object.entries(by).map(([t, r]) => ({ l: lesson(t), ok: r.ok, n: r.n }));
    const draw = () => {
      const has = A.progress.has, sk = skips(), can = rows.filter(x => x.ok === x.n && !has(x.l.id)), gone = rows.filter(x => sk[x.l.id]), mins = gone.reduce((a, x) => a + x.l.mins, 0);
      box.replaceChildren(h('h2', 'Which lessons do you need?'), h('p', 'If you got both questions on a topic right, you may skip its lesson. The unit test comes later either way and shows whether anything is missing.'),
        h('ul.cb', rows.map(x => h('li', h('span.cb-n' + (x.ok === x.n ? '.good' : x.ok ? '.half' : ''), x.ok + ' of ' + x.n), h('a', { href: x.l.url }, h('b', x.l.topic), ' ' + x.l.full), h('span.cb-t', sk[x.l.id] ? 'skipped' : has(x.l.id) ? 'done' : x.ok === x.n ? 'You know this.' : x.ok ? 'Do the lesson, but go quickly.' : 'Do the whole lesson.'),
          sk[x.l.id] ? A.btn('Undo', () => { A.skip(x.l.id, false); draw(); }, { cls: 'quiet' }) : has(x.l.id) ? h('span') : x.ok === x.n ? A.btn('Skip it', () => { A.skip(x.l.id, true); draw(); }) : A.link('Open', x.l.url, 'quiet')))),
        can.length > 1 ? h('div.bar', A.btn('Skip all ' + can.length + ' lessons that you know', () => { can.forEach(x => A.skip(x.l.id, true)); draw(); }, { cls: 'main' })) : '',
        gone.length ? h('p', 'That saves about ' + mins + ' minutes. Read the short version of the skipped lessons once: ', h('a', { href: 'unit.html?u=' + gone[0].l.unit }, 'Unit ' + gone[0].l.unit + ' at a glance'), '.') : '');
    };
    draw(); return box;
  };

  A.unitPage = (u, main) => {
    const ls = A.cat.lessons.filter(l => l.unit === u), sets = A.cat.sets.filter(s => s.unit === u), R = S.get('set-results', {}), D = S.get('drills', {}), F = S.get('frq-results', {}), T = A.FRQ_TYPE || {}, chk = sets.find(s => s.kind === 'check'), last = (R[chk.id] || []).slice(-1)[0], own = f => f.topics && +f.topics[0][0] === u;
    const row = (url, t, about, num, pct) => h('li', h('a.set', { href: url }, h('b', t), h('span', about), h('span.num', num), pct === undefined ? h('span') : h('span.meter', h('i' + (pct >= .8 ? '.good' : ''), { style: 'width:' + pct * 100 + '%' })))), best = s => { const r = R[s.id]; return r ? r.reduce((a, x) => x.ok > a.ok ? x : a) : null; };
    const head = h('div'), sums = h('div.sums', h('p.quiet', 'Loading')), files = ls.map(l => 'content/unit' + u + '/' + l.id.slice(1) + '.js');
    const draw = () => { const sk = skips(), n = ls.filter(l => A.progress.has(l.id)).length;
      head.replaceChildren(h('h1', 'Unit ' + u + ': ' + CO.units[u]), h('p.lead', CO.about[u]), h('p', 'This unit is ' + CO.weights[u] + ' percent of the multiple-choice section. ' + (n ? n + ' of ' + ls.length + ' lessons are done.' : 'It has ' + ls.length + ' lessons, about ' + Math.round(ls.reduce((a, l) => a + l.mins, 0) / 30) / 2 + ' hours.')),
        h('section.unit.know', h('h2', 'Do you know this already?'), last && last.ans ? null : h('p', 'The check has two questions for each topic, ' + chk.n + ' in all, about ' + chk.n * 2 + ' minutes. If you get both questions on a topic right, you may skip its lesson.'), h('div.bar', last ? A.link('See your check again', 'practice.html?set=' + chk.id + '&try=' + (R[chk.id].length - 1), 'main') : A.link('Start the check', 'practice.html?set=' + chk.id, n ? 'main' : 'go'), last && h('span.quiet', last.ok + ' of ' + last.n + ' right on ' + A.fmtDay(last.d)), A.btn('Print this page', () => window.print(), { cls: 'quiet' }))));
      if (A.lessons[ls[0].id]) sums.replaceChildren(...ls.map(l => { const L = A.lessons[l.id], done = A.progress.has(l.id); return h('section.sm' + (done ? '.done' : ''), h('h3', h('span.tick', done ? A.icon('check') : ''), h('a', { href: l.url }, l.topic + ' ' + l.full), sk[l.id] && h('span.quiet', ' skipped after the check')), A.text(L.sum.map(x => '- ' + x).join('\n'))); }));
    };
    const drills = A.cat.drills.filter(d => +d.t.split('.')[0] === u), frqs = A.cat.frqs.filter(own);
    draw(); document.title = 'Unit ' + u + ' at a glance - ' + CO.name;
    main.replaceChildren(head, h('section.unit', h('h2', 'The unit at a glance'), h('p.noprint', 'Good for review. If a line means nothing to you, open the lesson.'), sums),
      h('section.unit.noprint', h('h2', 'Practice for this unit'), h('ul.sets', sets.filter(s => s !== chk).map(s => { const b = best(s); return row('practice.html?set=' + s.id, s.title, s.about, b ? b.ok + ' of ' + b.n : A.plural(s.n, 'question'), b ? b.ok / b.n : 0); }), frqs.map(f => { const r = F[f.id], p = r ? r.pts.reduce((a, b) => a + b, 0) : 0; return row('frq.html?q=' + f.id, 'Free response: ' + f.title, f.about, r ? p + ' of ' + r.pts.length + ' points' : 'question ' + f.type, r ? p / r.pts.length : 0); }), drills.map(d => row('practice.html?drill=' + d.id, 'Speed drill: ' + d.name, 'Ten short questions, new numbers every time', D[d.id] ? D[d.id].ok + ' of 10' : '5 minutes', D[d.id] ? D[d.id].ok / 10 : 0)))),
      h('div.bar.noprint', u > 1 && A.link('Unit ' + (u - 1), 'unit.html?u=' + (u - 1)), u < 8 && A.link('Unit ' + (u + 1), 'unit.html?u=' + (u + 1)), A.link('All units', 'index.html', 'quiet')));
    return Promise.all(files.map(f => A.load(f))).then(draw).catch(e => { console.error(e); sums.replaceChildren(h('p', 'The short version could not be loaded.')); });
  };
})(window.APCSA);
