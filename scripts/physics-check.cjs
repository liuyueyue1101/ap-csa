/* Checks the content of the physics course without a browser: node scripts/physics-check.cjs [id ...] [-v]
 *
 * Lessons: the scenes must name each of the 293 essential knowledge statements of the official course description.
 * Multiple choice: four different options, a reason for every wrong one, a skill and a topic, the key not clearly the longest option, and the proof v:
 *   v: () => number                 the number of the right option; it must match the key within 4 percent and no other option
 *   v: () => number, as: [4 values] the options are words or formulas, `as` says what each of them means as a number
 *   v: { f: 'sqrt(2*g*h)' }         the options are formulas; only the key has the same value as f
 *   v: 'man'                        a question about an idea. It is answered blind by a second reader instead
 * Free response: points per question as on the exam, a solution for every part, final expressions that can be read.
 * Mock exams: number of questions per unit and skill as in the official weights.
 * All texts: formulas that KaTeX can read, figures that can be drawn and have a description.
 */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), args = process.argv.slice(2), only = args.filter(a => !a.startsWith('-')), verbose = args.includes('-v');
globalThis.window = globalThis; const A = require('../assets/js/registry.js'); globalThis.APCSA = A; const katex = globalThis.katex = require('../assets/vendor/katex/katex.min.js');
for (const f of ['course', 'mathx', 'fig']) require('../physics/js/' + f + '.js'); A.legsOk = () => () => true;
const dir = d => { const p = path.join(root, 'physics/content', d); return fs.existsSync(p) ? fs.readdirSync(p).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(f => path.join(p, f)) : []; };
const ALL = ['unit1', 'unit2', 'unit3', 'unit4', 'unit5', 'unit6', 'unit7', 'unit8', 'more', 'practice', 'exams', 'frq']; ALL.forEach(d => dir(d).forEach(f => require(f)));
let bad = 0; const n = { lessons: 0, questions: 0, proved: 0, ideas: 0, formulas: 0, figures: 0, typed: 0, frqs: 0 }, manual = {}, fail = (id, m) => { if (only.length && !only.some(o => id === o || id.startsWith(o + '#') || id.startsWith(o + '-') || id.startsWith(o + ' '))) return; bad++; console.log('FAIL ' + id + ': ' + m); };

