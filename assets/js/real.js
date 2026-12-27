/* real.js - links to the official questions that College Board publishes (nothing is copied here) */
(function (A) {
  'use strict';
  const h = A.h, B = 'https://apcentral.collegeboard.org/media/pdf/';
  const CED = B + 'ap-computer-science-a-course-and-exam-description.pdf#page=';
  const Y = [
    { y: 'Sample', f: '25 points', q: CED + 168, g: CED + 181, more: [], n: ['MessageBuilder: add words to a text', 'CupcakeMachine: a class with a counter', 'ItemInventory: average of some elements', 'Schedule: find the right column'] },
    { y: 2026, f: '25 points', q: B + 'ap26-frq-computer-science-a.pdf', g: B + 'ap26-sg-computer-science-a.pdf', more: [1, 2, 3, 4].map(n => ['student answers ' + n, B + 'ap26-apc-computer-science-a-q' + n + '.pdf']), n: ['Account: String methods and method calls', 'Bottle: a class with state', 'Attendance: compare two lists', 'GameBoard: points for a row'] },
    { y: 2025, f: '36 points', q: B + 'ap25-frq-computer-science-a.pdf', g: B + 'ap25-sg-computer-science-a.pdf', more: [['readers’ report', B + 'ap25-cr-report-computer-science-a.pdf']], n: ['DogWalker: loops and method calls', 'SignedText: a class with Strings', 'Round: build a list of pairs', 'SumOrSameGame: search a grid'] },
    { y: 2024, f: '36 points', q: B + 'ap24-frq-comp-sci-a.pdf', g: B + 'ap24-sg-computer-science-a.pdf', more: [['readers’ report', B + 'ap24-cr-report-computer-science-a.pdf']], n: ['Feeder: simulation with random numbers', 'Scoreboard: a class with turns', 'WordChecker: neighbors in a list', 'GridPath: walk through a grid'] }
  ];
  const a = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
  A.realMcq = () => h('p', h('b', 'Multiple choice. '), 'College Board publishes only the free-response questions of past exams. But its course description has ', a('20 sample questions for Section I', CED + 156), ' and ', a('the key', CED + 177), '. Questions 1 to 8 belong to Units 1 and 2, questions 9 to 12 to Unit 3, questions 13 to 20 to Unit 4.');
  A.realList = () => h('div.tw', h('table.t.real', h('thead', h('tr', ['Year', 'Question 1', 'Question 2', 'Question 3', 'Question 4', 'Official files'].map(x => h('th', x)))), h('tbody', Y.map(r => h('tr', h('th', String(r.y), h('br'), h('small', r.f)), r.n.map(x => { const [n, t] = x.split(': '); return h('td', h('b', n), h('br'), t); }), h('td', a('questions', r.q), h('br'), a('scoring guide', r.g), r.more.length > 1 ? [h('br'), 'student answers ', r.more.map((m, i) => [a(String(i + 1), m[1]), '\u00a0'])] : r.more.map(m => [h('br'), a(...m)])))))));
})(window.APCSA);
