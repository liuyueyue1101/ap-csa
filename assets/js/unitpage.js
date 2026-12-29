/* unitpage.js - unit.html?u=3: one unit at a glance, with the short version of every lesson and all practice. Both courses use it */
(function (A) {
  'use strict';
  const h = A.h, S = A.store, CO = A.course, done = A.lessonDone, skips = () => S.get('skips', {});
  /* the unit of a free-response question: physics names its topics; in CSA types 1 and 2 need the classes of Unit 3, types 3 and 4 the lists and grids of Unit 4 */
  const unitOf = f => f.topics ? +f.topics[0][0] : f.type < 3 ? 3 : 4;
  A.unitPage = (u, main) => {
    const ls = A.cat.lessons.filter(l => l.unit === u && l.topic), sets = A.cat.sets.filter(s => s.unit === u), R = S.get('set-results', {}), D = S.get('drills', {}), F = S.get('frq-results', {}), units = Object.keys(CO.weights).length;
    /* what tells you which lessons you need: the check before a physics unit, or the test of a CSA unit that was learned before the plan began */
    const check = sets.find(s => s.kind === 'check'), before = !check && CO.id === 'csa' && u < 3, chk = check || (before ? sets.find(s => s.kind === 'test') : null), last = chk && (R[chk.id] || []).slice(-1)[0], word = check ? 'check' : 'test';
    const row = (url, t, about, num, pct) => h('li', h('a.set', { href: url }, h('b', t), h('span', about), h('span.num', num), pct === undefined ? h('span') : h('span.meter', h('i' + (pct >= .8 ? '.good' : ''), { style: 'width:' + pct * 100 + '%' })))), best = s => { const r = R[s.id]; return r ? r.reduce((a, x) => x.ok > a.ok ? x : a) : null; };
    const head = h('div'), sums = h('div.sums', h('p.quiet', 'Loading')), files = ls.map(l => 'content/unit' + u + '/' + l.id.slice(1) + '.js'), print = cls => A.btn('Print this page', () => window.print(), { cls });
    const draw = () => { const sk = skips(), n = ls.filter(l => done(l.id)).length, size = 'It has ' + ls.length + ' lessons';
      head.replaceChildren(h('h1', 'Unit ' + u + ': ' + CO.units[u]), h('p.lead', CO.about[u]), h('p', 'This unit is ' + CO.weights[u] + ' percent of the multiple-choice section. ' + (n ? n + ' of ' + ls.length + ' lessons are done.' : before ? size + '. Take the ones you need.' : size + ', about ' + Math.round(ls.reduce((a, l) => a + l.mins, 0) / 30) / 2 + ' hours.')),
        chk ? h('section.unit.know', h('h2', 'Do you know this already?'), last && last.ans ? null : h('p', check ? 'The check has two questions for each topic, ' + chk.n + ' in all, about ' + chk.n * 2 + ' minutes. If you get both questions on a topic right, you may skip its lesson.' : 'You learned it before the plan began. The unit test has ' + chk.n + ' questions, and its result shows which lessons are worth another look.'), h('div.bar', last ? A.link('See your ' + word + ' again', 'practice.html?set=' + chk.id + '&try=' + (R[chk.id].length - 1), 'main') : A.link('Start the ' + word, 'practice.html?set=' + chk.id, n ? 'main' : 'go'), last && h('span.quiet', last.ok + ' of ' + last.n + ' right on ' + A.fmtDay(last.d)), print('quiet'))) : h('div.bar.noprint', print()));
      if (A.lessons[ls[0].id]) sums.replaceChildren(...ls.map(l => { const L = A.lessons[l.id], ok = done(l.id); return h('section.sm' + (ok ? '.done' : ''), h('h3', h('span.tick', ok ? A.icon('check') : ''), h('a', { href: l.url }, l.topic + ' ' + l.full), sk[l.id] && h('span.quiet', ' skipped after the check')), A.text(L.sum.map(x => '- ' + x).join('\n'))); }));
    };
    const drills = A.cat.drills.filter(d => +d.t.split('.')[0] === u), frqs = A.cat.frqs.filter(f => unitOf(f) === u);
    draw(); document.title = 'Unit ' + u + ' at a glance - ' + CO.name;
    main.replaceChildren(head, h('section.unit', h('h2', 'The unit at a glance'), h('p.noprint', 'Good for review. If a line means nothing to you, open the lesson.'), sums),
      h('section.unit.noprint', h('h2', 'Practice for this unit'), h('ul.sets', sets.filter(s => s !== check).map(s => { const b = best(s); return row('practice.html?set=' + s.id, s.title, s.about, b ? b.ok + ' of ' + b.n : A.plural(s.n, 'question'), b ? b.ok / b.n : 0); }), frqs.map(f => { const r = F[f.id], p = r ? r.pts.reduce((a, b) => a + b, 0) : 0; return row('frq.html?q=' + f.id, 'Free response: ' + f.title, f.about, r ? p + ' of ' + r.pts.length + ' points' : 'question ' + f.type, r ? p / r.pts.length : 0); }), drills.map(d => row('practice.html?drill=' + d.id, 'Speed drill: ' + d.name, 'Ten short questions, new numbers every time', D[d.id] ? D[d.id].ok + ' of 10' : '5 minutes', D[d.id] ? D[d.id].ok / 10 : 0)))),
      h('div.bar.noprint', u > 1 && A.link('Unit ' + (u - 1), 'unit.html?u=' + (u - 1)), u < units && A.link('Unit ' + (u + 1), 'unit.html?u=' + (u + 1)), A.link('All units', CO.home, 'quiet')));
    return Promise.all(files.map(f => A.load(f))).then(draw).catch(e => { console.error(e); sums.replaceChildren(h('p', 'The short version could not be loaded.')); });
  };
})(window.APCSA);
