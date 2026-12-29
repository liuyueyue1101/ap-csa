/* models.js - what the interactive models of Units 1 and 2 compute. viz-basics.js draws them.
 * No DOM code here: scripts/content-check.cjs uses the same functions to prove that every task in a lesson can be solved.
 * J is the engine (java.js).
 */
(function (root) {
  'use strict';
  const A = root.APCSA = root.APCSA || {}, M = A.model = {};

  /* ------------------------------------------------ an expression, evaluated one operator at a time
   * M.expr gives a tree. Leaves are literals and variables; every other node is one thing Java has to work out: an operator, a cast or
   * a method call. Value, type and a possible exception of each node come from the engine. */
  const RANK = { '*': 6, '/': 6, '%': 6, '+': 5, '-': 5, '<': 4, '>': 4, '<=': 4, '>=': 4, '==': 3, '!=': 3, '&&': 2, '||': 1 };
  const TYPE = ['int', 'double', 'boolean', 'String'].map(t => 'String ty_(' + t + ' x) { return "' + t + '"; }').join('\n') + '\n';
  M.expr = (J, src, pre) => {
    const W = 'System.out.print(', all = [], head = (pre ? pre + '\n' : '') + TYPE, cut = n => src.slice(n.s, n.e);
    const node = (n, up) => {
      const m = { up, s: n.s - W.length, e: n.e - W.length, paren: !!n.paren, kids: [] }, kids = l => { m.kids = l.map(k => node(k, m)); };
      if (n.k === 'lit' || n.k === 'name' || n.k === 'un' && n.op === '-' && n.x.k === 'lit') { m.leaf = true; if (n.k === 'name') m.name = n.id; }
      else if (n.k === 'bin') { m.op = n.op; m.rank = RANK[n.op]; m.gap = 1; kids([n.a, n.b]); }
      else if (n.k === 'un') { m.op = n.op; m.rank = 7; m.gap = 0; kids([n.x]); }
      else if (n.k === 'cast') { m.op = '(' + n.ty + ')'; m.rank = 7; m.gap = 0; m.cast = true; kids([n.x]); }
      else if (n.k === 'call') { const own = !n.obj || n.obj.k === 'name' && /^[A-Z]/.test(n.obj.id); m.call = true; m.op = (own ? n.obj ? n.obj.id + '.' : '' : '.') + n.id; m.gap = own ? 0 : 1; kids((own ? [] : [n.obj]).concat(n.args)); }
      else throw new Error('collapse cannot show ' + n.k + ' in ' + src);
      const r = J.run(head + 'System.out.print(ty_(' + cut(m) + ') + "|" + (' + cut(m) + '));', { maxMs: 500 });
      if (r.error && r.error.kind !== 'runtime') throw new Error(cut(m) + ': ' + r.error.message);
      if (r.error) m.err = r.error; else { m.ty = r.out.slice(0, r.out.indexOf('|')); m.v = r.out.slice(r.out.indexOf('|') + 1); if (m.ty === 'String') m.v = JSON.stringify(m.v); }
      all.push(m); return m;                    // children first, left to right: the order in which Java works
    };
    const top = node(J.parse(W + src + ');').body[0].x.args[0], null); return { src, top, all, ops: all.filter(n => !n.leaf) };
  };
  const logic = n => n.op === '&&' || n.op === '||', kept = (n, done) => n.leaf || done.has(n);
  /* && with false on the left, || with true on the left: decided, the right side is never looked at */
  M.cut = (n, done) => logic(n) && kept(n.kids[0], done) && n.kids[0].v === String(n.op === '||');
  /* '' if this operator can be worked out now, otherwise the reason why it has to wait */
  M.wait = (t, n, done) => {
    const bare = x => (x.paren ? t.src.slice(x.s, x.e).replace(/^\(\s*|\s*\)$/g, '') : t.src.slice(x.s, x.e)), ups = []; for (let c = n, p = n.up; p; c = p, p = p.up) if (logic(p) && c === p.kids[1]) ups.unshift(p);
    for (const p of ups) {
      if (M.cut(p, done)) return 'The left side of `' + p.op + '` is already `' + p.kids[0].v + '`, so Java does not look at this part at all. Click `' + p.op + '`.';
      if (!kept(p.kids[0], done)) return 'Java finishes the left side of `' + p.op + '` first. It may not need this part at all.';
    }
    if (M.cut(n, done)) return ''; const c = n.kids.find(k => !kept(k, done)); if (!c) return '';
    if (c.paren) return 'Parentheses first: work out `(' + bare(c) + ')` before you use its value.';
    if (n.call) return 'The method can only start when everything in its parentheses is one value. Work out `' + bare(c) + '` first.';
    if (c.call) return 'The method call `' + bare(c) + '` has to return its value first.';
    if (c.rank > n.rank) return (c.cast ? 'A cast' : '`' + c.op + '`') + ' ranks above `' + n.op + '`. Work out `' + bare(c) + '` first.';
    return (c.op === n.op ? 'Two times `' + n.op + '`' : '`' + c.op + '` and `' + n.op + '` have the same rank') + ': Java works from left to right. `' + bare(c) + '` comes first.';
  };
  M.next = (t, done) => t.ops.find(n => !done.has(n) && !M.wait(t, n, done));
  /* the expression as it stands, with finished parts replaced by their values. mark(text) is put around the newest value */
  M.text = (t, done, last, mark) => { const f = n => { if (kept(n, done) && !n.leaf) return n === last && mark ? mark(n.v) : n.v; if (n.leaf || !n.kids.length) return t.src.slice(n.s, n.e); let at = n.s, s = ''; n.kids.forEach(k => { s += t.src.slice(at, k.s) + f(k); at = k.e; }); return s + t.src.slice(at, n.e); }; return f(t.top); };
  /* the whole way at once: list of lines */
  M.trail = (t, mark) => { const done = new Set(), out = [t.src]; for (let n; !done.has(t.top) && (n = M.next(t, done)) && !n.err;) { done.add(n); out.push(M.text(t, done, n, mark)); } return out; };

  /* --------------------------------------------------------------- code with sliders
   * vars: ['int score', low, high, start, step] | ['double x', low, high, start, step] | ['boolean hungry', start] | ['String word', start] */
  const lit = (v, x) => /^String/.test(v[0]) ? JSON.stringify(x) : /^double/.test(v[0]) ? (Number.isInteger(+x) ? x + '.0' : String(+(+x).toFixed(4))) : String(x);
  M.decl = (o, vals) => o.vars.map((v, i) => v[0] + ' = ' + lit(v, vals[i]) + ';').join('\n');
  M.first = o => o.vars.map(v => /^(int|double)/.test(v[0]) ? v[3] : v[1]);
  M.live = (J, o, vals) => {
    const head = (o.pre ? o.pre + '\n' : '') + M.decl(o, vals) + '\n', k = head.split('\n').length - 1, r = J.run(head + o.code, { maxMs: 400, maxSteps: 40000, seed: o.seed }), n = {};
    o.code.split('\n').forEach((l, i) => { const c = r.counts[i + 1 + k] || 0; n[i + 1] = /^\s*for\b/.test(l) ? Math.floor(c / 2) : c; });          // a for line runs init, checks and updates: half of them are checks
    r.error = A.ownErr(r.error, k); return { r, n, out: A.norm(r.out) };
  };
  M.isHead = l => /^\s*(\} else )?if\b/.test(l) ? 'if' : /^\s*(for|while)\b/.test(l) ? 'loop' : '';
  /* goal: { t: text, out: 'printed text', runs: [lines], skips: [lines], n: [line, times], err: 'runtime' | 'limit', at: [values] } */
  M.hit = (g, x, vals) => (g.out === undefined || x.r.ok && x.out === g.out) && (g.runs || []).every(l => x.n[l] > 0) && (g.skips || []).every(l => x.r.ok && !x.n[l]) && (!g.n || x.r.ok && x.n[g.n[0]] === g.n[1]) && (g.err ? !!x.r.error && x.r.error.kind === g.err : true) && (!g.at || String(g.at) === String(vals)) && (!g.in || vals[0] >= g.in[0] && vals[0] <= g.in[1]);
  M.values = v => /^boolean/.test(v[0]) ? [true, false] : /^String/.test(v[0]) ? v.slice(1) : Array.from({ length: Math.floor((v[2] - v[1]) / (v[4] || 1) + 1e-9) + 1 }, (_, i) => +(v[1] + i * (v[4] || 1)).toFixed(4));
  M.solve = (J, o, g) => { let all = [[]]; for (const v of o.vars) all = all.flatMap(a => M.values(v).map(x => a.concat([x]))); return all.find(a => M.hit(g, M.live(J, o, a), a)) || null; };

  /* ------------------------------------------------------------------- the robot
   * map: rows of # wall, . floor, G goal and one of > v < ^ for the start. The student's code is real Java that uses a class Robot. */
  const DIR = '>v<^', TAG = '\u0002';
  M.robotJava = map => {
    const w = map[0].length, all = map.join(''), at = [...all].findIndex(c => DIR.includes(c));
    return 'class Robot {\n    private String map = "' + all.replace(/[>v<^]/, '.') + '"; private int at = ' + at + '; private int d = ' + DIR.indexOf(all[at]) + ';\n    private int next() { return at + (d == 0 ? 1 : d == 1 ? ' + w + ' : d == 2 ? -1 : -' + w + '); }\n    public boolean wallAhead() { return map.substring(next(), next() + 1).equals("#"); }\n    public boolean atGoal() { return map.substring(at, at + 1).equals("G"); }\n    public void turnLeft() { System.out.print("' + TAG + 'L"); d = (d + 3) % 4; }\n    public void turnRight() { System.out.print("' + TAG + 'R"); d = (d + 1) % 4; }\n    public void forward() { if (wallAhead()) { System.out.print("' + TAG + 'X"); int[] crash = new int[0]; crash[0] = 1; } System.out.print("' + TAG + 'F"); at = next(); }\n}\nRobot bot = new Robot();';
  };
  /* -> { moves: [{ a, line, at, d }], home, error }: a is F forward, L, R turn, X crash */
  M.robot = (J, map, code) => {
    const pre = M.robotJava(map) + '\n', k = pre.split('\n').length - 1, r = J.run(pre + code, { trace: true, maxSnaps: 6000, maxSteps: 60000, maxMs: 1500 }), w = map[0].length, all = map.join(''), moves = [];
    let at = [...all].findIndex(c => DIR.includes(c)), d = DIR.indexOf(all[at]), seen = 0; const start = { at, d };
    r.error = A.ownErr(r.error, k); if (!r.trace) return { moves, start, home: false, error: r.error, out: '' };
    for (const s of r.trace) while (seen < s.out) { const a = r.out[seen] === TAG ? r.out[seen + 1] : ''; if (!a) { seen++; continue; } seen += 2; const f = s.frames.filter(x => !/^Robot\./.test(x.m)).pop(); if (a === 'L') d = (d + 3) % 4; if (a === 'R') d = (d + 1) % 4; if (a === 'F') at += [1, w, -1, -w][d]; moves.push({ a, line: f ? f.line - k : 0, at, d }); }
    const last = moves[moves.length - 1]; let error = r.error; if (last && last.a === 'X') error = { kind: 'runtime', line: last.line, type: 'IllegalStateException', message: 'java.lang.IllegalStateException: the robot hit a wall', hint: 'The program stopped in the middle. The lines after this one were not executed.' };
    return { moves, start, home: all[at] === 'G' && !error, error, out: r.out.replace(new RegExp(TAG + '.', 'g'), '') };
  };

  /* ------------------------------------------------------- painting with a condition
   * o.rows and o.cols with the variables r and c, or o.from and o.to with the variable o.v (default x) */
  M.paint = (J, o, cond) => {
    const line = o.rows === undefined, body = 'if (' + cond + ') {\nSystem.out.print("1");\n} else {\nSystem.out.print("0");\n}\n', v = o.v || 'x';
    const src = (o.pre ? o.pre + '\n' : '') + (line ? 'for (int ' + v + ' = ' + o.from + '; ' + v + ' <= ' + o.to + '; ' + v + '++) {\n' + body + '}' : 'for (int r = 0; r < ' + o.rows + '; r++) {\nfor (int c = 0; c < ' + o.cols + '; c++) {\n' + body + '}\n}');
    const r = J.run(src, { maxMs: 500 }); return { ok: r.ok, error: r.error, src, bits: r.ok ? r.out : '' };
  };

  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
