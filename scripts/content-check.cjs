/* Checks every lesson, practice set, mock exam and FRQ by running the code in it.
 *   node scripts/content-check.cjs [id ...] [--jdk] [-v]
 * --jdk repeats every program with a real JDK and compares the results.
 *
 * Multiple-choice keys are proved according to v:
 *   'out'            run code (after pre); the printed text must equal the key and no other option
 *   'ce' / 'rt'      code must fail to compile / must throw. If the key names an exception it must be that one
 *   {rt: text}       code must throw, and it must have printed exactly this text before
 *   {e: stmts}       run code + stmts; printed text must equal the key and no other option. More fields:
 *                    line: n (only the nth printed line), count: 'x' (how often x is printed),
 *                    head: 1 (the key begins with the printed text and goes on with a reason)
 *   {x: text, w}     replace the missing part with each option, append w; only the key prints x
 *   {p: 1, w}        same, but only the key compiles and runs
 *   {eq: expr, vars} boolean equivalence over all values of vars; only the key matches
 *   {each: stmts, x} run code + stmts with # replaced by each option (or by by[i]); only the key prints x. Without x: the output of
 *                    the code itself. stops: 1 instead of x: only the key throws
 *   {same: [4 expressions], is: expr, in}
 *                    the meaning of each option as an expression (null: cannot be written as one); only the one of the key has the
 *                    same value as is for all inputs. in: list of statements or 'int a: 1 2 3; int b: 4 5' for all combinations.
 *                    same: 1 means that the options are expressions themselves
 *   {mod: [4 lists old, new, ...], w, x}
 *                    each option is a change of the code; only the key prints x, and the code without a change does not
 *   {s: 'ce' | 'rt', type}
 *                    each option is a piece of code; only the key does not compile / throws (an exception of this type)
 *   {rnd: 'low high n'}
 *                    each option is a random expression; only the key produces exactly n different values from low to high
 *                    (rnd: [4 texts], is: expr if the options describe the values)
 *   For all of these: own: 1 (leave out pre), b (code to put in front), help (code to put behind), code (use this instead of the code of the question),
 *   sub: [old, new] (change the code first), lib: 1 (the standard algorithms in LIB below can be used)
 *   'man'            concept question, checked by hand
 *
 * sort, pairs and table can have a field eval: then their answers are compared with the engine, too (see evaluate below).
 *
 * Each mock exam must also match the official weights of units and skills, no question may appear twice anywhere,
 * and the lessons must name every essential knowledge statement of the official course description.
 */
const fs = require('fs'), path = require('path');
const J = require('../assets/js/java.js'), A = require('../assets/js/registry.js'), M = require('../assets/js/models.js');
const root = path.join(__dirname, '..'), args = process.argv.slice(2), only = args.filter(a => !a.startsWith('-')), jdk = args.includes('--jdk'), verbose = args.includes('-v');
require('../content/kit.js');
const dirs = ['unit1', 'unit2', 'unit3', 'unit4', 'more', 'practice', 'exams', 'frq'].map(d => path.join(root, 'content', d)).filter(d => fs.existsSync(d));
for (const d of dirs) for (const f of fs.readdirSync(d).sort()) if (f.endsWith('.js')) require(path.join(d, f));

