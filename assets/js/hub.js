/* hub.js - index.html: what to do today, in both courses. The page keeps the CSA data in A.csa before it loads the physics files */
(function (A) {
  'use strict';
  const h = A.h, main = document.getElementById('main'), cap = s => s.charAt(0).toUpperCase() + s.slice(1); A.frame('index.html', A.HUB);
  const make = (o, base, name, cls, lane) => { const S = A.makeStore(o.CO.pre); return { S, P: A.makePlan(o.P, S, o.C, o.CO), C: o.C, CO: o.CO, has: A.makeProgress(S).has, base, name, cls, lane }; };
  const K = [make({ P: A.plan, C: A.cat, CO: A.course }, 'physics/', 'physics', 'c-ph', 'Physics 1'), make(A.csa, '', 'computer science', 'c-cs', 'CSA')], PH = K[0].P, CS = K[1].P, D0 = PH.day0, END = Math.max(PH.dayX, CS.dayX);
  const link = (k, u, t, cls) => h('a' + (cls ? '.' + cls : ''), Object.assign({ href: /^http/.test(u || '') ? u : k.base + (u || 'schedule.html') }, /^http/.test(u || '') ? { target: '_blank', rel: 'noopener' } : {}), t);

  /* one order for both courses. Sessions with a fixed day keep it; the others take turns and fill the week in this order of days, so that Friday stays free as long as possible */
  const SLOT = [5, 6, 1, 3, 0, 2, 5, 6, 4, 0, 1, 2, 3, 4, 5, 6];
  function merge() {
    const wk = {}; K.forEach((k, i) => k.s.all.forEach((s, j) => { const c = Math.round((s.w.from - D0) / 7), n = s.w.s.length; (wk[c] = wk[c] || []).push({ k, i, s, c, pos: (s.n + .5) / n, fix: s.w.d ? s.w.d[s.n] : null }); }));
    return Object.keys(wk).map(Number).sort((a, b) => a - b).flatMap(c => {
      const l = wk[c], free = SLOT.slice(); l.filter(x => x.fix !== null).forEach(x => { const i = free.indexOf(x.fix); if (i >= 0) free.splice(i, 1); x.d = x.fix; });
      const rest = l.filter(x => x.fix === null).sort((a, b) => a.pos - b.pos || a.i - b.i), days = free.slice(0, rest.length).sort((a, b) => a - b); rest.forEach((x, i) => { x.d = days[i]; });
      return l.sort((a, b) => a.d - b.d || a.pos - b.pos || a.i - b.i).map(x => Object.assign(x, { day: D0 + c * 7 + x.d }));
    });
  }
  const pace = k => { const d = k.s.diff, t = A.day(); return t >= k.P.dayX ? '' : !k.s.started ? 'starts ' + A.fmtDay(D0) : d === 0 ? 'on pace' : A.plural(Math.abs(d), 'session') + (d > 0 ? ' ahead' : ' behind'); };

  /* two lanes with one time axis: the finish lines are a week apart, as in a race with a staggered start */
  function race(t) {
    const x = d => Math.max(0, Math.min(1, (d - D0) / (END - D0))) * 100, months = []; for (let d = D0; d <= END; d++) { const y = A.dayDate(d); if (y.getDate() === 1) months.push(d); }
    const lane = k => { const mocks = k.s.all.filter(s => s.items.some(i => /^exam-\d\/1$/.test(i.id))).map(s => [s.day, /\d/.exec(s.items.find(i => /^exam/.test(i.id)).id)[0]]), at = k.s.next ? k.s.next.day : k.P.dayX, left = Math.max(0, k.s.daysLeft);
      return h('a.rl.' + k.cls, { href: k.base + (k.base ? 'index.html' : 'csa.html') }, h('span.rl-n', h('b', k.lane), h('span', left ? A.plural(left, 'day') + ' to ' + k.CO.short : k.s.daysLeft === 0 ? 'Exam today' : 'Exam over'), h('span.rl-p' + (k.s.diff < 0 && k.s.daysLeft > 0 ? '.late' : ''), pace(k))),
        h('span.rl-t', h('span.rl-b', { style: 'width:' + x(k.P.dayX) + '%' }, h('i.rl-e', { style: 'left:' + x(k.P.dayL) / x(k.P.dayX) * 100 + '%' }), h('i.rl-f')), mocks.map(([d, n]) => h('i.rl-m', { style: 'left:' + x(d) + '%', title: 'Mock exam ' + n + ', ' + A.fmtDay(d) }, n)),
          h('span.rl-r', { style: 'left:' + x(at) + '%' }, k.base ? h('span.ball') : A.creature(k.S.get('creature', '') || 'Momo', 0)))); };
    return h('div.race', h('div.race-m', h('span'), h('span.rl-t', months.map(d => h('i', { style: 'left:' + x(d) + '%' }, A.fmtDay(d, { month: 'short' }))))), K.map(lane), t >= D0 && t < END && h('div.race-d', h('span'), h('span.rl-t', h('i', { style: 'left:' + x(t) + '%' }, h('b', 'today')))));
  }

  function next(x, head, big) {
    const must = x.s.items.find(i => !i.done) || x.s.items[0];
    return h('section.nx.' + x.k.cls, head, h('p.quiet', x.s.w.t + '. About ' + x.s.m + ' minutes' + (x.day > A.day() ? ', planned for ' + (x.day === A.day() + 1 ? 'tomorrow' : A.fmtDay(x.day, { weekday: 'long' }) + (x.day > A.day() + 6 ? ', ' + A.fmtDay(x.day) : '')) : '') + '.'),
      h('ul.todo', x.s.items.map(i => { const l = A.planItem(i, x.k.P, draw, x.k.base); l.append(h('span.num', i.m + ' min')); return l; })), h('div.bar', link(x.k, must.url, 'Start: ' + (must.s || must.t).replace(/^(.{48}\S*)\s.*$/, '$1 …'), 'btn.' + (big ? 'go' : 'main')), link(x.k, 'schedule.html', 'Full schedule', 'btn.quiet')));
  }

  function week(seq, t) {
    const c = Math.max(0, Math.floor((t - D0) / 7)), off = PH.off().includes(c), l = seq.filter(x => x.c === c); if (t > END) return null;
    return h('section.unit', h('h2', c === 0 && t < D0 ? 'The first week' : 'This week'), off ? h('p', 'Week off. Enjoy it.') : h('ol.days', [0, 1, 2, 3, 4, 5, 6].map(d => { const day = D0 + c * 7 + d, exam = K.find(k => k.P.dayX === day), xs = l.filter(x => x.d === d);
      return h('li' + (day === t ? '.now' : ''), h('b', A.fmtDay(day, { weekday: 'short' }) + ' ' + A.dayDate(day).getDate()), h('div', exam && h('span.dx', 'Exam: ' + exam.name), xs.map(x => { const i = x.s.items.find(i => !i.done) || x.s.items[0], must = x.s.items.filter(i => !i.light); return h('a.ds.' + x.k.cls + (x.s.done ? '.done' : ''), Object.assign({ href: /^http/.test(i.url || '') ? i.url : x.k.base + (i.url || 'schedule.html') }, { title: x.s.items.map(i => i.t).join(', ') }), x.s.done && A.icon('check'), h('span', (must.length ? must : x.s.items).map(i => h('span.di', i.s || i.t))), h('small', x.s.m + ' min')); }), !xs.length && !exam && h('span.quiet', 'free'))); })),
      h('p.quiet', 'The days are a suggestion. The order is what matters.'));
  }

  function daily(t) {
    const live = K.filter(k => t <= k.P.dayX), drill = k => { const D = k.S.get('drills', {}), l = k.C.drills.filter(d => k.has('u' + d.t.replace('.', '-')) || !k.base && +d.t[0] < 3).filter(d => !D[d.id] || D[d.id].m !== 'gold'); return l.length ? { k, d: l[t % l.length] } : null; };
    const ds = live.map(drill).filter(Boolean), pick = ds[t % 2] || ds[0], due = live.map(k => ({ k, n: A.dueIn(k.S).length })).filter(x => x.n);
    return h('section.unit', h('h2', 'Five minutes a day'), h('ul.todo.two', due.length ? due.map(({ k, n }) => h('li', link(k, 'practice.html?review=1', 'Review ' + n + ' missed ' + (k.base ? 'physics' : 'CSA') + ' question' + (n === 1 ? '' : 's')), h('span.num', Math.max(3, Math.round(n * 1.2)) + ' min'))) : h('li', h('span', 'No missed questions to review today')), pick && h('li', link(pick.k, 'practice.html?drill=' + pick.d.id, 'Speed drill: ' + pick.d.name), h('span.num', '5 min'))));
  }

  function draw() {
    const t = A.day(); K.forEach(k => { k.s = k.P.status(); }); const seq = merge(), open = seq.filter(x => !x.s.done && t < x.k.P.dayX), first = open[0], second = first && open.find(x => x.k !== first.k), nm = A.name(), fresh = K.every(k => !k.s.done), today = K.find(k => k.P.dayX === t);
    const hero = today ? ['Exam day: ' + today.name, today.base ? 'It starts at 12 p.m. Bring your charged computer, its power cord, pencils or black pens, a ruler, and your calculator. Take the easy points first.' : 'It starts at 12 p.m. Bring your charged computer and its power cord. Take the easy points first.'] : t > END ? ['Both exams are over', 'Well done. The scores come out in July.'] : fresh ? ['Two exams, one plan', 'AP Physics 1 is on May 5, AP Computer Science A on May 12. ' + (t < D0 ? 'The plan starts on ' + A.fmtDay(D0, { weekday: 'long', month: 'long', day: 'numeric' }) + '.' : 'This page always shows what comes next.')] : [first ? cap(first.k.name) + ' is next' : 'Everything is done', (nm ? nm + ', you' : 'You') + (K.every(k => k.s.diff >= 0) ? ' are on pace.' : ' have ' + A.plural(seq.filter(x => !x.s.done && x.s.end <= t).length, 'unfinished session') + ' from earlier days. Start with the oldest one.')];
    main.replaceChildren(...[h('div.hero', h('div', h('h1', hero[0]), h('p.lead', hero[1]))), race(t),
      !today && first && h('div.home2', next(first, h('h2', fresh ? 'First: ' + first.k.name : 'Next: ' + first.k.name), true), second && next(second, h('h2', 'Then: ' + second.k.name))), week(seq, t), t <= END && !today && daily(t),
      h('footer.foot', h('a', { href: 'parents.html' }, 'For parents'), h('a', { href: 'physics/schedule.html' }, 'Physics schedule'), h('a', { href: 'schedule.html' }, 'CSA schedule'), h('a', { href: 'https://bluebook.collegeboard.org/students', target: '_blank', rel: 'noopener' }, 'Bluebook'))].filter(Boolean));
  }
  A.merged = () => { K.forEach(k => { k.s = k.P.status(); }); return merge(); };
  draw();
})(window.APCSA);