/* the official statements, by learning objective */
const EK = '1.1.A 1 2 3 3.i 3.ii; 1.1.B 1; 1.2.A 1 2; 1.2.B 1 2 3 4 5; 1.3.A 1 2 3 4 4.i 4.ii 4.iii 4.iv; 1.4.A 1; 1.4.B 1 2 2.i 2.ii; 1.5.A 1 2 3; 1.5.B 1 2; 2.1.A 1 2 3 4 5 6; 2.1.B 1 2 3; 2.2.A 1 1.i 1.ii 2; 2.2.B 1 2 3 4; 2.3.A 1 2 3 3.i 3.ii 3.iii 3.iv; 2.4.A 1 2 3 4 5; 2.5.A 1 2 3; 2.6.A 1 1.i 1.ii 1.iii 2 2.i 2.ii 3; 2.6.B 1 2; 2.6.C 1 2 3 4; 2.6.D 1 2 3; 2.7.A 1 1.i 1.ii 2 2.i 2.ii; 2.7.B 1 2 2.i 2.ii 3; 2.8.A 1 2 3; 2.9.A 1 1.i 1.ii 2 2.i 2.ii 2.iii 3 4 5 5.i 5.ii 5.iii; 2.9.B 1; 3.1.A 1 2 3; 3.2.A 1 1.i 1.ii 1.iii 1.iv 1.v 2 3 3.i 3.ii 4 4.i 4.ii 4.iii 5; 3.3.A 1 2 3 4 4.i 4.ii 4.iii 5; 3.4.A 1 2; 3.4.B 1 2 3 4; 3.4.C 1 2 3; 3.5.A 1 2 3 4; 4.1.A 1 2 3 3.i 3.ii 3.iii; 4.2.A 1 2 3 4 5; 4.2.B 1 2 3; 4.3.A 1 1.i 1.ii 2 3 3.i 3.ii 3.iii 4; 4.3.B 1 2 3; 4.4.A 1 2 3 4 5; 5.1.A 1 1.i 1.ii 1.iii 2 3 4 4.i 4.ii; 5.2.A 1 2 3; 5.3.A 1 2; 5.3.B 1 1.i 1.ii 2; 5.4.A 1 2 3; 5.4.B 1 2; 5.5.A 1 1.i 1.ii 1.iii 2; 5.6.A 1 2 3; 6.1.A 1 1.i 1.ii 2 3; 6.2.A 1 2 3; 6.3.A 1 2 2.i 2.ii; 6.3.B 1 2 3; 6.3.C 1 2 2.i 2.ii 3 4; 6.4.A 1 2 2.i 2.ii 2.iii 2.iv; 6.4.B 1 2 3; 6.5.A 1; 6.5.B 1 2; 6.5.C 1 2; 6.6.A 1 2 2.i 2.ii 2.iii 3 3.i 3.ii; 7.1.A 1 2 2.i 2.ii 2.iii; 7.2.A 1 1.i 1.ii; 7.3.A 1 1.i 1.ii 2 3; 7.4.A 1 2 3 4 4.i 4.ii; 8.1.A 1 2 3 4; 8.2.A 1 2 3; 8.2.B 1 2 3; 8.3.A 1 2; 8.3.B 1 2 3; 8.4.A 1 1.i 1.ii 2; 8.4.B 1 2 3'.split('; ').flatMap(x => { const [lo, ...k] = x.split(' '); return k.map(i => lo + '.' + i); });
const TOPICS = { 1: 5, 2: 9, 3: 5, 4: 4, 5: 6, 6: 6, 7: 4, 8: 4 }, isTopic = t => { const [u, k] = String(t).split('.').map(Number); return k >= 1 && k <= TOPICS[u]; };
/* questions out of 42 that the official percentages allow. Practice 1 and skill 3.A are asked in Section II only */
const UNITS = { 1: [4, 6], 2: [8, 10], 3: [8, 10], 4: [4, 6], 5: [4, 6], 6: [2, 3], 7: [2, 3], 8: [4, 6] }, SKILLS = { '2.A': [6, 8], '2.B': [8, 11], '2.C': [4, 6], '2.D': [4, 6], '3.B': [8, 11], '3.C': [2, 4] };
const PTS = { 1: 10, 2: 12, 3: 10, 4: 8 };

/* ---- texts, formulas and figures anywhere in the data ---- */
const LINE = ['c', 'w', 'd', 's', 'a', 'b', 'i', 'p', 'lab', 'ends'];
function texts(id, x, seen) {
  seen = seen || new Set(); if (x === null || x === undefined || typeof x === 'number' || typeof x === 'boolean' || typeof x === 'function') return;
  if (typeof x === 'string') {
    if ((x.replace(/\\\$/g, '').match(/\$/g) || []).length % 2) return fail(id, 'a $ sign is missing in “' + x.slice(0, 80) + '”');
    x.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (m, d, t) => { n.formulas++; try { katex.renderToString(d || t, { throwOnError: true, strict: 'ignore', displayMode: !!d }); } catch (e) { fail(id, 'formula ' + m + ': ' + e.message.slice(0, 120)); } return ''; });
    const plain = x.replace(/\$\$[^$]+\$\$|\$[^$]+\$/g, ' '); if (/[a-z]'[a-z]/i.test(plain)) fail(id, 'straight apostrophe in “' + plain.slice(0, 80) + '”'); if (/\\[a-z]+/i.test(plain) && !/\n/.test(plain)) fail(id, 'TeX outside of a formula in “' + plain.slice(0, 80) + '”'); if (/\b(\w+) \1\b/i.test(plain) && !/\b(that that|had had|second second|1 1|2 2|0 0)\b/i.test(plain)) fail(id, 'a word twice in “' + (/.{0,20}\b(\w+) \1\b.{0,20}/i.exec(plain) || [''])[0] + '”');
    if (/\u0008|\u000c|\u000b|\t/.test(x)) fail(id, 'control character, String.raw is missing in “' + x.slice(0, 60) + '”'); return;
  }
  if (seen.has(x)) return; seen.add(x);
  if (Array.isArray(x)) return x.forEach(y => texts(id, y, seen)); if (typeof x.a === 'string' && Array.isArray(x.vars)) typed(id, x);
  if (x.d && x.w && Array.isArray(x.d) || x.gx && x.gy && !x.sketch && !x.plot || x.fbd || x.bars || x.row) { n.figures++; try { (x.row || [x]).forEach(g => { A.figSvg(g); (g.l || []).forEach(l => Object.keys(l[1] || {}).forEach(k => { if (!LINE.includes(k)) fail(id, 'graph: a line has the unknown option ' + k); })); if (g.d && !g.alt) fail(id, 'a drawing without a description'); }); } catch (e) { fail(id, 'figure: ' + e.message); } return; }
  for (const k of Object.keys(x)) if (!/^(v|as|id|url|sk|t|key|f|x|want|names|vars|keys|ok|set|show|data|a)$/.test(k) || k === 'key' && typeof x[k] === 'string' || k === 't' && typeof x[k] === 'string') texts(id, x[k], seen);
}

