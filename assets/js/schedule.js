/* schedule.js - schedule.html: on track or not, the weeks, weeks off, backup */
(function (A) {
  'use strict';
  const h = A.h, P = A.plan, S = A.store, main = document.getElementById('main'); A.frame('schedule.html');
  const long = d => A.fmtDay(d, { month: 'long', day: 'numeric' });
  /* a row of the table of targets, with the last day of the week in which it is due */
  const goal = (id, name, ...r) => { const d = P.when(id); return d === null ? [] : [[long(Math.min(d + 6, P.dayX)) + ', ' + name, ...r]]; };
  /* one bar for the plan, one for you; the phases above it, mock exams with their number */
  function strip(s) {
    const n = s.all.length, x = k => Math.min(1, k / n) * 100, seg = [], months = [];
    s.all.forEach(o => { const l = seg[seg.length - 1]; if (l && l.p === o.w.p && (l.p !== 'mock' || l.w === o.w)) l.n++; else seg.push({ p: o.w.p, w: o.w, n: 1 }); });
    s.all.forEach((o, i) => { const m = A.dayDate(o.day).getMonth(), l = months[months.length - 1]; if (l && l.m === m) return; if (l && i - l.i < n * .05) months.pop(); months.push({ m, i, d: o.day }); });
    const label = g => g.p === 'mock' ? (/\d/.exec(g.w.t) || [''])[0] : g.n > 12 ? P.phases[g.p] : '';
    return h('div.pace', h('div.pace-seg', seg.map(g => h('span.ph-' + g.p, { style: 'flex:' + g.n, title: (g.p === 'mock' ? g.w.t : P.phases[g.p]) + ', ' + A.plural(g.n, 'session') }, label(g)))),
      h('div.pace-l', h('span.pace-n', 'You'), h('div.pace-t', h('i.pfill', { style: 'width:' + x(s.done) + '%' }), h('span.runner', { style: 'left:' + x(s.done) + '%' }, A.creature(A.creatureName(), A.stage())))),
      h('div.pace-l', h('span.pace-n', 'Plan'), h('div.pace-t', h('i.pfill.plan', { style: 'width:' + x(s.due) + '%' }))),
      h('div.pace-m', months.map(m => h('span', { style: 'left:' + x(m.i) + '%' }, A.fmtDay(m.d, { month: 'short' }))), h('span.fin', { style: 'left:100%' }, 'May 12')),
      h('div.pace-k', Object.keys(P.phases).filter(k => k !== 'learn' && seg.some(g => g.p === k)).map(k => h('span', h('i.ph-' + k), k === 'mock' ? 'Mock exams 1 to 4' : P.phases[k]))));
  }
  function draw() {
    const s = P.status(), free = s.weeks.some(w => w.p === 'catch'), [k, text] = P.say(s), off = S.get('weeks-off', []), cur = s.weeks.find(w => s.today >= w.from && s.today < w.from + 7), late = s.eta > P.dayL;
    const facts = [h('li', h('b', s.done + ' of ' + s.all.length), h('span', 'sessions done. The plan says ' + s.due + ' by today.')), h('li', h('b', s.left ? long(s.eta) : 'Done'), h('span', s.left ? 'is when the new topics are finished at ' + (s.today < P.day0 + 10 ? 'four sessions a week' : 'your speed so far') + '. The latest good date is ' + long(P.dayL) + '.' : 'All new topics are finished.')), h('li', h('b', A.plural(Math.max(0, s.daysLeft), 'day')), h('span', 'until the exam on Wednesday, May 12.'))];
    const advice = late ? 'Too slow for the last weeks. Do ' + Math.ceil(s.need) + ' sessions a week until the new topics are finished, or skip the drills and the second practice set of a week.' : s.diff < -3 ? 'Catch up with one extra session a week.' + (free ? ' The free week in March is there for exactly this.' : '') : '';
    main.replaceChildren(h('h1', 'Schedule'), h('p.verdict.' + k, text), strip(s), h('ul.facts', facts), advice ? h('p.note.trap', A.icon('trap'), h('div', advice)) : '', s.lost ? h('p.note.trap', A.icon('trap'), h('div', 'With this many weeks off, ' + A.plural(s.lost, 'week') + ' of the plan no longer fits before the exam.')) : '',
      h('section.unit', h('h2', 'Targets'), A.table([['By', 'Right answers', 'Speed'], ...goal('set-2t', 'tests for Units 1 and 2', '70% in each', 'under 3:00 per question'), ...goal('set-3t', 'Unit 3 test', '70%', 'under 2:45 per question'), ...goal('set-4t', 'Unit 4 test', '75%', 'under 2:30 per question'), ...goal('exam-1/1', 'mock 1', '60 of 100 points', 'all 42 questions and 4 answers finished'), ...goal('exam-2/1', 'mock 2', '70 of 100 points', 'five minutes left to check in each section'), ...goal('exam-3/1', 'mock 3', '76 of 100 points, about AP 5', 'ten minutes left to check in each section')]), h('p.quiet', 'First accuracy, then speed. If a target is missed, repeat the weakest topic before going on' + (free ? ', and use the free week in March' : '') + '. The AP number is an estimate.')),
      h('section.unit', h('h2', 'Week by week'), h('p', 'Four sessions a week, five in the first one, plus five minutes of review every day. A session takes about an hour, and up to 90 minutes from the first mock exam on. It is done when all its parts are done.' + (s.dropped.length ? ' Dropped because of weeks off: ' + s.dropped.join('; ') + '.' : '')), h('ol.weeks', s.weeks.map(w => week(w, cur, off, s)))),
      h('section.unit', h('h2', 'Dates from College Board'), A.table([['When', 'What'], ['Now', 'Is the exam ordered? The regular deadline was November 13. Late orders through the AP coordinator of the school are possible until **March 12** and cost 40 dollars more.'], ['April', 'The AP test preview opens in the Bluebook app. Run it once on the device for the exam.'], ['Wednesday, May 12', 'The exam, in the afternoon session. Bring the charged device, its power cord, a pencil and the College Board password.']]), h('p.quiet', 'Checked in December 2026. The AP coordinator has the last word: ', h('a', { href: 'https://apcentral.collegeboard.org/exam-administration-ordering-scores/exam-dates', target: '_blank', rel: 'noopener' }, 'official exam dates'), '.')),
      h('section.unit', h('h2', 'Name and backup'), h('p', 'Progress is saved in this browser only. Export it before you change the computer or clear the browser.'), h('div.bar', h('label.nm', 'Student name', h('input.ans', { type: 'text', value: A.name(), maxlength: 30, oninput: e => { try { localStorage.setItem('apcsa-student-name', e.target.value); } catch (x) { /* storage blocked */ } } })), A.btn('Export progress', save), h('label.btn', { tabindex: '0' }, 'Import progress', h('input', { type: 'file', accept: '.json', hidden: true, onchange: load })))));
  }
  function week(w, cur, off, s) {
    const dates = A.fmtDay(w.from) + ' to ' + A.fmtDay(Math.min(w.from + 6, P.dayX)), tog = h('button.offb', { type: 'button', onclick: () => { const v = off.includes(w.c) ? off.filter(x => x !== w.c) : off.concat(w.c).sort((a, b) => a - b); S.set('weeks-off', v); draw(); } }, w.off ? 'Work this week' : 'Take this week off');
    if (w.off) return h('li.wk.off', h('div.wk-d', dates), h('div', h('h3', 'Week off')), h('div.wk-r', tog));
    const part = it => h('li' + (it.done ? '.done' : ''),
      it.manual ? h('input', { type: 'checkbox', checked: it.done || null, 'aria-label': it.t, onchange: e => { P.check(it.id, e.target.checked); draw(); } }) : h('span.tick', { role: 'img', 'aria-label': it.done ? 'done' : 'open' }, it.done ? A.icon('check') : ''),
      it.url ? h('a', Object.assign({ href: it.url }, /^http/.test(it.url) ? { target: '_blank', rel: 'noopener' } : {}), it.t) : h('span', it.t));
    const session = x => h('li' + (x.done ? '.done' : '') + (x === s.next ? '.next' : ''), h('span.ses-m', x.m + ' min'), h('ul', x.items.map(part)));
    const n = w.s.filter(x => x.done).length;
    return h('li.wk' + (w === cur ? '.cur' : '') + (n === w.s.length ? '.full' : ''),
      h('div.wk-d', dates, h('span.ph.ph-' + w.p, P.phases[w.p])), h('div', h('h3', w.t), h('ol.ses', w.s.map(session))),
      h('div.wk-r', h('span.num', n + ' of ' + w.s.length), w.p !== 'final' && w.from + 7 > s.today && tog));
  }
  function save() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^apcsa-/.test(k)) o[k] = localStorage.getItem(k); } const u = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })), a = h('a', { href: u, download: 'ap-csa-progress-' + new Date().toISOString().slice(0, 10) + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
  function load(e) { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const o = JSON.parse(t), ks = Object.keys(o).filter(k => /^apcsa-/.test(k) && typeof o[k] === 'string'); if (!ks.length) throw new Error('no progress in this file'); if (!confirm('Replace the progress in this browser with the file?')) return; ks.forEach(k => localStorage.setItem(k, o[k])); draw(); }).catch(() => alert('This file is not an exported progress file.')); }
  draw();
})(window.APCSA);
