/* Writes content/catalog.js: titles, lengths and links of all lessons, sets, exams, FRQs and drills.
 *   node scripts/build-catalog.cjs          write the file
 *   node scripts/build-catalog.cjs --check  fail if the file is out of date
 */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), A = require('../assets/js/registry.js');
const dir = d => fs.existsSync(path.join(root, 'content', d)) ? fs.readdirSync(path.join(root, 'content', d)).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
const WS = ['w-frq1', 'w-frq2', 'w-frq3', 'w-frq4', 'w-mcq', 'w-traps', 'w-day'];
globalThis.window = globalThis;
require(path.join(root, 'content/kit.js'));
for (const d of ['unit1', 'unit2', 'unit3', 'unit4', 'practice', 'exams', 'frq']) for (const f of dir(d)) require(path.join(root, 'content', d, f));
const more = dir('more').map(f => f.slice(0, -3)); if (more.length !== WS.length || more.some(w => !WS.includes(w))) throw new Error('content/more and the list WS in this script differ');
for (const w of WS) require(path.join(root, 'content/more', w + '.js'));
require(path.join(root, 'content/plan.js'));
/* the first lessons, and an older version of Units 1 and 2, live in the slide player: ids old-..., no topic of their own */
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx); for (const f of ['data.js', 'data-1.js', 'data-2.js', 'data-3.js', 'data-4.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const old = ctx.COURSE_DATA.lessons.filter(l => l.unit < 3).map(l => { const m = /^u(\d)-(\d+)$/.exec(l.id); return { id: (m ? 'old-' : '') + l.id, unit: l.unit, topic: '', title: (m ? m[1] + '.' + m[2] + ' ' : '') + l.title.replace(/ \u2014 /g, ': ').replace(/\u2013/g, ' to '), mins: 60, url: 'lesson.html?id=' + l.id + (m ? '&old=1' : ''), old: 1, kind: l.kind }; });
const cur = Object.values(A.lessons).map(l => ({ id: l.id, unit: /^u/.test(l.id) ? +l.id[1] : 9, topic: /^u/.test(l.id) ? l.topic : '', title: l.title, full: l.full, mins: l.mins, url: 'learn.html?lesson=' + l.id, n: l.scenes.length, half: l.half }));
const lessons = old.concat(cur);
const src = fs.readFileSync(path.join(root, 'assets/js/drills.js'), 'utf8'), drills = [...src.matchAll(/\{ id: '(\w+)', t: '([\d.]+)', par: (\d+), name: '([^']+)'/g)].map(m => ({ id: m[1], t: m[2], par: +m[3], name: m[4] }));
/* what the plan puts after a lesson; `today` = still in the same session */
const flat = A.plan.weeks.flatMap((w, i) => w.s.flatMap((s, j) => s.map(x => ({ x, s: i * 10 + j }))));
const inPlan = id => { const i = flat.findIndex(f => f.x === id); if (i < 0) throw new Error(id + ' is not in content/plan.js'); return i; };
const name = x => {
  if (typeof x === 'object') return { title: x.t, url: x.url || 'schedule.html' };
  const [k, id] = [x.split('-')[0], x.replace(/^\w+?-/, '')], l = lessons.find(z => z.id === x.replace('/1', ''));
  if (l) return { title: (l.topic ? l.topic + ' ' : '') + l.title, url: l.url };
  if (k === 'set') return { title: A.sets[id].title, url: 'practice.html?set=' + id };
  if (k === 'frq') return { title: 'FRQ \u201c' + A.frqs[id].title + '\u201d', url: 'frq.html?q=' + id };
  if (k === 'drill') return { title: 'Speed drill: ' + drills.find(d => d.id === id).name, url: 'practice.html?drill=' + id };
  return { title: 'Mock exam ' + id[0], url: 'exam.html?exam=' + id[0] };
};
for (const s of Object.keys(A.sets)) inPlan('set-' + s);
/* Units 1 and 2 were learned before the plan begins: the next topic follows, and the unit test comes last */
for (const l of cur.filter(l => l.unit < 3)) { const i = cur.indexOf(l), n = cur[i + 1]; l.next = Object.assign(name(n && n.unit === l.unit ? n.id : 'set-' + l.unit + 't'), { today: 1 }); }
for (const l of cur.filter(l => l.unit > 2)) { const i = inPlan(l.id), n = flat[i + 1]; if (n) l.next = Object.assign(name(n.x), n.s === flat[i].s ? { today: 1 } : {}); if (flat.some(f => f.x === l.id + '/1')) l.half = l.half || Math.ceil(l.n / 2); else delete l.half; }
const cat = { lessons, sets: Object.values(A.sets).map(s => ({ id: s.id, unit: s.unit, title: s.title, about: s.about || '', n: s.qs.length, kind: s.kind || '' })), exams: Object.values(A.exams).map(e => ({ id: e.id, title: e.title })), frqs: Object.values(A.frqs).filter(f => !f.exam).sort((a, b) => a.type - b.type || inPlan('frq-' + a.id) - inPlan('frq-' + b.id)).map(f => ({ id: f.id, type: f.type, title: f.title, about: f.about || '' })), drills };
const text = '/* catalog.js - written by scripts/build-catalog.cjs, do not edit by hand */\n(function (A) {\n  A.cat = {\n' + Object.entries(cat).map(([k, v]) => '    ' + k + ': [\n' + v.map(x => '      ' + JSON.stringify(x)).join(',\n') + '\n    ]').join(',\n') + '\n  };\n})(window.APCSA);\n', file = path.join(root, 'content/catalog.js');
if (process.argv.includes('--check')) { if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) { console.log('content/catalog.js is out of date: run node scripts/build-catalog.cjs'); process.exit(1); } console.log('catalog is up to date'); } else { fs.writeFileSync(file, text); console.log(Object.entries(cat).map(([k, v]) => k + ' ' + v.length).join(', ')); }
