/* schedule.js - schedule.html of both courses: on track or not, the weeks, weeks off, backup. All texts about the course come from its plan.js */
(function (A) {
  'use strict';
  const h = A.h, P = A.plan, CO = A.course, main = document.getElementById('main'), PRE = /^(apcsa|apphys)-/, phys = CO.id === 'phys'; A.frame('schedule.html');
  const long = d => A.fmtDay(d, { month: 'long', day: 'numeric' }), html = (t, s) => h(t, { html: A.inline(s) });
  /* a row of the table of targets, with the last day of the week in which it is due */
  const goal = ([id, name, ...r]) => { const d = P.when(id); return d === null ? [] : [[long(Math.min(d + 6, P.dayX)) + ', ' + name, ...r]]; };
  const mockNo = t => (/mock exam (\d)/i.exec(t) || ['', ''])[1];
  /* one bar for the plan, one for you; the phases above it, mock exams with their number */
  function strip(s) {
    const n = s.all.length, x = k => Math.min(1, k / n) * 100, seg = [], months = [];
    s.all.forEach(o => { const l = seg[seg.length - 1]; if (l && l.p === o.w.p && (l.p !== 'mock' || l.w === o.w)) l.n++; else seg.push({ p: o.w.p, w: o.w, n: 1 }); });
    s.all.forEach((o, i) => { const m = A.dayDate(o.day).getMonth(), l = months[months.length - 1]; if (l && l.m === m) return; if (l && i - l.i < n * .05) months.pop(); months.push({ m, i, d: o.day }); });
    const label = g => g.p === 'mock' ? mockNo(g.w.t) : g.n > 12 ? P.phases[g.p] : '';
    return h('div.pace', h('div.pace-seg', seg.map(g => h('span.ph-' + g.p, { style: 'flex:' + g.n, title: (g.p === 'mock' ? g.w.t : P.phases[g.p]) + ', ' + A.plural(g.n, 'session') }, label(g)))),
      h('div.pace-l', h('span.pace-n', 'You'), h('div.pace-t', h('i.pfill', { style: 'width:' + x(s.done) + '%' }), h('span.runner' + (phys ? '.ball' : ''), { style: 'left:' + x(s.done) + '%' }, phys ? null : A.creature(A.creatureName(), A.stage())))),
      h('div.pace-l', h('span.pace-n', 'Plan'), h('div.pace-t', h('i.pfill.plan', { style: 'width:' + x(s.due) + '%' }))),
      h('div.pace-m', months.map(m => h('span', { style: 'left:' + x(m.i) + '%' }, A.fmtDay(m.d, { month: 'short' }))), h('span.fin', { style: 'left:100%' }, CO.short)),
      h('div.pace-k', Object.keys(P.phases).filter(k => k !== 'learn' && seg.some(g => g.p === k)).map(k => h('span', h('i.ph-' + k), k === 'mock' ? 'Mock exams' : P.phases[k]))));
  }
  function draw() {
    const s = P.status(), free = P.free && s.weeks.some(w => w.p === 'catch'), [k, text] = P.say(s), off = P.off(), cur = s.weeks.find(w => s.today >= w.from && s.today < w.from + 7), late = s.left > 0 && s.eta > P.dayL;
    const facts = [h('li', h('b', s.done + ' of ' + s.all.length), h('span', 'sessions done. The plan says ' + s.due + ' by today.')), h('li', h('b', s.left ? long(s.eta) : 'Done'), h('span', s.left ? 'is when you will finish the new topics at ' + (s.today < P.day0 + 10 ? 'four sessions a week' : 'your speed so far') + '. The latest good date is ' + long(P.dayL) + '.' : 'All new topics are finished.')), h('li', h('b', A.plural(Math.max(0, s.daysLeft), 'day')), h('span', 'until the exam on ' + CO.day + '.'))];
    const advice = late ? 'That is too late for the final weeks. ' + (s.need > 8 ? 'Until you have caught up, do only the lessons and the unit tests.' : `Do ${Math.ceil(s.need)} sessions a week until you have finished the new topics, or skip the drills and the second practice set of a week.`) : s.diff < -3 && !s.left ? 'Do the mock exams and the official questions first. If you run out of time for the rest, leave it out.' : s.diff < -3 ? 'Catch up with one extra session a week.' + (free ? ' ' + P.free.charAt(0).toUpperCase() + P.free.slice(1) + ' is there for exactly this.' : '') : '';
    main.replaceChildren(h('h1', 'Schedule'), h('p.verdict.' + k, text), strip(s), h('ul.facts', facts), advice ? h('p.note.trap', A.icon('trap'), h('div', advice)) : '', s.lost ? h('p.note.trap', A.icon('trap'), h('div', 'With this many weeks off, the plan is ' + A.plural(s.lost, 'week') + ' too long.')) : '',
      h('p', 'There are two schedules, one for each exam, and their weeks line up. The other one is the ', phys ? h('a', { href: '../schedule.html' }, 'AP CSA schedule') : h('a', { href: 'physics/schedule.html' }, 'AP Physics 1 schedule'), '. The page ', h('a', { href: CO.hub }, 'Today'), ' shows the next session of both.'),
      h('section.unit', h('h2', 'Targets'), A.table([['By', 'Right answers', 'Speed'], ...P.goals.flatMap(goal)]), h('p.quiet', 'First accuracy, then speed. If a target is missed, repeat the weakest topic before going on' + (free ? ', and use ' + P.free : '') + '. The AP number is an estimate.')),
      h('section.unit', h('h2', 'Week by week'), h('div', html('p', P.rhythm + ' Add five minutes of review every day. A session is done when all its parts are done.' + (s.dropped.length ? ' Dropped because of weeks off: ' + s.dropped.join('; ') + '.' : ''))), h('ol.weeks', s.weeks.map(w => week(w, cur, off, s)))),
      h('section.unit', h('h2', 'Dates from College Board'), A.table([['When', 'What'], ...P.dates]), h('p.quiet', 'Checked in December 2026. The AP coordinator has the last word: ', h('a', { href: 'https://apcentral.collegeboard.org/exam-administration-ordering-scores/exam-dates', target: '_blank', rel: 'noopener' }, 'official exam dates'), '.')),
      h('section.unit', h('h2', 'Name and backup'), h('p', 'Progress is saved in this browser only. Export it before you switch computers or clear your browser data. The file holds the progress of both courses.'), h('div.bar', h('label.nm', 'Student name', h('input.ans', { type: 'text', value: A.name(), maxlength: 30, oninput: e => { try { localStorage.setItem('apcsa-student-name', e.target.value); } catch (x) { /* storage blocked */ } } })), A.btn('Export progress', save), h('label.btn', { tabindex: '0' }, 'Import progress', h('input', { type: 'file', accept: '.json', hidden: true, onchange: load })))));
  }
  function week(w, cur, off, s) {
    const dates = A.fmtDay(w.from) + ' to ' + A.fmtDay(Math.min(w.from + 6, P.dayX)), tog = h('button.offb', { type: 'button', title: 'In both courses', onclick: () => { P.setOff(off.includes(w.c) ? off.filter(x => x !== w.c) : off.concat(w.c).sort((a, b) => a - b)); draw(); } }, w.off ? 'Work this week' : 'Take this week off');
    if (w.off) return h('li.wk.off', h('div.wk-d', dates), h('div', h('h3', 'Week off'), h('p', 'In both courses.')), h('div.wk-r', tog));
    const session = x => h('li' + (x.done ? '.done' : '') + (x === s.next ? '.next' : ''), h('span.ses-m', w.d && h('b', A.fmtDay(x.day, { weekday: 'short' })), x.m + ' min'), h('ul', x.items.map(it => A.planItem(it, P, draw))));
    const n = w.s.filter(x => x.done).length;
    return h('li.wk' + (w === cur ? '.cur' : '') + (n === w.s.length ? '.full' : ''),
      h('div.wk-d', dates, h('span.ph.ph-' + w.p, P.phases[w.p])), h('div', h('h3', w.t), h('ol.ses', w.s.map(session))),
      h('div.wk-r', h('span.num', n + ' of ' + w.s.length), w.p !== 'final' && w.from + 7 > s.today && tog));
  }
  function save() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (PRE.test(k)) o[k] = localStorage.getItem(k); } const u = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })), a = h('a', { href: u, download: 'ap-progress-' + new Date().toISOString().slice(0, 10) + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
  function load(e) { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const o = JSON.parse(t), ks = Object.keys(o).filter(k => PRE.test(k) && typeof o[k] === 'string'); if (!ks.length) throw new Error('no progress in this file'); if (!confirm('Replace the progress in this browser with the progress from the file?')) return; ks.forEach(k => localStorage.setItem(k, o[k])); draw(); }).catch(() => alert('This file is not an exported progress file.')); }
  draw();
})(window.APCSA);
