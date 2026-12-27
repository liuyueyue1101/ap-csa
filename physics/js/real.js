/* real.js - links to the official questions that College Board publishes (nothing is copied here) */
(function (A) {
  'use strict';
  const h = A.h, B = 'https://apcentral.collegeboard.org/media/pdf/', CED = B + 'ap-physics-1-course-and-exam-description.pdf#page=', a = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
  const Y = [
    { y: 'Sample', f: 'in the course description', q: CED + 193, g: CED + 203, more: [], n: ['Disk and ice block: which one is down first', 'Block on a spring: bars, graphs, forces', 'Density of a liquid, then water from a hole', 'Two blocks stick together: words and formula'] },
    { y: 2026, f: '40 points', q: B + 'ap26-frq-physics-1.pdf', g: B + 'ap26-sg-physics-1.pdf', more: [1, 2, 3, 4].map(n => ['student answers ' + n, B + 'ap26-apc-physics-1-q' + n + '.pdf']), n: ['Fountain: fluids and projectiles', 'Two disks: momentum in two dimensions', 'Friction: two experiments, one graph', 'Two toys on strings: circles'] },
    { y: 2025, f: '40 points', q: B + 'ap25-frq-physics-1.pdf', g: B + 'ap25-sg-physics-1.pdf', more: [1, 2, 3, 4].map(n => ['student answers ' + n, B + 'ap25-apc-physics-1-q' + n + '.pdf']), r: B + 'ap25-cr-report-physics-1.pdf', n: ['Cart and block: momentum and energy', 'Ramp and spring: energy bars and graphs', 'Meterstick: torques in balance', 'Block in water: fresh or salt'] }
  ];
  A.REAL = { eq: B + 'ap-physics-1-equations-sheet.pdf', ced: B + 'ap-physics-1-course-and-exam-description.pdf', clar: B + 'ap-physics-1-course-and-exam-description-clarifications.pdf', mcq: CED + 183, key: CED + 201, frq: Object.fromEntries(Y.map(r => [r.y, r.q])), sg: Object.fromEntries(Y.map(r => [r.y, r.g])) };
  A.realMcq = () => h('p', h('b', 'Multiple choice. '), 'College Board publishes only the free-response questions of past exams. But its course description has ', a('15 sample questions for Section I', A.REAL.mcq), ' and ', a('the key with the skills', A.REAL.key), '.');
  A.realList = () => h('div.tw', h('table.t.real', h('thead', h('tr', ['Year', 'Question 1', 'Question 2', 'Question 3', 'Question 4', 'Official files'].map(x => h('th', x)))), h('tbody', Y.map(r => h('tr', h('th', String(r.y), h('br'), h('small', r.f)), r.n.map(x => { const [n, t] = x.split(': '); return h('td', h('b', n), t && [h('br'), t]); }), h('td', a('questions', r.q), h('br'), a('scoring guide', r.g), r.r && [h('br'), a('readers’ report', r.r)], r.more.length ? [h('br'), 'student answers ', r.more.map((m, i) => [a(String(i + 1), m[1]), '\u00a0'])] : null))))));
})(window.APCSA);
