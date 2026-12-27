/* Writes physics/content/catalog.js: titles, lengths and links of all lessons, sets, exams, free-response questions and drills.
 *   node scripts/physics-catalog.cjs          write the file
 *   node scripts/physics-catalog.cjs --check  fail if the file is out of date
 */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../physics'); globalThis.window = globalThis; const A = require('../assets/js/registry.js'); globalThis.APCSA = A;
for (const f of ['course', 'mathx', 'fig']) require('../physics/js/' + f + '.js'); A.legsOk = () => () => true;
const dir = d => fs.existsSync(path.join(root, 'content', d)) ? fs.readdirSync(path.join(root, 'content', d)).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
for (const d of ['unit1', 'unit2', 'unit3', 'unit4', 'unit5', 'unit6', 'unit7', 'unit8', 'more', 'practice', 'exams', 'frq']) for (const f of dir(d)) require(path.join(root, 'content', d, f));
const WS = ['w-mr', 'w-tbr', 'w-lab', 'w-qqt', 'w-mcq', 'w-traps', 'w-day'], KIND = { check: 0, '': 1, test: 2 };
const plan = path.join(root, 'content/plan.js'); if (fs.existsSync(plan)) require(plan); const flat = A.plan ? A.plan.weeks.flatMap((w, i) => w.s.flatMap((s, j) => s.map(x => ({ x, s: i * 10 + j })))) : [];
const drillFile = path.join(root, 'js/drills.js'); if (fs.existsSync(drillFile)) require(drillFile); const drills = (A.drills || []).map(d => ({ id: d.id, t: d.t, par: d.par, name: d.name }));
const lessons = Object.values(A.lessons).sort((a, b) => /^w/.test(a.id) - /^w/.test(b.id) || (/^w/.test(a.id) ? WS.indexOf(a.id) - WS.indexOf(b.id) : a.id.localeCompare(b.id, 'en', { numeric: true }))).map(l => ({ id: l.id, unit: /^u/.test(l.id) ? +l.id[1] : 9, topic: /^u/.test(l.id) ? l.topic : '', title: l.title, full: l.full, mins: l.mins, url: 'learn.html?lesson=' + l.id, n: l.scenes.length, half: l.half }));
const name = x => {
  if (typeof x === 'object') return { title: x.t, url: x.url || 'schedule.html' }; const [k, id] = [x.split('-')[0], x.replace(/^\w+?-/, '')], l = lessons.find(z => z.id === x.replace('/1', ''));
  if (l) return { title: (l.topic ? l.topic + ' ' : '') + l.title, url: l.url }; if (k === 'set') return { title: A.sets[id].title, url: 'practice.html?set=' + id }; if (k === 'frq') return { title: 'FRQ \u201c' + A.frqs[id].title + '\u201d', url: 'frq.html?q=' + id };
  if (k === 'drill') return { title: 'Speed drill: ' + drills.find(d => d.id === id).name, url: 'practice.html?drill=' + id }; return { title: 'Mock exam ' + id[0], url: 'exam.html?exam=' + id[0] };
};
for (const l of lessons) { const i = flat.findIndex(f => f.x === l.id), n = flat[i + 1]; if (i >= 0 && n) l.next = Object.assign(name(n.x), n.s === flat[i].s ? { today: 1 } : {}); if (!flat.some(f => f.x === l.id + '/1')) delete l.half; }
const order = id => { const i = flat.findIndex(f => f.x === id); return i < 0 ? 1e6 : i; };
const cat = { lessons, sets: Object.values(A.sets).sort((a, b) => a.unit - b.unit || KIND[a.kind || ''] - KIND[b.kind || ''] || a.id.localeCompare(b.id)).map(s => ({ id: s.id, unit: s.unit, title: s.title, about: s.about || '', n: s.qs.length, kind: s.kind || '' })), exams: Object.values(A.exams).map(e => ({ id: e.id, title: e.title })), frqs: Object.values(A.frqs).filter(f => !f.exam).sort((a, b) => a.type - b.type || order('frq-' + a.id) - order('frq-' + b.id)).map(f => ({ id: f.id, type: f.type, title: f.title, about: f.about || '', topics: f.topics, mins: f.mins })), drills };
const text = '/* catalog.js - written by scripts/physics-catalog.cjs, do not edit by hand */\n(function (A) {\n  A.cat = {\n' + Object.entries(cat).map(([k, v]) => '    ' + k + ': [\n' + v.map(x => '      ' + JSON.stringify(x)).join(',\n') + '\n    ]').join(',\n') + '\n  };\n})(window.APCSA);\n', file = path.join(root, 'content/catalog.js');
if (process.argv.includes('--check')) { if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) { console.log('physics/content/catalog.js is out of date: run node scripts/physics-catalog.cjs'); process.exit(1); } console.log('physics catalog is up to date'); } else { fs.writeFileSync(file, text); console.log(Object.entries(cat).map(([k, v]) => k + ' ' + v.length).join(', ')); }