/* a formula must also be read when it is typed with the letters of the on-screen keys (μk, ρL, ω0), with and without signs between them */
function typed(id, x) {
  n.typed++; try { const t = x.a.replace(/[a-zA-Z_]\w*/g, w => x.vars.includes(w) ? A.typed(w) : w), row = x.vars.map(A.typed).join('');
    if (!A.same(x.a, A.expr(t, x.vars), x.vars)) fail(id, t + ' is read as a different formula'); if (A.expr(row, x.vars).vars.slice().sort().join() !== x.vars.slice().sort().join()) fail(id, 'the letters ' + row + ' are not read one by one');
  } catch (e) { fail(id, 'typed with the on-screen keys: ' + e.message); }
}

/* ---- multiple choice ---- */
const len = s => String(s).replace(/\$[^$]*\$/g, m => m.replace(/\\(dfrac|frac|text|sqrt|tfrac|left|right|cdot|times|,|;)|[{}$\\]/g, '')).length, near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-12);
const lead = (list, i) => { const m = list.map(A.numUnit), z = m[i]; return z ? z[0] : NaN; };
function mcq(q, where) {
  const id = q.id; n.questions++; if (!Array.isArray(q.o) || q.o.length !== 4) return fail(id, 'needs four options');
  const keys = q.o.map(x => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim() : JSON.stringify(x, (k, y) => typeof y === 'function' ? [.13, .71, 1.37, 2.9].map(z => y(z)) : y)); if (new Set(keys).size < 4) fail(id, 'two options are equal'); if (!q.why) fail(id, 'no explanation'); if (!Array.isArray(q.no) || q.no.length !== 3 || q.no.some(x => !x)) fail(id, 'needs a reason for each of the three wrong options');
  if (!isTopic(q.t)) fail(id, 'unknown topic ' + q.t); if (!/^(1\.[ABC]|2\.[ABCD]|3\.[ABC])$/.test(q.sk || '')) fail(id, 'unknown skill ' + q.sk); if (q.cols && q.o.some(x => x.split(' | ').length !== q.cols.length)) fail(id, 'an option does not fit the columns');
  const say = [q.why].concat(q.no || []).join(' '); if (/\b(first|second|third|last|fourth) (option|answer|choice)\b|\b(option|answer|choice) [A-D]\b/i.test(say)) fail(id, 'an explanation refers to the position of an option');
  if (q.o.every(x => typeof x === 'string')) {
    const L = q.o.map(len), rest = Math.max(...L.slice(1)); if (L[0] > 24 && L[0] > rest * 1.25) fail(id, 'the key is clearly the longest option (' + L[0] + ' against ' + rest + ' characters)'); if (rest > 40 && L[0] * 1.6 < Math.min(...L.slice(1))) fail(id, 'the key is clearly the shortest option');
    const num = q.o.map(A.numUnit), k = num.filter(Boolean).length; if (k > 0 && k < 4 && !q.cols && q.o.every(x => x.length < 26) && !q.o.some(x => /\$|[a-z]{4,}/i.test(x))) fail(id, 'some options are numbers with a unit and some are not: ' + q.o.join(' / '));
  }
  if (q.v === 'man') { n.ideas++; (manual[where] = manual[where] || []).push(id); return; }
  if (typeof q.v === 'function') {
    let x; try { x = q.v(10); } catch (e) { return fail(id, 'proof: ' + e.message); } if (typeof x !== 'number' || !isFinite(x)) return fail(id, 'the proof gives no number: ' + x);
    const as = q.as || (A.optNums(q.o) || q.o.map((_, i) => lead(q.o, i))); if (as.length !== 4 || as.some(y => typeof y !== 'number' || Number.isNaN(y))) return fail(id, 'the options are no numbers, `as` is missing');
    const tol = q.tol || .04; if (!near(x, as[0], tol)) return fail(id, 'the proof gives ' + x + ', the key says ' + as[0]); for (let i = 1; i < 4; i++) if (near(x, as[i], tol)) fail(id, 'a wrong option also fits the proof: ' + JSON.stringify(q.o[i])); n.proved++; return;
  }
  if (q.v && q.v.f) {
    const e = q.o.map(x => { try { return A.expr(String(x).replace(/^\$/, '\\,').replace(/\$$/, '')); } catch (err) { return null; } }); if (e.some(x => !x)) return fail(id, 'an option is no formula that can be read: ' + q.o[e.findIndex(x => !x)]);
    if (!A.same(q.v.f, e[0])) return fail(id, 'the key is not ' + q.v.f); for (let i = 1; i < 4; i++) if (A.same(q.v.f, e[i])) fail(id, 'a wrong option is the same formula: ' + q.o[i]); n.proved++; return;
  }
  fail(id, 'no proof v');
}

