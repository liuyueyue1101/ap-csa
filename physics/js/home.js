/* home.js - physics/index.html: the marble machine, the next session, all lessons */
(function (A) {
  'use strict';
  const h = A.h, P = A.plan, C = A.cat, CO = A.course, S = A.store, main = document.getElementById('main'), has = A.progress.has, U = [1, 2, 3, 4, 5, 6, 7, 8]; A.frame('index.html');
  const ls = u => C.lessons.filter(l => l.unit === u), full = U.map(u => ls(u).every(l => has(l.id))), n = full.indexOf(false) < 0 ? 8 : full.indexOf(false), cur = n + 1, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function machine() {
    const m = A.machine(full.map((x, i) => i < n)), say = h('span.quiet'), all = 'This machine has eight parts, one for each unit. A part starts to work when you finish the lessons of its unit.';
    const text = n === 8 ? 'All eight parts work. The flag is yours.' : n ? n + ' of 8 parts work' + (n === 1 ? 's' : '') + '. The marble stops in front of Unit ' + cur + '.' : all; say.textContent = text;
    const mine = n > 0 && A.btn('Run your machine', () => m.run(n), { cls: 'main', icon: 'play' }), whole = n < 8 && A.btn(n ? 'Watch the whole machine' : 'Watch it run', () => { say.textContent = 'This is how it will run when all units are done.'; m.run(8).then(() => { say.textContent = text; }); }, n ? { cls: 'quiet' } : { icon: 'play' });
    const box = h('div.machw', { tabindex: '0', role: 'group', 'aria-label': 'The marble machine and the eight units' }, h('div.machi', m, h('div.machl', U.map(u => h('a' + (full[u - 1] ? '.full' : '') + (u === cur ? '.cur' : ''), { href: 'unit.html?u=' + u, 'aria-label': 'Unit ' + u + ', ' + CO.units[u] + ', ' + ls(u).filter(l => has(l.id)).length + ' of ' + ls(u).length + ' lessons done' }, h('b', String(u)), h('span', CO.units[u]), h('span.pips', ls(u).map(l => h('i' + (has(l.id) ? '.on' : '')))))))));
    /* a new part has been finished since the last visit: run once */
    if (n > S.get('machine', 0)) { S.set('machine', n); if (!still) setTimeout(() => m.run(n), 700); } else if (n < S.get('machine', 0)) S.set('machine', n);
    if (n > 3) requestAnimationFrame(() => { box.scrollLeft = (box.scrollWidth - box.clientWidth) * Math.min(1, n / 7); });
    return h('div', box, h('div.bar.machb', mine, whole, say));
  }

  function draw() {
    const s = P.status(), next = s.next, nm = A.name(), [, say] = P.say(s), low = t => nm ? nm + ', ' + t.charAt(0).toLowerCase() + t.slice(1) : t, first = next && (next.items.find(i => !i.done) || next.items[0]);
    const hero = s.daysLeft > 0 ? [A.plural(s.daysLeft, 'day') + ' to the exam', low(s.started ? say : 'We begin at the beginning. ' + say), first && first.url && A.link('Start: ' + (first.s || first.t).replace(/^(.{48}\S*)\s.*$/, '$1 …'), first.url, 'go')]
      : s.daysLeft === 0 ? ['Exam day', low('It starts at 12 p.m. Bring your charged computer, its power cord, pencils or black pens, a ruler, and your calculator. Take the easy points first.'), A.link('Read the trap list once', 'learn.html?lesson=w-traps&s=1', 'go')] : ['The exam is over', low('Well done. The scores come out in July.'), null];
    const due = A.review.due().length, D = S.get('drills', {}), pick = C.drills.filter(d => has('u' + d.t.replace('.', '-')) && (!D[d.id] || D[d.id].m !== 'gold')), drill = pick.length ? pick[A.day() % pick.length] : null;
    const row = l => h('li' + (has(l.id) ? '.done' : ''), h('span.tick', has(l.id) ? A.icon('check') : ''), h('a', { href: l.url }, l.topic && h('b', l.topic), ' ' + l.title), h('span.num', l.mins + ' min'));
    main.replaceChildren(h('div.hero', h('div', h('h1', hero[0]), h('p.lead', hero[1])), hero[2] && h('div.bar', hero[2])), machine(),
      h('div.home2', h('section', h('h2', next ? 'Next session' : 'Everything is done'), next && h('p.quiet', next.w.t + '. About ' + next.m + ' minutes.'), next && h('ul.todo', next.items.map(i => { const l = A.planItem(i, P, draw); l.append(h('span.num', i.m + ' min')); return l; })), h('p', h('a', { href: 'schedule.html' }, 'Full schedule'))),
        h('section', h('h2', 'Five minutes a day'), h('ul.todo', h('li', due ? h('a', { href: 'practice.html?review=1' }, 'Review ' + A.plural(due, 'missed question')) : h('span', 'No missed questions to review today'), h('span.num', due ? Math.max(3, Math.round(due * 1.2)) + ' min' : '')), drill && h('li', h('a', { href: 'practice.html?drill=' + drill.id }, 'Speed drill: ' + drill.name), h('span.num', '5 min'))), h('p', h('a', { href: 'practice.html' }, 'All practice')))),
      h('section.unit', h('h2', 'All lessons'), h('p', 'Every unit begins with a check. You may skip what you already know.'),
        U.map(u => h('details.un', { open: u === Math.min(8, cur) || null }, h('summary', h('b', 'Unit ' + u + ': ' + CO.units[u]), h('span.num', ls(u).filter(l => has(l.id)).length + ' of ' + ls(u).length)), h('div.un-b', h('p', CO.about[u] + ' ', h('span.quiet', CO.weights[u] + ' percent of Section I.')), h('div.bar', A.link('Unit ' + u + ' check', 'practice.html?set=' + u + 'c'), A.link('Unit ' + u + ' at a glance', 'unit.html?u=' + u, 'quiet')), h('ol.les', ls(u).map(row)))))),
      h('section.unit', h('h2', 'Exam workshops'), h('ol.les', C.lessons.filter(l => l.unit === 9).map(row))),
      h('footer.foot', h('a', { href: '../parents.html' }, 'For parents'), [['Official course page', 'https://apcentral.collegeboard.org/courses/ap-physics-1'], ['Course description (PDF)', 'https://apcentral.collegeboard.org/media/pdf/ap-physics-1-course-and-exam-description.pdf'], ['Equation sheet (PDF)', 'https://apcentral.collegeboard.org/media/pdf/ap-physics-1-equations-sheet.pdf'], ['Free textbook (OpenStax)', 'https://openstax.org/details/books/college-physics-ap-courses-2e'], ['Bluebook', 'https://bluebook.collegeboard.org/students']].map(([t, u]) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t)))); A.keepFolds();
  }
  draw();
})(window.APCSA);