let bad = 0, n = { lessons: 0, scenes: 0, mcq: 0, proved: 0, manual: 0, steps: 0, runs: 0, frq: 0, tables: 0, java: 0 }; const manual = [], java = [], pos = {}, warn = [];
const fail = (id, m) => { bad++; console.log('FAIL ' + id + ': ' + m); };
const strip = x => String(x).replace(/^```\n?/, '').replace(/^`([^`]*)`$/, '$1');
const run = (src, o) => J.run(src, Object.assign({ seed: 7, maxMs: 4000 }, o));
/* a missing or an extra } at the end of an answer is reported in the student's own lines, not in the hidden test */
const slips = (id, b) => { const s = b.sol.trimEnd(); if (b.tests && s.endsWith('}')) for (const [code, say] of [[s.slice(0, -1), 'reached end of file while parsing'], [s + '\n}', 'class, interface, enum, or record expected']]) { const e = A.grade(J, code, b.sol, b.tests.slice(0, 1), { files: b.files, pre: b.pre })[0].err; if (!e || e.inTest || e.message !== say) fail(id, 'the answer with a wrong number of } says: ' + (e ? (e.inTest ? '(in the test) ' : '') + e.message : 'nothing')); } };
const track = (id, src, r, files) => { if (!/Math\.random|\bseed\b/.test(src)) java.push({ id, src, files, want: r }); };
const short = e => e ? e.kind + ' ' + (e.line || '') + ' ' + e.message.split('\n')[0] : 'ok';
const VIZ = new Set(['viz.js', 'viz-basics.js'].flatMap(f => [...fs.readFileSync(path.join(root, 'assets/js', f), 'utf8').matchAll(/\bV\.(\w+) = /g)].map(m => m[1])));
const MISS = /\/\*\s*missing [^*]*\*\//;
const allowed = r => (r.notes || []).filter(x => !/^Line \d+: (==|!=) on Strings/.test(x.text));

/* number of questions out of 42 that the official percentages allow */
const UNITS = { 1: [7, 10], 2: [11, 14], 3: [5, 7], 4: [13, 16] }, SKILLS = { 1: [1, 4], 2: [10, 15], 3: [16, 22], 4: [5, 6], 5: [1, 4] };
function weights(e) {
  const count = (f, w, name) => { for (const [k, [lo, hi]] of Object.entries(w)) { const c = e.mcq.filter(q => String(f(q))[0] === k).length; if (c < lo || c > hi) fail(e.id, name + ' ' + k + ' has ' + c + ' questions, allowed are ' + lo + ' to ' + hi); } };
  count(q => q.t, UNITS, 'unit'); count(q => q.sk, SKILLS, 'practice');
}
/* learning objective -> number of its essential knowledge statements (College Board course description, fall 2025) */
const EK = '1.1.A 2, 1.1.B 2, 1.1.C 4, 1.2.A 3, 1.2.B 2, 1.3.A 1, 1.3.B 3, 1.3.C 6, 1.4.A 3, 1.4.B 1, 1.5.A 4, 1.5.B 3, 1.5.C 1, 1.6.A 2, 1.7.A 2, 1.8.A 3, 1.9.A 2, 1.9.B 5, 1.10.A 2, 1.11.A 3, 1.12.A 3, 1.12.B 1, 1.13.A 3, 1.13.B 1, 1.13.C 4, 1.14.A 2, 1.15.A 5, 1.15.B 3, ' +
  '2.1.A 5, 2.2.A 3, 2.3.A 4, 2.4.A 3, 2.5.A 2, 2.6.A 2, 2.6.B 3, 2.7.A 4, 2.7.B 1, 2.8.A 3, 2.9.A 1, 2.10.A 1, 2.11.A 1, 2.12.A 1, ' +
  '3.1.A 7, 3.2.A 3, 3.3.A 6, 3.4.A 5, 3.5.A 8, 3.6.A 3, 3.7.A 2, 3.7.B 3, 3.8.A 2, 3.9.A 3, 4.1.A 1, 4.1.B 3, 4.1.C 1, 4.2.A 3, 4.3.A 6, 4.4.A 6, 4.5.A 1, 4.6.A 10, 4.7.A 5, 4.8.A 6, 4.9.A 4, 4.10.A 2, 4.11.A 6, 4.12.A 2, 4.13.A 1, 4.14.A 2, 4.15.A 3, 4.16.A 3, 4.17.A 1, 4.17.B 3, 4.17.C 2';
function coverage() {
  const has = new Set(Object.values(A.lessons).flatMap(l => l.scenes.flatMap(s => s.ek || []))), all = EK.split(', ').flatMap(x => { const [lo, k] = x.split(' '); return Array.from({ length: +k }, (_, i) => lo + '.' + (i + 1)); });
  for (const e of all) if (!has.has(e)) fail(e, 'no scene teaches this essential knowledge statement'); for (const e of has) if (!all.includes(e)) fail(e, 'is not an official statement'); n.statements = all.length;
}
/* The standard algorithms, for questions about their steps. select and insert give the array after n passes, probes the elements a
   binary search compares, most the largest number of them in an array of n elements, halves the two parts before the last merge. */
const LIB = `static String show(int[] a) { String s = "{"; for (int i = 0; i < a.length; i++) { s += (i > 0 ? ", " : "") + a[i]; } return s + "}"; }
static String select(int[] a, int n) { for (int j = 0; j < n; j++) { int m = j; for (int k = j + 1; k < a.length; k++) { if (a[k] < a[m]) { m = k; } } int t = a[j]; a[j] = a[m]; a[m] = t; } return show(a); }
static String insert(int[] a, int n) { for (int j = 1; j <= n; j++) { int t = a[j]; int k = j; while (k > 0 && t < a[k - 1]) { a[k] = a[k - 1]; k--; } a[k] = t; } return show(a); }
static int[] part(int[] a, int from, int to) { int[] r = new int[to - from]; for (int i = from; i < to; i++) { r[i - from] = a[i]; } return r; }
static int[] sorted(int[] a) { int[] r = part(a, 0, a.length); insert(r, r.length - 1); return r; }
static String halves(int[] a) { return show(sorted(part(a, 0, a.length / 2))) + " and " + show(sorted(part(a, a.length / 2, a.length))); }
static int merges(int n) { return n < 2 ? 0 : merges(n / 2) + merges(n - n / 2) + 1; }
static String probes(int[] a, int t) { String s = ""; int low = 0; int high = a.length - 1; while (low <= high) { int mid = (low + high) / 2; s += (s.length() > 0 ? ", " : "") + a[mid]; if (a[mid] == t) { return s; } if (a[mid] < t) { low = mid + 1; } else { high = mid - 1; } } return s; }
static int most(int n) { int[] a = new int[n]; for (int i = 0; i < n; i++) { a[i] = 2 * i; } int best = 0; for (int t = -1; t < 2 * n; t++) { best = Math.max(best, probes(a, t).split(", ").length); } return best; }
`;
const inputs = x => !x ? [''] : Array.isArray(x) ? x : x.split('; ').reduce((l, d) => { const [, name, vals] = /^(.+?): (.+)$/.exec(d); return l.flatMap(s => vals.split(' ').map(z => s + name + ' = ' + z + '; ')); }, ['']);
const seen = new Map();
function mcq(q, where, exam) {
  n.mcq++; const id = q.id || where, k = A.rightIndex(q), v = q.v, text = JSON.stringify([q.q.replace(/^Questions \d+ and \d+/, ''), q.code || '', q.after || '', q.o.slice().sort()]).replace(/\s+/g, ' ');
  if (seen.has(text)) fail(id, 'same question as ' + seen.get(text)); seen.set(text, id);
  if ([q.q, q.why, ...q.o, ...(q.no || [])].some(x => /\b(TODO|FIXME|dummy|lorem)\b/i.test(x) || x !== '' && !x.trim())) fail(id, 'unfinished text');
  if (!q.t || !/^\d\.\d+$/.test(q.t)) fail(id, 'topic missing or malformed: ' + q.t);
  if (!q.sk) fail(id, 'skill missing'); if (q.o.length !== 4) fail(id, 'needs 4 options'); if (new Set(q.o).size !== q.o.length) fail(id, 'duplicate options');
  if (exam && /\bline \d/i.test(q.q + (q.after || '')) && !/\/\/ *line \d/i.test(q.code || '') && !/^u\d/.test(id)) fail(id, 'names a line, but the code has no line comment');
  if (!q.why) fail(id, 'no explanation'); if (!q.no || q.no.filter(Boolean).length !== 3 || q.no.length !== (q.a === undefined ? 3 : 4)) fail(id, 'needs a reason for each wrong option');
  const len = q.o.map(x => strip(x).length), next = Math.max(...len.filter((x, i) => i !== k)); if (len[k] > next * 1.25 && len[k] > next + 10 && !/Exception/.test(q.o[k])) fail(id, 'the right answer is clearly the longest option, which gives it away');
  const order = A.optionOrder(q); pos[order.indexOf(k)] = (pos[order.indexOf(k)] || 0) + 1;
  const pre = q.pre ? q.pre + '\n' : '', o = { files: q.files };
  if (v === undefined) return fail(id, 'no proof given (v)');
  if (v === 'man') { n.manual++; manual.push(id); if (q.code && !MISS.test(q.code) && !q.frag) { const c = J.check(pre + q.code); if (!c.ok) fail(id, 'code: ' + c.errors[0].line + ' ' + c.errors[0].message); } return; }
  n.proved++;
  const lint = r => { if (exam) for (const x of allowed(r)) warn.push(id + ': ' + x.text); };
  const cmpOut = (r, src) => { if (!r.ok) return fail(id, 'code stops: ' + short(r.error)); lint(r); track(id, src, r, q.files); const out = A.norm(r.out); q.o.forEach((x, i) => { const same = A.norm(strip(x)) === out; if (i === k && !same) fail(id, 'key is ' + JSON.stringify(strip(x)) + ' but it prints ' + JSON.stringify(out)); if (i !== k && same) fail(id, 'a wrong option is also right: ' + x); }); };
  if (v === 'out') { const src = pre + q.code; return cmpOut(run(src, o), src); }
  /* the program of a proof; # stands for the option */
  const change = (c, m) => { for (let j = 0; j < m.length; j += 2) { if (c.split(m[j]).length !== 2) fail(id, 'not exactly once in the code: ' + m[j]); c = c.replace(m[j], () => m[j + 1]); } return c; };
  const prog = (tail, opt, mod) => { const put = s => opt === undefined ? s : s.split('#').join(opt), c = v.code !== undefined ? put(v.code) : q.code || ''; return [(v.own ? '' : pre) + (v.lib ? LIB : '') + put(v.b || ''), change(c, (mod || typeof v === 'object' && v.sub || []).map((s, j) => j % 2 ? put(s) : s)), put(v.help || ''), put(tail || '')].filter(Boolean).join('\n'); };
  const one = (good, i, why) => { if (good !== (i === k)) fail(id, i === k ? 'key fails: ' + why : 'a wrong option is also right: ' + q.o[i]); }, got = r => short(r.error) + ' printed ' + JSON.stringify(r.out), at = i => id + '/' + 'ABCD'[i], runtime = r => !r.ok && r.error.kind === 'runtime';
  if (v.rnd) {
    const range = (e, i) => { const r = run(prog('int[] seen = new int[400]; for (int i = 0; i < 6000; i++) { int r = ' + e + '; seen[r + 200]++; } int lo = 999; int hi = -999; int n = 0; for (int i = 0; i < 400; i++) { if (seen[i] > 0) { n++; hi = i - 200; if (lo == 999) { lo = i - 200; } } } System.out.print(lo + " " + hi + " " + n);'), o); return r.ok ? r.out : got(r); };
    return q.o.forEach((x, i) => { const g = range(v.is || strip(x).replace(/^int \w+ = /, '').replace(/;$/, '')), w = v.is ? v.rnd[i] : v.rnd; one(g === w, i, 'the values are ' + g); });
  }
  if (v.each !== undefined) { const x = v.x === undefined && !v.stops ? run(pre + q.code, o).out : v.x; return q.o.forEach((z, i) => { const src = prog(v.each, v.by ? v.by[i] : strip(z)), r = run(src, o); one(v.stops === 'limit' ? !r.ok && r.error.kind === 'limit' : v.stops ? runtime(r) : r.ok && A.norm(r.out) === A.norm(x), i, got(r)); track(at(i), src, r, q.files); }); }
  if (v.same) {
    const list = inputs(v.in), val = (e, t) => list.map((s, i) => { const src = s + '\n' + prog('System.out.print(' + e + ');'), r = run(src, o); if (t) track(id + ' input ' + i, src, r, q.files); return r.ok ? r.out : got(r); }), w = val(v.is, 1);
    if (w.some(x => / printed /.test(x))) return fail(id, 'the code stops: ' + w.join(' | '));
    return (v.same === 1 ? q.o.map(strip) : v.same).forEach((e, i) => { if (e === null) return i === k && fail(id, 'the key needs an expression'); const g = val(e); if (g.some(x => /^compile/.test(x))) return fail(id, 'expression ' + i + ': ' + g[0]); one(g.join('\n') === w.join('\n'), i, 'the code gives ' + w.join(' | ') + ', the expression ' + g.join(' | ')); });
  }
  if (v.mod) { const r0 = run(prog(v.w), o); if (r0.ok && A.norm(r0.out) === A.norm(v.x)) fail(id, 'the code works without a change'); return v.mod.forEach((m, i) => { const src = prog(v.w, undefined, m), r = run(src, o); one(r.ok && A.norm(r.out) === A.norm(v.x), i, got(r)); track(at(i), src, r, q.files); }); }
  if (v.s) return q.o.forEach((x, i) => { const src = prog('#', strip(x)), c = J.check(src), r = c.ok ? run(src, o) : { ok: false, error: c.errors[0], out: '' }; one(v.s === 'ce' ? !c.ok : runtime(r) && (!v.type || r.error.type === v.type), i, got(r)); if (i !== k && !r.ok) fail(id, 'another option stops, too: ' + x + ' ' + short(r.error)); track(at(i), src, r, q.files); });
  if (v.e !== undefined || v.count || v.head || v.code !== undefined && v.x === undefined && !v.p) {
    const src = prog(v.e), r = run(src, o); if (!v.line && !v.count && !v.lib && !v.sub && !v.head) return cmpOut(r, src); if (!r.ok) return fail(id, 'code stops: ' + short(r.error)); track(id, src, r, q.files); if (v.lib === undefined && !v.sub) lint(r);
    const lines = A.norm(r.out).split('\n'), out = A.norm(v.count ? String(r.out.split(v.count).length - 1) : v.line ? lines[v.line - 1] : r.out);
    if (v.head) { const m = /^`([^`]+)`|^([^;,]+)/.exec(q.o[k]); return one(A.norm(m[1] || m[2]) === out, k, 'the program prints ' + JSON.stringify(out)); }
    return q.o.forEach((x, i) => one(A.norm(String(x).replace(/`/g, '')) === out, i, 'the program gives ' + JSON.stringify(out)));
  }
  if (v === 'ce' || v.ce) { const src = prog(''), r = J.check(src); if (r.ok) fail(id, 'code compiles'); else { track(id, src, { ok: false, error: r.errors[0] }); if (verbose) console.log(id, r.errors[0].line, r.errors[0].message.split('\n')[0]); if (v.ce && v.ce !== true && r.errors[0].line !== v.ce) fail(id, 'error is on line ' + r.errors[0].line); } return; }
  if (v === 'rt' || v.rt !== undefined) { const src = pre + q.code, r = run(src, o); if (r.ok || r.error.kind !== 'runtime') return fail(id, 'code does not throw: ' + short(r.error)); if (v.rt !== undefined && A.norm(r.out) !== v.rt) fail(id, 'prints ' + r.out + ' before it stops'); track(id, src, r, q.files); const m = /\b(\w+(?:Exception|Error))\b/.exec(q.o[k]); if (m && m[1] !== r.error.type) fail(id, 'throws ' + r.error.type); return; }
  if (v.eq) { const vars = v.vars, val = v.vals || ['true', 'false']; const rows = vars.reduce((l, x) => l.flatMap(r => val.map(z => r.concat([(v.ty || 'boolean') + ' ' + x + ' = ' + z + ';']))), [[]]); const table = e => rows.map(r => { const z = run(r.join(' ') + ' System.out.print(' + e + ');'); return z.ok ? z.out : short(z.error); }).join(); const want = table(v.eq); q.o.forEach((x, i) => { const same = table(strip(x)) === want; if (same !== (i === k)) fail(id, (i === k ? 'key is not equivalent: ' : 'a wrong option is equivalent: ') + x); }); return; }
  if (v.x !== undefined || v.p) {
    const c = v.code !== undefined ? v.code : q.code || '', slot = MISS.test(c), before = pre + (v.b ? v.b + '\n' : ''); q.o.forEach((x, i) => { const part = strip(x), src = before + (slot ? c.replace(MISS, () => part) : (c ? c + '\n' : '') + part) + (v.w ? '\n' + v.w : ''), r = run(src, o), ok = v.p ? r.ok : r.ok && A.norm(r.out) === A.norm(v.x); if (ok !== (i === k)) fail(id, (i === k ? 'key fails: ' + short(r.error) + ' printed ' + JSON.stringify(r.out) : 'a wrong option also works: ' + x)); track(id + '/' + 'ABCD'[i], src, r, q.files); if (i === k) lint(r); }); return;
  }
  fail(id, 'unknown proof ' + JSON.stringify(v));
}
/* the interactive models of Units 1 and 2: every task must have an answer, and none may be solved from the start */
const MODEL = {
  collapse: (b, id) => { if (!b.list || !b.list.length) fail(id, 'no expressions'); b.list.forEach(x => { const [e, note, own] = [].concat(x), pre = own || b.pre, t = M.expr(J, e, pre), src = (pre ? pre + '\n' : '') + 'System.out.print(' + e + ');', r = run(src); if (!t.ops.length) fail(id, 'nothing to work out in ' + e); if (t.top.err && !note) fail(id, 'an expression that stops needs a note: ' + e); track(id + ' ' + e, src, r); if (verbose) console.log(id, M.trail(t).join('  =>  ')); }); },
  live: (b, id) => { const at = v => { const src = (b.pre ? b.pre + '\n' : '') + M.decl(b, v) + '\n' + b.code; track(id + ' at ' + v, src, run(src, { maxMs: 500 })); }, first = M.first(b), x0 = M.live(J, b, first); if (x0.r.error && x0.r.error.kind === 'compile') return fail(id, 'live: ' + short(x0.r.error)); at(first); let last = first; (b.goals || []).forEach((g, i) => { if (M.hit(g, M.live(J, b, last), last)) fail(id, 'task ' + (i + 1) + ' is solved before the student does anything'); const v = M.solve(J, b, g); if (!v) return fail(id, 'no value solves task ' + (i + 1)); if (verbose) console.log(id, g.t, '=>', v.join(', ')); at(v); last = v; }); },
  robot: (b, id) => { (b.maps || [b.map]).forEach((m, i) => { const w = m[0].length, bad = m.some(r => r.length !== w) || /[^#]/.test(m[0] + m[m.length - 1]) || m.some(r => r[0] !== '#' || r[w - 1] !== '#') || (m.join('').match(/[>v<^]/g) || []).length !== 1 || (m.join('').match(/G/g) || []).length !== 1; if (bad) fail(id, 'map ' + (i + 1) + ' needs a closed wall, one start and one goal'); if (!b.sol) return; const r = M.robot(J, m, b.sol); if (!r.home) fail(id, 'the solution does not reach the flag on map ' + (i + 1) + ': ' + short(r.error)); const src = M.robotJava(m) + '\n' + b.sol; track(id + ' map ' + (i + 1), src, run(src)); }); if (b.sol && (b.maps || [b.map]).every(m => M.robot(J, m, b.run).home) && !(b.must || b.mustnot)) fail(id, 'the starting code already works'); (b.must || []).forEach(x => { if (!new RegExp(x[0]).test(b.sol)) fail(id, 'solution misses must ' + x[0]); }); (b.mustnot || []).forEach(x => { if (new RegExp(x[0]).test(b.sol)) fail(id, 'solution hits mustnot ' + x[0]); }); },
  random: (b, id) => b.goals && b.goals.forEach(([t, lo, hi]) => { if (!(lo >= -5 && lo <= 12 && hi <= 25 && hi >= lo && hi - lo < 20)) fail(id, 'range outside of the picture: ' + t); }),
  cuts: (b, id) => { (b.goals || []).forEach(g => { if (!b.s.includes(g)) fail(id, g + ' is not in ' + b.s); }); if (b.mini && !(b.at[0] >= 0 && b.at[1] <= b.s.length)) fail(id, 'cuts out of range'); },
  paint: (b, id) => (b.mini ? [{ is: b.is }] : b.goals).forEach(g => { const r = M.paint(J, b, g.is); if (!r.ok) return fail(id, g.is + ': ' + short(r.error)); if (!/1/.test(r.bits) || !/0/.test(r.bits)) fail(id, 'nothing to see in ' + g.is); if (g.no && new RegExp(g.no[0]).test(g.is)) fail(id, 'the key breaks its own rule: ' + g.is); track(id + ' ' + g.is, r.src, run(r.src)); })
};
/* eval: the answers of sort, pairs and table come from the engine, too. 'value': the expression prints the text of the bin (the partner,
   the column number eval), 'type': it has the type of the bin, 'range': a random expression with these smallest and largest values, 'put': the text replaces the ? in pre, and the code prints the bin or partner, or nothing; 'ends': the statements come to an end, or never do; 'compiles' or 'runs': the statements compile, or run without an exception, in the first bin only, or in the first good bins; 'sign': the bins are negative, 0, positive; 'cut': the bins are text, empty text, exception; 'bool': the bins are true, false, Does not compile or the name of an exception; 'same' (pairs): both sides have the same
   value for all inputs in, for example 'int n: 1 2 3; boolean b: true false', and for no other partner; 'outs': the code in pre can print this text for some int x, or for none;
   'always': the condition is true for every int x, for none, or it depends on x */
const TYPES = ['int', 'double', 'boolean', 'String'].map(t => 'String ty_(' + t + ' x) { return "' + t + '"; }').join('\n') + '\n';
function evaluate(how, text, want, k, pre, id) {
  const m = /`([^`]+)`/.exec(text), w = A.norm(String(want).replace(/`/g, '')); if (!m) return fail(id, 'no code in ' + text); const at = id + ' ' + m[1]; n.evals = (n.evals || 0) + 1;
  if (how === 'range') { const [lo, hi = lo] = w.match(/-?\d+/g), r = run(pre + 'int lo = 9999; int hi = -9999; for (int i = 0; i < 4000; i++) { int r = ' + m[1] + '; if (r < lo) { lo = r; } if (r > hi) { hi = r; } } System.out.print(lo + " " + hi);'), got = r.ok ? r.out : short(r.error); if (got !== lo + ' ' + hi) fail(at, 'gives values from ' + got.replace(' ', ' to ')); return; }
  if (how === 'compiles') { const c = J.check(pre + m[1]); if (c.ok !== (k === 0)) fail(at, c.ok ? 'compiles' : 'does not compile: ' + c.errors[0].message); return track(at, pre + m[1], c.ok ? run(pre + m[1]) : { ok: false, error: c.errors[0] }); }
  if (how === 'bool') { const src = pre + 'boolean b_ = ' + m[1] + ';\nSystem.out.print(b_);', c = J.check(src), r = c.ok ? run(src) : { ok: false, error: c.errors[0] }, v = !c.ok ? 'Does not compile' : r.ok ? r.out : r.error.type; if (v !== w) fail(at, 'gives ' + v + (r.error ? ': ' + short(r.error) : '')); return track(at, src, r); }
  if (how === 'outs' || how === 'always') {      // tried with every x from -100 to 100
    const src = how === 'outs' ? 'static void out_(int x) {\n' + pre + '}\nfor (int x = -100; x <= 100; x++) { out_(x); System.out.println(); }' : pre + 'int t_ = 0; for (int x = -100; x <= 100; x++) { if (' + m[1] + ') { t_++; } }\nSystem.out.print(t_);', r = run(src); track(at, src, r); if (!r.ok) return fail(at, short(r.error));
    const v = how === 'outs' ? (r.out.split('\n').includes(m[1]) ? 0 : 1) : r.out === '201' ? 0 : r.out === '0' ? 1 : 2; if (v !== k) fail(at, 'wrong bin'); return;
  }
  if (how === 'cut') { const src = pre + 'System.out.print(' + m[1] + ');', r = run(src), v = !r.ok ? 2 : r.out === '' ? 1 : 0; if (v !== k) fail(at, 'gives ' + (r.ok ? JSON.stringify(r.out) : short(r.error))); return track(at, src, r); }
  if (how === 'sign') { const r = run(pre + 'System.out.print(' + m[1] + ');'), v = Math.sign(+r.out) + 1; if (!r.ok || v !== k) fail(at, 'gives ' + (r.ok ? r.out : short(r.error))); return track(at, pre + 'System.out.print(Math.abs(' + m[1] + ') > 0);', run(pre + 'System.out.print(Math.abs(' + m[1] + ') > 0);')); }
  if (how === 'put') { const src = pre.replace('?', () => m[1]), r = run(src), got = r.ok ? A.norm(r.out).trim() || 'nothing' : short(r.error); if (got !== w) fail(at, 'prints ' + got + ', not ' + w); return track(at, src, r); }
  if (how === 'ends') { const r = run(pre + m[1], { maxMs: 400 }), v = r.ok ? 0 : r.error.kind === 'limit' ? 1 : 2; if (v !== k) fail(at, r.ok ? 'comes to an end' : short(r.error)); return track(at, pre + m[1], r); }
  if (how === 'runs') { const st = m[1] + (/[;}]$/.test(m[1]) ? '' : ';'), c = J.check(pre + st), r = run(pre + st); if (!c.ok) fail(at, 'does not compile: ' + c.errors[0].message); else if (r.ok !== (k === 0)) fail(at, r.ok ? 'runs to the end' : 'stops: ' + short(r.error)); return track(at, pre + st, r); }
  const src = pre + TYPES + 'System.out.print(' + (how === 'type' ? 'ty_(' + m[1] + ')' : m[1]) + ');', r = run(src), got = r.ok ? A.norm(r.out) : r.error.type || short(r.error); if (got !== w) fail(at, 'gives ' + got + ', not ' + w); track(at, src, r);
}
function block(b, id) {
  if (typeof b === 'string') return; const pre = b.pre ? b.pre + '\n' : '', o = { files: b.files, seed: b.seed === undefined ? 7 : b.seed, stdin: b.stdin };
  if (b.side) return b.side.forEach((c, i) => c.forEach((x, j) => block(x, id + '.' + i + j)));
  if (b.cmp) b.cmp.forEach((c, i) => { if (c.code) block({ code: c.code, bad: c.bad, frag: c.frag, pre: c.pre || b.pre }, id + '.cmp' + i); (c.b || []).forEach(x => block(x, id)); });
  else if (b.ask) mcq(b, id, true);
  else if (b.viz) { if (!VIZ.has(b.viz)) fail(id, 'no visual named ' + b.viz); if (MODEL[b.viz]) try { n.models = (n.models || 0) + 1; MODEL[b.viz](b, id, o); } catch (e) { fail(id, b.viz + ': ' + e.message); } if (b.viz === 'filltable') { const want = b.rows.flat().map(c => /^«(.+)»$/.exec(c)).filter(Boolean).map(m => m[1]), r = b.ck ? run(b.ck, o) : null; if (!r) fail(id, 'filltable needs ck (code that prints the answers)'); else if (!r.ok || A.norm(r.out) !== want.join('\n')) fail(id, 'filltable answers differ: ' + (r.ok ? A.norm(r.out).replace(/\n/g, ' | ') : short(r.error))); } }
  else if (b.step) { n.steps++; const src = pre + b.step, r = run(src, Object.assign({ trace: true, maxSnaps: 900 }, o)); if (!r.trace) return fail(id, 'step: ' + short(r.error)); if (!r.ok && !b.stops) fail(id, 'step stops: ' + short(r.error)); if (r.ok && b.stops) fail(id, 'step was meant to stop'); if (r.trace.length > 160) warn.push(id + ': stepper has ' + r.trace.length + ' steps'); track(id, src, r, b.files); const st = A.stops(r, b.quiz); if (b.quiz && st.size !== b.quiz.length) fail(id, 'quiz stops ' + st.size + ' of ' + b.quiz.length); for (const [i, q] of st) { const w = A.answer(r, i, q); if (w === null || w === undefined || w === '') fail(id, 'quiz has no answer: ' + JSON.stringify(q)); else if (verbose) console.log(id, JSON.stringify(q), '=>', w); } }
  else if (b.run !== undefined) {
    n.runs++; if (b.sol) { slips(id, b); const g = A.grade(J, b.sol, b.sol, b.tests, { files: b.files, pre: b.pre, maxMs: 4000 }); g.forEach(t => { if (!t.ok) fail(id, 'solution fails "' + t.label + '": ' + short(t.wantErr)); track(id + ' ' + t.label, t.src, { ok: true, out: t.raw }, b.files); }); if (b.tests) { const r = run(pre + b.sol, o); if (!r.error || r.error.message !== 'no main method found') track(id + ' solution', pre + b.sol, r, b.files); } const s = A.grade(J, b.run, b.sol, b.tests, { files: b.files, pre: b.pre }); if (s.every(t => t.ok) && !(b.must || b.mustnot)) fail(id, 'the starting code already passes'); if (b.out) { const r = run(pre + b.sol, o); if (A.norm(r.out) !== A.norm(b.out)) fail(id, 'solution prints ' + JSON.stringify(r.out)); } const clean = b.sol.replace(/\/\/.*$/gm, ''); (b.must || []).forEach(m => { if (!new RegExp(m[0]).test(clean)) fail(id, 'solution misses must ' + m[0]); }); (b.mustnot || []).forEach(m => { if (new RegExp(m[0]).test(clean)) fail(id, 'solution hits mustnot ' + m[0]); }); (b.also || []).forEach(a => { const v = A.vary(b.sol, a[0]), r = v && run(A.wrap(b.pre, v), o); if (b.tests || !v || !A.vary(b.run, a[0])) fail(id, 'also: not in the program: ' + JSON.stringify(a[0])); else if (!r.ok || A.norm(r.out) === A.norm(g[0].want) || A.unlike(J, b, b.sol, a)) fail(id, 'also: the solution stops or prints the same with ' + JSON.stringify(a[0])); else track(id + ' also', A.wrap(b.pre, v), r, b.files); }); [].concat(b.must || [], b.mustnot || [], b.also || []).forEach(m => readable(m[1], id, 'condition')); (b.see || []).forEach(s => { const no = A.unseen(J, b, { see: s }, b.sol); if (no) fail(id, 'solution misses see ' + s + ': ' + no); }); if (b.see && !b.see.some(s => A.unseen(J, b, { see: s }, b.sol.replace(/private /g, '')))) fail(id, 'see does not notice a missing private'); }
    else { const r = run(pre + b.run, o); if (!r.ok && !b.stops && !b.open) fail(id, 'run: ' + short(r.error)); if (r.ok && b.stdin === undefined) track(id, pre + b.run, r, b.files); }
  }
  else if (b.predict) { const r = run(pre + b.predict, o); if (!r.ok) fail(id, 'predict stops: ' + short(r.error)); else if (!A.norm(r.out)) fail(id, 'predict prints nothing'); track(id, pre + b.predict, r, b.files); if (verbose) console.log(id, 'predict =>', JSON.stringify(r.out)); }
  else if (b.fill) { const src = b.fill.replace(/«(.+?)»/g, (m, a) => a.split('|')[0]); if (!/«/.test(b.fill)) fail(id, 'no blanks'); if (!b.frag) { const c = J.check(pre + src); if (!c.ok) fail(id, 'fill: ' + c.errors[0].line + ' ' + c.errors[0].message); } }
  else if (b.order) { if (!b.frag && !b.words) { const c = J.check(pre + b.order.join('\n')); if (!c.ok) fail(id, 'order: ' + c.errors[0].line + ' ' + c.errors[0].message); } if (!b.why) fail(id, 'order has no why'); }
  else if (b.bug) { const max = b.bug.trim().split('\n').length; [].concat(b.line).forEach(l => { if (!(l >= 1 && l <= max)) fail(id, 'bug line out of range'); }); if (!b.why) fail(id, 'bug has no why'); if (b.fix) { const c = J.check(pre + b.fix); if (!c.ok) fail(id, 'fix: ' + c.errors[0].line + ' ' + c.errors[0].message); } if (b.ce) { const c = J.check(pre + b.bug); if (c.ok) fail(id, 'bug was meant not to compile'); else if (!(b.ce === 1 ? [].concat(b.line) : [b.ce]).includes(c.errors[0].line - pre.split('\n').length + 1)) fail(id, 'compile error is on line ' + (c.errors[0].line - pre.split('\n').length + 1) + ': ' + c.errors[0].message); } else if (!b.frag) { const c = J.check(pre + b.bug); if (!c.ok) fail(id, 'bug code does not compile (set ce:1?): ' + c.errors[0].line + ' ' + c.errors[0].message); } }
  else if (b.sort) { b.items.forEach(i => { if (!(i[1] >= 0 && i[1] < b.sort.length)) fail(id, 'bad bin for ' + i[0]); }); if (!b.why) fail(id, 'sort has no why'); if (b.eval) b.items.forEach(i => evaluate(b.eval, i[0], b.sort[i[1]], /^(sign|cut|outs|always|ends)$/.test(b.eval) ? i[1] : i[1] < (b.good || 1) ? 0 : 1, pre, id)); }
  else if (b.pairs) { if (new Set(b.pairs.map(p => p[1])).size !== b.pairs.length) fail(id, 'two pairs have the same partner');
    if (b.eval === 'same') { const val = x => inputs(b.in).map((z, i) => { const src = z + '\nSystem.out.print(' + x.replace(/`/g, '') + ');', r = run(src); if (!r.ok) fail(id, x + ': ' + short(r.error)); track(id + ' ' + x + ' ' + i, src, r); return r.out; }).join(' '), l = b.pairs.map(p => val(p[0])), rr = b.pairs.map(p => val(p[1])); n.evals = (n.evals || 0) + l.length; l.forEach((x, i) => rr.forEach((y, j) => { if ((x === y) !== (i === j)) fail(id, b.pairs[i][0] + (i === j ? ' is not the same as ' : ' is also the same as ') + b.pairs[j][1]); })); }
    else if (b.eval) b.pairs.forEach(p => evaluate(b.eval === 1 ? 'value' : b.eval, p[0], p[1], 0, pre, id)); }
  else if (b.table && b.eval) b.table.slice(1).forEach(r => evaluate('value', r[0], r[b.eval], 0, pre, id));
  else if (b.code) { const c = J.check(pre + b.code); if (b.bad ? c.ok : !c.ok && !b.frag) fail(id, b.bad ? 'code marked bad compiles' : 'code: ' + c.errors[0].line + ' ' + c.errors[0].message.split('\n').slice(0, 2).join(' ')); }
  else if (!['think', 'table', 'pixels', 'html', 'trap', 'exam', 'key', 'tip'].some(k => b[k])) fail(id, 'nothing draws this block: ' + JSON.stringify(b).slice(0, 80));
}
function frq(f) {
  n.frq++; const id = f.id; if (!f.sol || !f.tests || !f.rubric) return fail(id, 'needs sol, tests, rubric');
  const pts = f.rubric.length, want = { 1: 7, 2: 7, 3: 5, 4: 6 }[f.type]; if (pts !== want) fail(id, 'rubric has ' + pts + ' points, type ' + f.type + ' needs ' + want);
  slips(id, f); const g = A.grade(J, f.sol, f.sol, f.tests, { files: f.files, pre: f.pre, maxMs: 4000 }); g.forEach((t, i) => { if (!t.ok) fail(id, 'solution fails "' + t.label + '": ' + short(t.wantErr)); track(id + ' ' + t.label, t.src, { ok: true, out: t.raw }, f.files); if (!A.norm(t.want)) fail(id, 'test prints nothing: ' + t.label); });
  const s = A.grade(J, f.start, f.sol, f.tests, { files: f.files, pre: f.pre }); if (s.some(t => t.ok)) warn.push(id + ': the empty start already passes ' + s.filter(t => t.ok).map(t => t.label).join(', '));
  const ap = A.autoPts(J, f, g, f.sol); ap.forEach((p, i) => { if (!p) fail(id, 'the sample solution does not earn point ' + (i + 1)); });
  if (f.type === 2) f.rubric.forEach((r, i) => { const k = r.see ? r.see[0] : ''; if (k !== 'fields' && k !== 'method') return; const w = k === 'fields' ? f.sol.replace('    private ', '    ') : f.sol.replace(new RegExp('public (\\w+ ' + r.see[r.see.length - 1] + '\\()'), '$1'), a = A.autoPts(J, f, A.grade(J, w, f.sol, f.tests, { files: f.files, pre: f.pre }), w); if (a[i] || a.some((p, k) => !p && k !== i)) fail(id, 'a missing ' + (k === 'fields' ? 'private' : 'public') + ' should cost exactly point ' + (i + 1) + ', got ' + a.join('')); });
  /* one part of question 1 left empty: the points of the other part must not suffer */
  if (f.type === 1) { const cut = f.sol.lastIndexOf('\n\npublic '), b0 = f.start.indexOf('// Part B'), only = [[f.sol.slice(0, cut) + '\n' + f.start.slice(b0), 'A'], [f.start.slice(0, b0) + f.sol.slice(cut), 'B']]; for (const [code, part] of only) { const a = A.autoPts(J, f, A.grade(J, code, f.sol, f.tests, { files: f.files, pre: f.pre }), code); a.forEach((p, i) => { if ((f.rubric[i].t.slice(2, 3) === part) !== !!p) fail(id, 'only part ' + part + ' written: point ' + f.rubric[i].t.slice(2, 4) + ' is ' + p); }); } }
  /* tables: ck is a statement with # for the arguments; the table of a class-design question is a program with its results */
  f.b.forEach(b => {
    if (!b.table || !b.ck && f.type !== 2) return; const cell = s => s.replace(/^`|`$/g, ''), rows = b.table.slice(1), last = b.ck ? rows[0].length - 1 : 1;
    const src = A.wrap(f.pre, f.sol) + '\n' + rows.map(r => b.ck ? b.ck.replace('#', () => r.slice(0, last).map(cell).join(', ')) : r[1] ? 'System.out.println(' + cell(r[0]).replace(/;$/, '') + ');' : cell(r[0])).join('\n'), r = run(src, { files: f.files });
    const got = A.norm(r.out).split('\n'), exp = rows.map(x => cell(x[last]).replace(/^"|"$/g, '')).filter((x, i) => b.ck || rows[i][1]); if (!r.ok) fail(id, 'table: ' + short(r.error)); else if (got.join('\n') !== exp.join('\n')) fail(id, 'table says ' + exp.join(' | ') + ', the solution gives ' + got.join(' | ')); else { n.tables++; track(id + ' table', src, r, f.files); }
  });
  const labels = new Set(f.tests.map(t => t[0])); f.rubric.forEach(r => (r.by || []).forEach(b => { if (!labels.has(b)) fail(id, 'rubric names unknown test ' + b); }));
  (f.wrong || []).forEach(([name, code]) => { const w = A.grade(J, code, f.sol, f.tests, { files: f.files, pre: f.pre }), a = A.autoPts(J, f, w, code); if (w.every(t => t.ok) && a.every(Boolean)) fail(id, 'nothing catches: ' + name); if (w.some(t => t.err && t.err.kind === 'compile')) fail(id, 'wrong answer does not compile: ' + name); if (verbose) console.log(id, a.join(''), name); });
}
/* shared with the page: where a stepper pauses, and what the right answer is */
A.stops = (r, quiz) => { const at = new Map(), hits = {}; r.trace.forEach((s, i) => { const k = hits[s.line] = (hits[s.line] || 0) + 1; (quiz || []).forEach(q => { if (q.line === s.line && (q.hit || 1) === k) at.set(i, q); }); }); return at; };
{ const src = fs.readFileSync(path.join(root, 'assets/js/memory.js'), 'utf8'), m = /A\.quizAnswer = ([^]*?\n  \});?\n/.exec(src); A.answer = new Function('unq', 'return ' + m[1].replace(/;$/, ''))(s => String(s).trim().replace(/^["']|["']$/g, '')); }

const want = id => !only.length || only.some(o => id === o || id.startsWith(o));
/* texts for reading: after rendering no marks like ** or ` may be left over */
const T = {}; new Function('window', fs.readFileSync(path.join(root, 'assets/js/core.js'), 'utf8'))({ APCSA: T });
const READ = new Set('q after why no a ask think goal home recap sum trap key exam tip cap p win hint h n t_ o items sort pairs table head rows about goals clue'.split(' '));
function readable(x, id, key) {
  if (typeof x === 'string') { if (/^```/.test(x) && key === 'o') return; const left = T.md(x).replace(/<(code|pre)\b[^>]*>[^]*?<\/\1>/g, '').replace(/<[^>]+>/g, ''), m = /`|\*\*|\]\(|\u0003/.exec(left); if (m) fail(id, key + ' shows its markup: ...' + left.slice(Math.max(0, m.index - 30), m.index + 30)); return; }
  if (Array.isArray(x)) return x.forEach(y => readable(y, id, key)); if (x && typeof x === 'object') for (const k in x) if ((READ.has(k) || k === 'b' || k === 'side' || k === 'cmp') && !(k === 'goal' && x.run !== undefined)) readable(x[k], id, k);   // the goal of a program is plain output
}
/* the last scene of a topic: every question names the scenes to look at again (look), and rest names those that no question is about */
function again(l) {
  const s = l.scenes[l.scenes.length - 1], heads = l.scenes.slice(1, -1).map(x => x.h), all = s.b.flatMap(b => b.look || []), known = t => { const far = A.farScene(t), x = far && A.lessons[far.id]; if (far ? !x || far.id === l.id || !far.k || (x.scenes[far.k] || {}).h !== far.h : heads.filter(x => x === t).length !== 1) fail(l.id, 'look or rest names a scene that does not exist: ' + t); };
  if (!/^How the exam asks/.test(s.h) || s.b.some(b => !b.ask)) return fail(l.id, 'the last scene must be the exam questions, and nothing else');
  s.b.forEach((b, i) => { if (!b.look || !b.look.length || b.look.length > 3 || new Set(b.look).size !== b.look.length) fail(l.id, 'question ' + (i + 1) + ' of the last scene needs look: one to three scenes'); });
  all.concat(s.rest || []).forEach(known); (s.rest || []).forEach(t => { if (A.farScene(t)) fail(l.id, 'rest names scenes of the same lesson only: ' + t); if (all.includes(t)) fail(l.id, 'a question asks about it, so it is not one for rest: ' + t); }); if ((s.rest || []).length > 3) fail(l.id, 'rest names more than three scenes');
}
for (const l of Object.values(A.lessons)) if (want(l.id)) { n.lessons++; readable(l, l.id); l.scenes.forEach((s, i) => readable(s, l.id + ' s' + i)); A.lessonQuestions(l); if (l.art) block(l.art, l.id + ' art'); if (!l.goal || !l.mins || !l.recap) fail(l.id, 'lesson needs goal, mins, recap'); if (/^u/.test(l.id) && (!l.full || !l.home || !Array.isArray(l.sum) || l.sum.length < 4 || l.sum.length > 7)) fail(l.id, 'a topic needs full (its official name), home, and sum with 4 to 7 lines'); if (/^u/.test(l.id)) again(l); l.scenes.forEach((s, i) => { n.scenes++; if (i && !s.h) fail(l.id + ' scene ' + i, 'no heading'); s.b.forEach((b, j) => block(b, l.id + ' s' + i + '.' + j)); }); }
for (const s of Object.values(A.sets)) if (want(s.id)) s.qs.forEach(q => { mcq(q, s.id, true); readable(q, q.id || s.id); });
for (const e of Object.values(A.exams)) if (want(e.id)) { e.mcq.forEach(q => { mcq(q, e.id, true); readable(q, q.id || e.id); }); if (e.mcq.length !== 42) fail(e.id, 'has ' + e.mcq.length + ' questions'); weights(e); if ((e.frq || []).length !== 4) fail(e.id, 'needs 4 FRQs'); (e.frq || []).forEach((f, i) => { if (!A.frqs[f] || A.frqs[f].type !== i + 1) fail(e.id, 'FRQ ' + (i + 1) + ' missing or of the wrong type'); }); }
for (const f of Object.values(A.frqs)) if (want(f.id)) frq(f);
if (!only.length) { coverage(); schedule(); }
/* the schedule: whatever weeks are taken off, each week of the plan is planned once, dropped or reported as lost, in the right order, with the exam week at the end */
function schedule() {
  let off = []; globalThis.window = globalThis; A.store = { get: (k, d) => k === 'weeks-off' ? off : d }; A.makeProgress = () => ({ has: () => false }); A.course = { pre: 'apcsa-', mcq: 5400, frq: 5400 };
  for (const f of ['content/catalog.js', 'content/plan.js', 'assets/js/plan.js']) require(path.join(root, f));
  /* results and accuracy lists look for the lesson of a topic */
  for (const t of new Set([...Object.values(A.sets).flatMap(s => s.qs), ...Object.values(A.exams).flatMap(e => e.mcq)].map(q => q.t))) { const l = A.cat.lessons.filter(l => l.topic === t); if (l.length !== 1 || !A.lessons[l[0].id]) fail('catalog', 'topic ' + t + ' has ' + l.length + ' lessons'); }
  A.plan.weeks.forEach((w, i) => { if (w.d && (w.d.length !== w.s.length || w.d.some((x, j) => x < 0 || x > 6 || x < w.d[j - 1]))) fail('plan', 'week ' + i + ': the days do not fit the sessions'); });
  const P = A.plan, all = P.weeks.length, tries = [[]]; for (let a = 0; a < all - 1; a++) { for (let b = a; b < all - 1; b++) tries.push(a === b ? [a] : [a, b]); for (let k = 3; k < 9 && a + k < all; k++) tries.push([...Array(k)].map((x, i) => a + i)); }
  for (off of tries) {
    const b = P.build(), got = b.weeks.filter(w => !w.off).map(w => w.n), say = m => fail('plan', m + ' with weeks off ' + JSON.stringify(off)); n.schedules = (n.schedules || 0) + 1;
    if (got.some((x, i) => i && x <= got[i - 1]) || got[got.length - 1] !== all - 1) say('wrong order'); if (got.length + b.dropped.length + b.lost !== all) say('a week is missing');
    if (P.weeks.some((w, i) => w.p === 'learn' && !got.includes(i)) && !b.lost) say('new topics are dropped'); if (b.lost && b.weeks.some(w => !w.off && P.flex.includes(w.n) && w.c > Math.max(...off))) say('a week is lost, but a flexible one is left'); if (b.lost > off.length) say('too many lost weeks');
  }
}

/* a graded test prints a mark first; the engine leaves out what the solution prints before it, the JDK does not */
const tail = s => s.slice(Math.max(0, s.indexOf('\u0001')));
(async () => {
  if (jdk && java.length) {
    const { runBatch } = require('./java-batch.cjs'), cases = java.map((c, i) => ({ id: String(i), src: c.src, files: c.files })), res = await runBatch(cases);
    java.forEach((c, i) => { n.java++; const j = res.get(String(i)), r = c.want, st = r.ok ? 'ok' : r.error.kind; if (j.status !== st) { if (st === 'limit' && j.status === 'timeout') return; fail(c.id, 'JDK says ' + j.status + ' ' + j.message.split('\n')[0] + ', engine says ' + st + (r.error ? ' ' + short(r.error) : '')); } else if (st === 'ok' && r.out !== undefined && tail(j.out) !== tail(r.out) && !/@[0-9a-f]{4,}/.test(j.out)) fail(c.id, 'JDK prints ' + JSON.stringify(j.out.slice(0, 200)) + ', engine prints ' + JSON.stringify(r.out.slice(0, 200))); else if (st === 'runtime' && !j.message.includes(r.error.type)) fail(c.id, 'JDK throws ' + j.message); });
  }
  if (verbose || only.length) warn.forEach(w => console.log('note ' + w)); else if (warn.length) console.log(warn.length + ' notes (use -v)');
  if (args.includes('--manual')) console.log('checked by hand: ' + manual.join(' '));
  console.log(Object.entries(n).filter(x => x[1]).map(([k, v]) => k + ' ' + v).join(', ') + '; key positions A-D ' + [0, 1, 2, 3].map(i => pos[i] || 0).join('/') + '; ' + (bad ? bad + ' problems' : 'all good'));
  process.exit(bad ? 1 : 0);
})();