/* ---- lessons ---- */
const taught = new Set(), stems = new Map(), once = (id, s) => { const k = String(s).replace(/\s+/g, ' ').trim().toLowerCase(); if (k.length < 60) return; if (stems.has(k)) fail(id, 'same question text as ' + stems.get(k)); stems.set(k, id); };
for (const l of Object.values(A.lessons)) {
  n.lessons++; const u = /^u(\d)-(\d+)$/.exec(l.id); if (u && l.topic !== u[1] + '.' + u[2]) fail(l.id, 'topic ' + l.topic); if (u && (!l.full || !l.goal || !l.sum || !l.recap || !l.home)) fail(l.id, 'title, goal, summary, recap or task is missing');
  l.scenes.forEach((s, i) => { if (i && !s.h) fail(l.id, 'scene ' + (i + 1) + ' has no title'); (s.ek || []).forEach(e => { if (!EK.includes(e)) fail(l.id, e + ' is not an official statement'); taught.add(e); if (u && !e.startsWith(l.topic + '.')) fail(l.id, e + ' belongs to another topic'); }); });
  texts(l.id, [l.title, l.full, l.goal, l.art, l.scenes, l.sum, l.recap, l.home]); A.lessonQuestions(l).forEach(q => { mcq(q, l.id); once(q.id, q.ask); });
}
if (!only.length) for (const e of EK) if (!taught.has(e)) fail(e, 'no scene teaches this statement');

