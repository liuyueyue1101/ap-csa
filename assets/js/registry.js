/* registry.js - content registry shared by the pages and by the Node checks. No DOM code here.
 *
 * Question format (multiple choice):
 *   { id, t: topic, sk: exam skill, q, code, after, o: [right, wrong, wrong, wrong], why, no: [reason per wrong option], v }
 *   o[0] is the right answer unless `a` gives its index. With `a`, options keep the authored order.
 *   v tells scripts/content-check.cjs how to prove the key (see that file).
 */
(function (root) {
  'use strict';
  const A = root.APCSA = root.APCSA || {};
  A.lessons = {}; A.sets = {}; A.exams = {}; A.frqs = {}; A.cat = A.cat || {};
  A.lesson = (id, d) => { A.lessons[id] = Object.assign({ id }, d); };
  A.set = (id, d) => { d.qs.forEach((q, i) => { q.id = id + '-' + String(i + 1).padStart(2, '0'); if (d.mix) q.mix = d.mix; }); A.sets[id] = Object.assign({ id }, d); };
  /* two neighbours with the same `pair` text form a question set, as on the real exam: "Questions 17 and 18 refer to the following class." */
  A.exam = (id, d) => {
    d.mcq.forEach((q, i) => { q.id = id + '-' + String(i + 1).padStart(2, '0'); if (d.mix) q.mix = d.mix; if (q.pair) { const p = d.mcq[i - 1], n = p && p.pair === q.pair ? i : i + 1; q.q = 'Questions ' + n + ' and ' + (n + 1) + ' refer to the ' + q.pair + '.'; } });
    A.exams[id] = Object.assign({ id }, d);
  };
  A.frq = (id, d) => { A.frqs[id] = Object.assign({ id }, d); };

  A.hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  A.rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  A.shuffle = (list, rnd) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* display order of the options: numbers ascending, authored order when `a` is set, otherwise shuffled by id, seed and `mix` of the set.
   * A.optNums (physics) also reads numbers with units: a list of numbers, or null */
  A.optionOrder = (q, seed) => {
    const idx = q.o.map((_, i) => i);
    if (q.a !== undefined) return idx;
    const num = A.optNums ? A.optNums(q.o) || [NaN] : q.o.map(x => /^`?-?\d+(\.\d+)?`?$/.test(x) ? parseFloat(x.replace(/`/g, '')) : NaN);
    if (num.every(x => !Number.isNaN(x))) return idx.sort((x, y) => num[x] - num[y]);
    return A.shuffle(idx, A.rng(A.hash(q.id + '|' + (seed || '') + (q.mix || ''))));
  };
  A.rightIndex = q => q.a === undefined ? 0 : q.a;

  /* every multiple-choice question inside a lesson gets an id: u3-1#1, u3-1#2, ... */
  /* 'u2-7/2 The guard at the door': a scene of another lesson, with the number that the page shows */
  A.farScene = t => { const m = /^(u\d-\d+)\/(\d+) (.+)$/.exec(t); return m && { id: m[1], topic: m[1].slice(1).replace('-', '.'), k: m[2] - 1, h: m[3] }; };
  A.lessonQuestions = l => {
    if (l._qs) return l._qs; const out = [];
    const walk = b => { if (b && typeof b === 'object') { if (b.ask) { b.id = l.id + '#' + (out.length + 1); b.q = b.ask; b.t = b.t || String(l.topic).split(' ')[0]; out.push(b); } if (b.side) b.side.forEach(c => c.forEach(walk)); if (b.cmp) b.cmp.forEach(c => (c.b || []).forEach(walk)); } };
    l.scenes.forEach(s => s.b.forEach(walk)); return l._qs = out;
  };

  /* compares printed output the way a teacher would: ignore trailing blanks and a final newline */
  A.norm = s => String(s).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

  /* given code around the student's part: `pre` goes in front, or the part replaces the marker inside a given class */
  A.wrap = (pre, code) => !pre ? code : pre.includes('/*CODE*/') ? pre.replace('/*CODE*/', () => code) : pre + '\n' + code;
  A.shift = pre => !pre ? 0 : pre.includes('/*CODE*/') ? pre.slice(0, pre.indexOf('/*CODE*/')).split('\n').length - 1 : pre.split('\n').length;

  /* The same error, counted from the student's first line. n lines of hidden code stand in front of it (and more after line `last`).
   * If it happened inside hidden code, the line that called it counts. 0: no line of the student was involved */
  A.ownErr = (e, n, last) => { if (!e) return null; const own = l => l > n && (!last || l <= n + last), f = [e].concat(e.at || []).find(x => own(x.line)); return Object.assign({}, e, { line: f ? f.line - n : 0 }); };

  /* A missing or an extra } in the student's own part: Java notices it only behind this part, in code that the student does not see */
  A.braces = (J, code) => {
    let t, n = 0; try { t = J.lex(code).filter(x => x.k !== 'eof'); } catch (e) { return null; }
    for (const x of t) if (x.k === 'op' && x.v === '{') n++; else if (x.k === 'op' && x.v === '}' && --n < 0) return { kind: 'compile', message: 'class, interface, enum, or record expected', line: x.line, hint: 'There is one } too many.' };
    return n > 0 ? { kind: 'compile', message: 'reached end of file while parsing', line: t[t.length - 1].line, hint: 'A closing } is missing. Count your braces.' } : null;
  };

  /* Grade code against a reference solution. tests: [[label, statements], ...]; no tests = compare plain output.
   * A mark is printed before the test starts, so output of the student's own statements does not count. The test runs in a
   * method of its own, so its names cannot clash with the student's variables, and the student's own statements are skipped -
   * unless it needs variables of the solution.
   * A method whose body is still empty only fails the tests that call it. */
  const MARK = '\u0001', after = s => { const i = s.indexOf(MARK); return i < 0 ? '' : s.slice(i + 2); };
  A.grade = (J, mine, sol, tests, opt) => {
    opt = opt || {}; const shift = A.shift(opt.pre), last = mine.split('\n').length, go = (src, n) => J.run(src, { files: opt.files, seed: 7, maxMs: opt.maxMs || 1500, stubs: true, skip: n && [shift + 1, shift + n] });
    const list = tests && tests.length ? tests : [['Output', '']], braces = A.braces(J, mine);
    return list.map(([label, t]) => {
      const say = '\nSystem.out.println("' + MARK + '");', own = say + ' test_();\nvoid test_() throws Exception {\n' + t + '\n}', base = A.wrap(opt.pre, sol);
      const alone = t && J.check(base + own).ok, tail = !t ? '' : alone ? own : say + '\n' + t, cut = t ? after : s => s;
      const src = base + tail, want = go(src, alone && sol.split('\n').length), got = go(A.wrap(opt.pre, mine) + tail, alone && last), ok = got.ok && want.ok && A.norm(cut(got.out)) === A.norm(cut(want.out));
      let err = A.ownErr(got.error, shift, last); if (err && !err.line) { if (braces && err.kind === 'compile') err = braces; else err.inTest = true; }
      return { label, test: t, ok, want: cut(want.out), got: cut(got.out), err, wantErr: want.error, src, raw: want.out };
    });
  };

  /* A task that gives a value (`int ticket = 29;`) must be solved for every value. also: [[{ 'ticket = 29': 'ticket = 39' }, 'message'], ...]
   * runs the program once more with the new text in place of the old one, and the sample solution, too. Returns '' or the message. */
  A.vary = (code, x) => { for (const k in x) { const c = code.replace(new RegExp('(^|\\W)' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s*') + '(?!\\w)', 'g'), (m, a) => a + x[k]); if (c === code) return null; code = c; } return code; };
  A.unlike = (J, o, code, [x, say]) => {
    const gone = Object.keys(x).find(k => A.vary(code, { [k]: '' }) === null); if (gone) return 'The output is right. Now put the line with `' + gone + '` back. Your program must work with other values, too.';
    const go = c => J.run(A.wrap(o.pre, A.vary(c, x)), { files: o.files, seed: 7, maxMs: 1500 }), got = go(code); return got.ok && A.norm(got.out) === A.norm(go(o.sol).out) ? '' : say;
  };

  /* Things that readers score and that can be read off the code. A rubric line says what to look at:
   * see: ['class'] | ['fields'] all instance variables, private and not static | ['ctor'] | ['method', name...] public, right types |
   * ['calls', name...] the given methods are called, and the code compiles. Returns '' or the reason why the point is not given. */
  A.unseen = (J, f, r, code) => {
    if (!r.see) return ''; const hand = 'check by hand', [kind, ...names] = r.see;
    if (kind === 'calls') {
      const bare = code.replace(/"(\\.|[^"\\\n])*"|\/\/.*|\/\*[^]*?\*\//g, ' '), miss = names.find(n => !new RegExp('\\b' + n + '\\s*\\(').test(bare));
      return miss ? 'no call of `' + miss + '`' : J.check(A.wrap(f.pre, code), { stubs: true }).ok ? '' : hand;
    }
    const all = J.inspect(code), want = J.inspect(f.sol).classes[0]; if (!all) return hand;
    const c = all.classes.find(x => x.name === want.name), types = x => x.params.join(', '); if (!c) return 'no class `' + want.name + '`';
    if (kind === 'fields') {
      const own = c.fields.filter(x => !(x.static && x.final)), s = own.find(x => x.static), p = own.find(x => !x.private);
      return s ? '`' + s.name + '` is `static`' : p ? '`' + p.name + '` is not `private`' : own.length < want.fields.length ? 'an instance variable is missing' : '';
    }
    if (kind === 'ctor') {
      const k = c.ctors.find(x => types(x) === types(want.ctors[0]));
      return k ? k.private ? 'the constructor is `private`' : '' : c.methods.some(x => x.name === c.name) ? 'a constructor has no return type' : 'no constructor with the parameter `' + types(want.ctors[0]) + '`';
    }
    if (kind === 'method') for (const n of names) {
      const w = want.methods.find(x => x.name === n), m = c.methods.find(x => x.name === n);
      if (!m) return 'no method `' + n + '`'; if (!m.public) return '`' + n + '` is not `public`'; if (m.static) return '`' + n + '` is `static`'; if (m.ret !== w.ret || types(m) !== types(w)) return '`' + n + '` has a wrong type in its header';
    }
    return '';
  };
  /* points that can be given without a reader: a rubric line names its tests in `by`. With `see` alone it needs no test, with neither it needs all of them */
  A.autoPts = (J, f, g, code) => f.rubric.map(r => { const by = r.by || (r.see ? [] : null); return g.every(t => t.ok || by && !by.includes(t.label)) && !A.unseen(J, f, r, code) ? 1 : 0; });
  if (typeof module === 'object' && module.exports) module.exports = A;
})(typeof globalThis !== 'undefined' ? globalThis : this);
