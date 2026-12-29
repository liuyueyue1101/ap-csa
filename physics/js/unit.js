/* unit.js - the fast lane. A.checkBox: after a unit check, which lessons may be skipped. The page with one unit at a glance is assets/js/unitpage.js */
(function (A) {
  'use strict';
  const h = A.h, S = A.store, lesson = t => A.cat.lessons.find(l => l.topic === t), skips = () => S.get('skips', {});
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
    draw(); window.addEventListener('pageshow', e => { if (e.persisted) draw(); }); return box;      // back from a lesson: the browser may show the page as it was
  };
})(window.APCSA);