/* ---- sets and exams ---- */
/* where the right answers stand when the set is opened; `mix` in the set changes the shuffle (scripts/physics-mix.cjs finds a good one) */
const spread = (id, qs, seeds) => seeds.map(seed => { const p = qs.map(q => q.o && q.o.length === 4 ? A.optionOrder(q, seed).indexOf(A.rightIndex(q)) : 0), c = [0, 1, 2, 3].map(k => p.filter(x => x === k).length); if (Math.max(...c) > Math.ceil(qs.length * .4) || Math.min(...c) < Math.floor(qs.length * .1) || /(\d)\1{3}/.test(p.join(''))) fail(id, 'the right answers are not spread well: ' + p.map(x => 'ABCD'[x]).join('')); return c.join('/'); }).join(' ');
for (const s of Object.values(A.sets)) {
  texts(s.id, [s.title, s.about]); s.qs.forEach(q => { texts(q.id, q); mcq(q, s.id); once(q.id, q.q); if (s.unit && !String(q.t).startsWith(s.unit + '.')) fail(q.id, 'topic ' + q.t + ' in a set for Unit ' + s.unit); });
  if (s.kind === 'check') { const c = {}; s.qs.forEach(q => { c[q.t] = (c[q.t] || 0) + 1; }); for (let k = 1; k <= TOPICS[s.unit]; k++) if (c[s.unit + '.' + k] !== 2) fail(s.id, 'a unit check has two questions for each topic, ' + s.unit + '.' + k + ' has ' + (c[s.unit + '.' + k] || 0)); }
  if (verbose) console.log(s.id, s.qs.length + ' questions, key A/B/C/D ' + spread(s.id, s.qs, ['', '0']), s.qs.filter(q => q.v === 'man').length + ' about ideas'); else spread(s.id, s.qs, ['', '0']);
}
/* the final expression or value of a part must be the same in the guide, in the solution and in the check of the page */
function proofFrq(f, p) {
  const id = f.id + ' part ' + p.p, x = p.x, tex = b => [].concat(b).map(z => typeof z === 'string' ? z : '').join(' ').split('$').filter((z, i) => i % 2 || /=/.test(z)), end = t => { const l = t.split(/\\Rightarrow|\\quad/).map(z => z.trim()).filter(Boolean); return l[l.length - 1]; }, rhs = t => { const e = end(t).split(/=|\\approx/); return e.length > 1 ? e[e.length - 1] : null; };
  try {
    if (x.a) {
      typed(id, x); const g = p.r[p.r.length - 1].split('$').filter((z, i) => i % 2).map(rhs).filter(Boolean)[0]; if (!g || !A.same(x.a, A.expr(g, x.vars))) fail(id, 'the last point of the guide shows ' + g + ', the page checks ' + x.a);
      const s = JSON.stringify(p.s) && [].concat(p.s).filter(z => typeof z === 'string').join(' ').split('$$').filter((z, i) => i % 2).map(rhs).filter(Boolean), ok = s.some(z => { try { return A.same(x.a, A.expr(z, x.vars)); } catch (e) { return false; } }); if (!ok) fail(id, 'no formula of the solution is the same as ' + x.a);
    } else {
      const v = x.v(A); if (!(v >= x.lo && v <= x.hi) || (x.hi - x.lo) / v > .2 || (x.hi - x.lo) / v < .08) fail(id, 'the line gives ' + v + ', the range is ' + x.lo + ' to ' + x.hi); const t = p.r.join(' '); if (!t.includes(String(x.lo)) || !t.includes(String(x.hi)) || !x.unit) fail(id, 'the guide does not show the range or the unit');
    }
    n.proved++;
  } catch (e) { fail(id, e.message); }
}
function frq(f) {
  n.frqs++; const pts = f.parts.reduce((a, p) => a + p.r.length, 0); if (pts !== PTS[f.type]) fail(f.id, 'has ' + pts + ' points, the exam has ' + PTS[f.type]); if (!f.about || !f.title || !(f.topics || []).every(isTopic)) fail(f.id, 'title, text for the list or topics are missing');
  texts(f.id, [f.title, f.about, f.b, f.parts.map(p => [p.q, p.r, p.s, p.paper]), f.slips]); f.parts.forEach(p => { if (!p.p || !p.q || !p.s || !p.r.length) fail(f.id, 'part ' + p.p + ' needs a question, points and a solution'); if (p.x) proofFrq(f, p); }); if (!(f.slips || []).length) fail(f.id, 'no list of slips');
}
Object.values(A.frqs).forEach(frq);
for (const e of Object.values(A.exams)) {
  if (e.mcq.length !== 42) fail('exam ' + e.id, e.mcq.length + ' questions instead of 42'); e.mcq.forEach(q => { texts(q.id, q); mcq(q, 'exam ' + e.id); once(q.id, q.q + JSON.stringify(q.fig || '')); }); const c = spread(e.id, e.mcq, [e.id]);
  const count = (f, w, name) => { const o = {}; for (const [k, [lo, hi]] of Object.entries(w)) { const c = e.mcq.filter(q => f(q) === k).length; o[k] = c; if (c < lo || c > hi) fail('exam ' + e.id, name + ' ' + k + ' has ' + c + ' questions, allowed are ' + lo + ' to ' + hi); } return Object.entries(o).map(x => x.join(':')).join(' '); };
  const a = count(q => String(q.t)[0], UNITS, 'unit'), b = count(q => q.sk, SKILLS, 'skill'); if (verbose) console.log('exam ' + e.id, 'units ' + a, 'skills ' + b, 'key ' + c);
  if (e.frq.length !== 4 || e.frq.some((f, i) => !A.frqs[f] || A.frqs[f].type !== i + 1)) fail('exam ' + e.id, 'needs one free-response question of each type');
}
/* ---- speed drills: 200 random items each ---- */
const dr = path.join(root, 'physics/js/drills.js'); if (fs.existsSync(dr) && !only.length) { require(dr); for (const d of A.drills) { const r = A.rng(A.hash(d.id)), seen = new Set(); if (!isTopic(d.t) || !d.par || !d.name) fail('drill ' + d.id, 'topic, name or par time is missing'); for (let i = 0; i < 200; i++) { let x; try { x = A.drillItem(d, r); } catch (e) { fail('drill ' + d.id, e.message); break; } seen.add(x.ask + (x.fig ? JSON.stringify(x.fig.l) : '')); const s = x.ask + ' ' + x.shown + ' ' + (x.why || ''); if (/undefined|NaN|Infinity|–$/.test(s) || !x.ok(x.answer) || !x.ok(x.answer + ' ' + (x.unit || '')) || x.ok('0') && x.answer !== '0' || x.ok('')) { fail('drill ' + d.id, 'bad item: ' + s); break; } if (i < 40) texts('drill ' + d.id, [x.ask, x.why, x.shown, x.fig]); } if (seen.size < 25) fail('drill ' + d.id, 'only ' + seen.size + ' different items'); } }
/* ---- plan: everything has its place ---- */
const plan = path.join(root, 'physics/content/plan.js'); if (fs.existsSync(plan) && !only.length) { require(plan); const flat = A.plan.weeks.flatMap(w => w.s.flat()), inPlan = id => flat.includes(id) || flat.some(x => typeof x === 'object' && (x.has || []).includes(id)); Object.keys(A.lessons).forEach(i => inPlan(i) || fail(i, 'is not in the plan')); Object.keys(A.sets).forEach(i => inPlan('set-' + i) || fail('set ' + i, 'is not in the plan')); Object.values(A.frqs).filter(f => !f.exam).forEach(f => inPlan('frq-' + f.id) || fail('frq ' + f.id, 'is not in the plan'));
  /* the schedule: whatever weeks are taken off, every week is planned once, dropped or reported as lost, in the right order, with the exam week at the end */
  let off = []; A.store = { get: (k, d) => d }; A.makeStore = () => ({ get: (k, d) => k === 'weeks-off' ? off : d }); A.makeProgress = () => ({ has: () => false }); require('../physics/content/catalog.js'); require('../assets/js/plan.js');
  const P = A.plan, all = P.weeks.length, tries = [[]]; P.weeks.forEach((w, i) => { if (w.d && (w.d.length !== w.s.length || w.d.some((x, j) => x < 0 || x > 6 || x < w.d[j - 1]))) fail('plan', 'week ' + i + ': the days do not fit the sessions'); }); if (P.day0 + (all - 1) * 7 > P.dayX || P.day0 + all * 7 <= P.dayX) fail('plan', 'the exam is not in the last week');
  for (let a = 0; a < all - 1; a++) { for (let b = a; b < all - 1; b++) tries.push(a === b ? [a] : [a, b]); for (let k = 3; k < 9 && a + k < all; k++) tries.push([...Array(k)].map((x, i) => a + i)); }
  for (off of tries) { const b = P.build(), got = b.weeks.filter(w => !w.off).map(w => w.n), say = m => fail('plan', m + ' with weeks off ' + JSON.stringify(off)); if (got.some((x, i) => i && x <= got[i - 1]) || got[got.length - 1] !== all - 1) say('wrong order'); if (got.length + b.dropped.length + b.lost !== all) say('a week is missing'); if (P.weeks.some((w, i) => w.p === 'learn' && !got.includes(i)) && !b.lost) say('new topics are dropped'); if (b.lost && b.weeks.some(w => !w.off && P.flex.includes(w.n) && w.c > Math.max(...off))) say('a week is lost, but a flexible one is left'); if (b.lost > off.length) say('too many lost weeks'); }
  n.schedules = tries.length; off = []; const heavy = P.build().weeks.flatMap(w => w.s.map((s, j) => [s.m, w.n, j])).filter(x => x[0] > 95); if (heavy.length) fail('plan', 'sessions of more than 95 minutes: ' + JSON.stringify(heavy));
}
if (verbose) console.log('questions about ideas:', Object.entries(manual).map(([k, v]) => k + ' ' + v.length).join(', '));
console.log(Object.entries(n).map(([k, v]) => k + ' ' + v).join(', ') + ', statements ' + EK.filter(e => taught.has(e)).length + ' of ' + EK.length); console.log(bad ? bad + ' problems' : 'all good'); process.exit(bad ? 1 : 0);
