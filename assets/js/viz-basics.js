/* viz-basics.js - the interactive models in the lessons of Units 1 and 2. models.js computes, this file draws.
 *   collapse  evaluate an expression operator by operator       live    code with sliders: which lines run, how often
 *   robot     real Java that moves a robot                       ring    int values from MIN_VALUE to MAX_VALUE
 *   random    from Math.random() to a range                      cuts    substring as two cuts
 *   paint     a condition decides which cells get colour      flow    a diagram of steps, decisions and loops (still)
 * Every model but flow calls o.done(ok) once and has a small still form for covers (mini: 1). root.solve() plays it with the right answers;
 * scripts/browser-lesson-check.cjs uses that.
 */
(function (A) {
  'use strict';
  const h = A.h, V = A.viz, M = A.model, J = window.JavaLite, { stem, fb, say, choices } = A.vizkit, md = s => A.md(s), hush = b => { b.className = 'feedback'; };
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, ended = o => { let u = false; return ok => { if (!u) { u = true; if (o.done) o.done(ok); } }; };
  const marks = l => A.esc(l).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>'), around = x => '\u0001' + x + '\u0002';

  /* tasks of a model: one after the other, all of them visible */
  const tasks = (list, end) => {
    let k = 0; const el = h('ol.tk', list.map(t => h('li', h('span.tick'), h('span', { html: A.inline(t) })))), li = [...el.children], paint = () => li.forEach((l, i) => { l.classList.toggle('done', i < k); l.classList.toggle('cur', i === k); if (i < k && !l.firstChild.firstChild) l.firstChild.append(A.icon('check')); });
    paint(); return { el, at: () => k, over: () => k >= list.length, next: () => { k++; paint(); if (k === list.length) end(); }, again: () => { k = 0; li.forEach(l => l.firstChild.replaceChildren()); paint(); } };
  };

  /* ---------------------------------------------------------------- collapse: { list: ['7 + 3 * 2', ['a / b', 'note at the end']], pre, q, why } */
  V.collapse = o => {
    const list = o.list.map(x => Array.isArray(x) ? x : [x]), make = i => M.expr(J, list[i][0], list[i][2] || o.pre);
    if (o.mini) return h('ol.trail.cov', M.trail(make(0), around).map(l => h('li', { html: marks(l) })));
    const fin = ended(o), box = fb(), row = h('div.xrow', { role: 'group', 'aria-label': 'Expression' }), trail = h('ol.trail'), num = h('span.num'); let k = 0, t, done, last, miss = 0, over;
    const chip = (v, ty, name, hot) => h('span.xv' + (hot ? '.hot' : '') + (ty === 'boolean' ? '.' + v : ''), h('small', name ? name + ' is' : '\u00a0'), h('b', v), h('small', ty));
    const dom = n => {
      if (n.leaf || done.has(n)) return chip(n.v, n.ty, n.name, n === last);
      const out = [], cut = M.cut(n, done) && !n.kids[0].leaf; let at = n.s;
      const gap = (text, op) => { if (!op) return text.trim() && h('span.xp', text.trim()); const i = text.indexOf(n.op), a = text.slice(0, i).trim(), z = text.slice(i + n.op.length).trim(), b = h('button.xo' + (n.cast || n.call ? '.long' : ''), { type: 'button', 'aria-label': 'Work out ' + t.src.slice(n.s, n.e), onclick: e => press(n, b, e) }, n.op); b._n = n; return [a && h('span.xp', a), b, z && h('span.xp', z)]; };
      n.kids.forEach((c, i) => { out.push(gap(t.src.slice(at, c.s), i === n.gap)); const d = dom(c); out.push(cut && i === 1 ? h('span.xdead', { title: 'Java does not look here' }, d) : d); at = c.e; });
      out.push(gap(t.src.slice(at, n.e), n.gap === n.kids.length)); return out;
    };
    const flat = x => [].concat(x).flatMap(y => Array.isArray(y) ? flat(y) : [y]).filter(Boolean), draw = () => { row.replaceChildren(...flat(dom(t.top))); num.textContent = list.length > 1 ? k + 1 + ' of ' + list.length : ''; };
    const start = i => { k = i; t = make(k); done = new Set(); last = null; over = false; trail.replaceChildren(h('li', { html: marks(t.src) })); hush(box); go.hidden = true; help.hidden = false; draw(); };
    const end = (ok, text) => { over = true; help.hidden = true; go.hidden = k === list.length - 1; say(box, ok, md(text)); if (k === list.length - 1) fin(miss === 0); };
    const press = (n, b, e) => {
      if (over || e && e.detail > 1) return; const w = M.wait(t, n, done); if (w) { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return say(box, false, md(w)); }
      if (n.err) { row.replaceChildren(h('span.xv.boom', h('small', '\u00a0'), h('b', n.err.type), h('small', 'the program stops'))); return end(true, list[k][1] || '`' + n.err.message + '`'); }
      done.add(n); last = n; trail.append(h('li', { html: marks(M.text(t, done, n, around)) })); hush(box); draw(); if (e && !e.detail && row.querySelector('.xo')) row.querySelector('.xo').focus();
      if (done.has(t.top)) end(true, list[k][1] || (k === list.length - 1 && o.why) || 'The value is `' + t.top.v + '`, type `' + t.top.ty + '`.'); else if (o.say) say(box, true, md('`' + n.v + '` is ' + (/^[aeiou]/.test(n.ty) ? 'an' : 'a') + ' `' + n.ty + '`.'));
    };
    const go = A.btn('Next one', () => start(k + 1), { cls: 'go' }), help = A.btn('Do one step for me', e => { if (e.detail > 1) return; miss++; const n = M.next(t, done); if (n) press(n); }, { icon: 'step', cls: 'quiet' }); go.hidden = true;
    const el = h('div.w.model.xw', stem(o.q || 'Click the operator that Java works out **next**. Keep going until one value is left.', 'Evaluate'), h('div.lv', h('div', row, box, h('div.bar', go, help, A.btn('Start over', () => start(k), { icon: 'reset', cls: 'quiet' }), h('span.sp'), num)), h('div', h('div.mem-h', 'On paper'), trail)));
    start(0);
    el.solve = () => { for (let i = 0; i < list.length; i++) { if (i) go.click(); const all = [...row.querySelectorAll('.xo')], early = all.find(b => M.wait(t, b._n, done)); if (early) { early.click(); if (!box.classList.contains('no')) return 'an operator that has to wait is accepted'; } for (let g = 0; !over && g < 60; g++) { const n = M.next(t, done), b = [...row.querySelectorAll('.xo')].find(x => x._n === n); if (!b) return 'no operator to click in ' + list[i][0]; b.click(); } if (!over) return 'the expression does not end'; } return ''; };
    return el;
  };

  /* -------------------------------------------------------- live: { vars, code, goals: [{ t, ...see M.hit }], q, why, pre } */
  const knob = (v, x, on) => {
    const m = /^(\w+) (\w+)$/.exec(v[0]), name = h('code', m[1] + ' ' + m[2] + ' =');
    if (m[1] === 'boolean' || m[1] === 'String') { const list = M.values(v), show = list.map(y => m[1] === 'String' ? JSON.stringify(y) : String(y)), bar = choices(v[0], show, i => on(list[i], true), list.indexOf(x)); return { el: h('div.knob', name, bar), set: y => { [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', i === list.indexOf(y))); } }; }
    const step = v[4] || 1, dec = m[1] === 'double', text = y => dec ? (Number.isInteger(+y) ? y + '.0' : String(+(+y).toFixed(4))) : String(y), val = h('output', text(x)), rng = h('input', { type: 'range', min: v[1], max: v[2], step, value: x, 'aria-label': m[2], oninput: () => { val.textContent = text(+rng.value); on(+rng.value, false); }, onchange: () => on(+rng.value, true) });
    const nudge = d => { const y = Math.max(v[1], Math.min(v[2], +(+rng.value + d * step).toFixed(4))); rng.value = y; val.textContent = text(y); on(y, true); };
    return { el: h('div.knob', name, val, A.btn('\u2212', () => nudge(-1), { cls: 'tiny', aria: 'less ' + m[2] }), rng, A.btn('+', () => nudge(1), { cls: 'tiny', aria: 'more ' + m[2] })), set: y => { rng.value = y; val.textContent = text(y); } };
  };
  V.live = o => {
    const fin = ended(o), vals = M.first(o), lines = o.code.split('\n'), code = A.code(o.code), rows = [...code.querySelectorAll('.ln')], cnt = rows.map(r => { const c = h('span.cnt'); r.append(c); return c; }), out = h('pre.out'), err = h('div'), box = fb(), goals = o.goals || [], loops = lines.some(l => M.isHead(l) === 'loop');
    const paint = () => {
      const x = M.live(J, o, vals); rows.forEach((r, i) => { const l = lines[i], n = x.n[i + 1], brace = /^\s*\}?\s*$/.test(l) || /^\s*\} else \{$/.test(l), hd = M.isHead(l), nx = lines[i + 1] || ''; r.classList.toggle('ran', !brace && n > 0); r.classList.toggle('idle', !brace && !n); cnt[i].textContent = brace || !n ? '' : hd === 'loop' ? 'checked ' + n + '\u00d7' : hd === 'if' ? (n === 1 ? (x.n[i + 2] ? 'true' : 'false') : M.isHead(nx) === 'loop' ? 'checked ' + n + '\u00d7' : 'true ' + (x.n[i + 2] || 0) + ' of ' + n) : loops ? n + '\u00d7' : ''; });
      out.textContent = x.r.out.length > 900 ? x.r.out.slice(0, 900) + '\u2026' : x.r.out; out.classList.toggle('mute', !x.r.out); if (!x.r.out) out.textContent = '(nothing printed)'; err.replaceChildren(x.r.error ? A.errorBox(x.r.error) : ''); return x;
    };
    const list = tasks(goals.map(g => g.t), () => { fin(true); say(box, true, md(o.why || 'All found. Keep playing with the values if you like.')); more.hidden = true; });
    const test = () => { const x = paint(), g = goals[list.at()]; if (!g || !M.hit(g, x, vals)) return false; list.next(); if (!list.over()) say(box, true, md(g.why || 'Found: ' + o.vars.map((v, i) => '`' + v[0].split(' ')[1] + ' = ' + (typeof vals[i] === 'string' ? JSON.stringify(vals[i]) : vals[i]) + '`').join(', ') + '.')); return true; };
    const knobs = o.vars.map((v, i) => knob(v, vals[i], (x, end) => { vals[i] = x; if (end) test(); else paint(); })), more = A.btn('Show one answer', () => { const g = goals[list.at()], a = g && M.solve(J, o, g); if (!a) return; fin(false); a.forEach((x, i) => { vals[i] = x; knobs[i].set(x); }); test(); }, { cls: 'quiet' }); more.hidden = !goals.length;
    paint(); const el = h('div.w.model', stem(o.q || 'Change the values and watch which lines run.', goals.length ? 'Find' : 'Play'), h('div.lv', h('div', h('div.knobs', knobs.map(k => k.el)), code), h('div', goals.length ? list.el : null, h('div.mem-h', 'Output'), out, err)), box, h('div.bar', more));
    el.solve = () => { for (let i = 0; i < goals.length; i++) { const a = M.solve(J, o, goals[i]); if (!a) return 'no value reaches goal ' + (i + 1); a.forEach((x, j) => { vals[j] = x; knobs[j].set(x); }); if (!test()) return 'goal ' + (i + 1) + ' is not accepted'; } return ''; };
    return el;
  };

  /* ------------------------------------------ robot: { maps: [[rows], ...], run: start code, sol, q, why, hint, must, mustnot } */
  const TURN = [0, 90, 180, 270];
  const board = map => {
    const w = map[0].length, H = map.length, cells = map.flatMap((r, y) => [...r].map((c, x) => c === '#' ? h('rect.wall', { x: x + .02, y: y + .02, width: .96, height: .96, rx: .12 }) : h('rect.floor', { x: x + .02, y: y + .02, width: .96, height: .96, rx: .08 })));
    const gi = map.join('').indexOf('G'), flag = h('g', { transform: 'translate(' + gi % w + ' ' + Math.floor(gi / w) + ')' }, h('path.pole', { d: 'M.3 .85V.15' }), h('path.flag', { d: 'M.3 .15H.8L.66 .32L.8 .5H.3z' })), path = h('path.trace', { d: '' });
    const body = h('g.botb', h('rect', { x: .16, y: .16, width: .68, height: .68, rx: .2 }), h('path', { d: 'M.42 .32L.7 .5L.42 .68z' })), bot = h('g.bot', body);
    const put = (at, d) => { bot.setAttribute('transform', 'translate(' + at % w + ' ' + Math.floor(at / w) + ') rotate(' + TURN[d] + ' .5 .5)'); };
    const mid = at => (at % w + .5) + ' ' + (Math.floor(at / w) + .5);
    return { el: h('svg.board', { viewBox: '0 0 ' + w + ' ' + H, role: 'img', 'aria-label': 'Map with walls, a robot and a flag' }, cells, path, bot, flag), put, trace: l => path.setAttribute('d', l.length ? 'M' + l.map(mid).join('L') : ''), crash: on => bot.classList.toggle('hit', on) };
  };
  V.robot = o => {
    const maps = o.maps || [o.map]; if (o.mini) { const b = board(maps[0]), r = M.robot(J, maps[0], o.run || ''); b.put(r.start.at, r.start.d); if (o.sol) { const s = M.robot(J, maps[0], o.sol); b.trace([s.start.at].concat(s.moves.filter(m => m.a === 'F').map(m => m.at))); } return b.el; }
    const fin = ended(o), box = fb(), errs = h('div'), sol = h('div.sol'), place = h('div'), tabs = h('div.choices'); let m = 0, b, timer = null, tries = 0, ready = null;
    const ed = A.editor({ value: o.run, key: o.key, rows: o.rows || 7, onrun: () => run(), oninput: () => { stop(); fresh(); } });
    const stop = () => { clearInterval(timer); timer = null; }, fresh = () => { ready = null; ed.now(0); errs.replaceChildren(); hush(box); const s = M.robot(J, maps[m], '').start; b.put(s.at, s.d); b.trace([]); b.crash(false); }, open = i => { stop(); m = i; b = board(maps[i]); place.replaceChildren(b.el); [...tabs.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); fresh(); };
    if (maps.length > 1) maps.forEach((_, i) => tabs.append(h('button.bin', { type: 'button', 'aria-pressed': 'false', onclick: () => open(i) }, 'Map ' + (i + 1))));
    const verdict = r => {
      ed.now(0); errs.replaceChildren(r.out ? h('pre.out', r.out) : ''); if (r.error) { ed.mark(r.error.line); errs.append(A.errorBox(r.error)); }
      if (r.error && r.error.kind === 'compile') return say(box, false, md('**Syntax error.** The compiler found it before the robot moved at all.'));
      if (r.error && r.error.kind === 'limit') return say(box, false, md('**The program never ends.** The robot did ' + r.moves.length + ' moves and still had more to do.'));
      if (r.error) { b.crash(true); return say(box, false, md('**Run-time error.** The program started, then stopped in the middle, at line ' + r.error.line + '.')); }
      if (!r.home) return say(box, false, md('**Logic error.** The program ran to its end without any message, but the robot is not at the flag. Java did exactly what you wrote. Only you know what you wanted.'));
      const src = ed.get().replace(/\/\*[^]*?\*\/|\/\/.*$/gm, ''), rule = (o.must || []).find(x => !new RegExp(x[0]).test(src)) || (o.mustnot || []).find(x => new RegExp(x[0]).test(src));
      const bad = maps.findIndex((x, i) => i !== m && !M.robot(J, x, ed.get()).home); if (bad >= 0) { say(box, false, md('Map ' + (m + 1) + ' is solved. But the same program fails on **map ' + (bad + 1) + '**. Open that map and run it there.')); return; }
      if (rule) return say(box, false, md(rule[1]));
      say(box, true, md(o.why || 'The robot is at the flag.')); fin(true);
    };
    const play = (r, step) => { let i = 0; const spots = [r.start.at], one = () => { const x = r.moves[i++]; if (!x) { stop(); ready = null; verdict(r); return false; } ed.now(x.line); if (x.a === 'F') { spots.push(x.at); b.trace(spots); } b.put(x.at, x.d); return true; }; if (step) return one; const ms = Math.max(50, Math.min(330, 7000 / (r.moves.length || 1))); timer = setInterval(() => { if (!place.isConnected) return stop(); one(); }, ms); };
    const run = now => { stop(); fresh(); tries++; const r = M.robot(J, maps[m], ed.get()); if (r.error && r.error.kind === 'compile' || now || still()) { const spots = [r.start.at].concat(r.moves.filter(x => x.a === 'F').map(x => x.at)), l = r.moves[r.moves.length - 1]; b.trace(spots); if (l) b.put(l.at, l.d); return verdict(r); } if (r.moves.length > 120) r.moves.length = 120; play(r); };
    const step = () => { stop(); if (!ready) { fresh(); const r = M.robot(J, maps[m], ed.get()); if (r.error && r.error.kind === 'compile') { tries++; return verdict(r); } ready = play(r, true); } ready(); };
    const hints = [].concat(o.hint || []), hintBox = h('div.hints'); let hn = 0; const hb = hints.length ? A.btn('Hint', () => { if (hn < hints.length) hintBox.append(h('p', { html: '<b>Hint ' + (hn + 1) + '.</b> ' + A.inline(hints[hn++]) })); hb.disabled = hn >= hints.length; }, { icon: 'tip', cls: 'quiet' }) : null;
    const el = h('div.w.model', stem(o.q, 'Drive'), h('div.lv', h('div', ed.el, h('div.bar', A.btn('Run', () => run(), { icon: 'play', cls: 'run', title: 'Ctrl + Enter' }), A.btn('One step', step, { icon: 'step', cls: 'quiet' }), hb, h('span.sp'), o.sol && A.btn('Solution', () => { if (!tries) return sol.replaceChildren(h('p.quiet', 'Run your own version once first. Then the solution opens.')); if (sol.dataset.on) { delete sol.dataset.on; return sol.replaceChildren(); } sol.dataset.on = 1; sol.replaceChildren(h('div.mem-h', 'One solution'), A.code(o.sol)); fin(false); }, { cls: 'quiet' }), A.btn('Reset', () => { if (ed.changed() && !confirm('Replace your code with the starting code?')) return; stop(); ed.reset(); fresh(); }, { icon: 'reset', cls: 'quiet' })), hintBox), h('div', maps.length > 1 ? tabs : null, place)), errs, box, sol);
    open(0); el.solve = () => { if (!o.sol) return ''; run(true); if (box.classList.contains('yes')) return 'the starting code already works'; ed.set(o.sol); run(true); return box.classList.contains('yes') ? '' : 'the solution is not accepted: ' + box.textContent; }; return el;
  };

  /* ------------------------------------------------------------------------------ ring: all int values in a circle */
  const MAX = 2147483647, MIN = -2147483648, big = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009').replace('-', '\u2212');
  const ringPic = n => {
    const pos = (v, r) => { const a = v / 4294967296 * 2 * Math.PI; return [(50 + r * Math.sin(a)).toFixed(2), (50 - r * Math.cos(a)).toFixed(2)]; }, tick = (v, t, cls) => { const [x, y] = pos(v, 34), [p, q] = pos(v, 38), [a, b] = pos(v, 43); return [h('line.rt', { x1: x, y1: y, x2: p, y2: q }), h('text.rgl' + (cls || ''), { x: a, y: b }, t)]; };
    const dot = h('circle.rd', { r: 3.4 }), hand = h('line.rh', { x1: 50, y1: 50 }), set = v => { const [x, y] = pos(v, 36); dot.setAttribute('cx', x); dot.setAttribute('cy', y); hand.setAttribute('x2', x); hand.setAttribute('y2', y); }; set(n);
    return { set, el: h('svg.ringp', { viewBox: '-14 -2 128 106', role: 'img', 'aria-label': 'All int values arranged in a circle: after the largest value comes the smallest' }, h('path.rpos', { d: 'M50 14A36 36 0 0 1 50 86' }), h('path.rneg', { d: 'M50 86A36 36 0 0 1 50 14' }), h('line.seam', { x1: 50, y1: 80, x2: 50, y2: 94 }), tick(0, '0'), tick(1e9, '1 billion', '.st'), tick(2e9, '2 billion', '.st'), tick(-1e9, '\u22121 billion', '.en'), tick(-2e9, '\u22122 billion', '.en'), h('text.rgl.st', { x: 53, y: 101 }, 'MAX_VALUE'), h('text.rgl.en', { x: 47, y: 101 }, 'MIN_VALUE'), hand, dot) };
  };
  V.ring = o => {
    if (o.mini) return ringPic(MAX - 9e7).el; const fin = ended(o), box = fb(), pic = ringPic(0), val = h('b.rnum', '0'), line = h('code', 'int n = 0;'); let n = 0;
    const list = tasks(['Use only the + buttons until `n` is **negative**.', 'Set `n` to `Integer.MAX_VALUE`, then add 1.', 'Set `n` to `Integer.MIN_VALUE`, then subtract 1.'], () => { fin(true); say(box, true, md('The values form a circle. One step past an end, the program goes on at the other end. Java gives **no error**: the result is simply not the number you expected.')); });
    const set = (x, text) => { const from = n; n = x | 0; pic.set(n); val.textContent = big(n); val.classList.toggle('neg', n < 0); line.textContent = text; hush(box); const k = list.at(), over = n !== x; if (over) say(box, false, md('`' + big(from) + '` ' + (x > from ? 'plus' : 'minus') + ' `' + big(Math.abs(x - from)) + '` does not fit into an `int`. The result went around the circle.')); if (k === 0 && x > from && from >= 0 && n < 0 || k === 1 && from === MAX && x === MAX + 1 || k === 2 && from === MIN && x === MIN - 1) list.next(); };
    const add = k => A.btn((k < 0 ? '\u2212 ' : '+ ') + big(Math.abs(k)), () => set(n + k, 'n = n ' + (k < 0 ? '- ' : '+ ') + Math.abs(k) + ';')), to = (v, t) => A.btn(t, () => set(v, 'n = ' + t + ';'), { cls: 'quiet' });
    const el = h('div.w.model', stem(o.q || 'An `int` has 4 bytes of memory. That is enough for a little over 4 billion different values, and not one more.', 'Try'), h('div.lv', h('div', list.el, h('div.rval', line, val), h('div.bar', add(1), add(1000000000), add(-1), add(-1000000000)), h('div.bar', to(MAX, 'Integer.MAX_VALUE'), to(MIN, 'Integer.MIN_VALUE'), to(0, '0'))), pic.el), box);
    el.solve = () => { const b = t => [...el.querySelectorAll('button')].find(x => x.textContent === t).click(); for (let i = 0; i < 3; i++) b('+ ' + big(1000000000)); b('Integer.MAX_VALUE'); b('+ 1'); b('Integer.MIN_VALUE'); b('\u2212 1'); return list.over() ? '' : 'the tasks of the ring do not end'; }; return el;
  };

  /* ------------------------------------------------------- random: { goals: [['a die', 1, 6], ...] } */
  V.random = o => {
    const fin = ended(o), LO = -5, HI = 31, box = fb(), hist = h('div.rh-w'), pc = x => (x - LO + .5) / (HI - LO + 1) * 100 + '%', axis = () => h('div.nl-x', Array.from({ length: HI - LO + 1 }, (_, i) => i + LO).map(x => h('span', { style: 'left:' + pc(x) }, x % 5 ? '' : String(x)))); let n = 1, k = 0, wrong = false;
    const bar = to => h('div.nl', h('i.seg', { style: 'left:' + pc(0) + ';width:' + to / (HI - LO + 1) * 100 + '%' }), h('i.end', { style: 'left:' + pc(0) }), h('i.end.open', { style: 'left:' + pc(to) })), dots = (from, m) => h('div.nl', Array.from({ length: m }, (_, i) => h('i.pt', { style: 'left:' + pc(from + i) })));
    const rows = h('div.rnd'), nEl = h('output'), kEl = h('output'), mk = (el, f, a) => h('span.nudge', A.btn('\u2212', () => f(-1), { cls: 'tiny', aria: 'less ' + a }), el, A.btn('+', () => f(1), { cls: 'tiny', aria: 'more ' + a }));
    const expr = h('div.rexpr'), paint = () => {
      nEl.textContent = n; kEl.textContent = k; const c = t => h('code', t); expr.replaceChildren(...(wrong ? [c('(int) Math.random() *'), nC, c('+'), kC] : [c('(int) (Math.random() *'), nC, c(') +'), kC])); hist.replaceChildren();
      const row = (t, d) => h('div.rr', h('span', { html: A.inline(t) }), d); rows.replaceChildren(row('`Math.random()`', bar(1)), wrong ? row('`(int)`: always 0', dots(0, 1)) : row('`* ' + n + '`', bar(n)), wrong ? row('`* ' + n + '`: still 0', dots(0, 1)) : row('`(int)` cuts off', dots(0, n)), row('`+ ' + k + '`', dots(k, wrong ? 1 : n)), h('div.rr', h('span'), axis()));
    };
    const nC = mk(nEl, d => { n = Math.max(1, Math.min(20, n + d)); test(); }, 'factor'), kC = mk(kEl, d => { k = Math.max(-5, Math.min(12, k + d)); test(); }, 'shift');
    const goals = o.goals, list = tasks(goals.map(g => g[0]), () => { fin(true); say(box, true, md(o.why || 'The factor is the **number of values**: high − low + 1. The number you add is the **smallest value**.')); }), test = () => { paint(); const g = goals[list.at()]; if (g && !wrong && k === g[1] && n === g[2] - g[1] + 1) { list.next(); if (!list.over()) say(box, true, md('Right: ' + n + ' different values, starting at ' + k + '.')); } else if (!list.over()) hush(box); };
    const roll = () => { const c = {}, m = 300; for (let i = 0; i < m; i++) { const r = wrong ? Math.trunc(Math.random()) * n + k : Math.trunc(Math.random() * n) + k; c[r] = (c[r] || 0) + 1; } const top = Math.max(...Object.values(c)); hist.replaceChildren(h('div.rr', h('span', '300 rolls'), h('div.hg', Object.entries(c).map(([x, y]) => h('i', { style: 'left:' + pc(+x) + ';height:' + y / top * 100 + '%', title: x + ': ' + y + ' times' }))))); };
    const trap = A.btn('Forget the parentheses', () => { wrong = !wrong; trap.setAttribute('aria-pressed', wrong); const over = list.at(); test(); if (list.at() === over) say(box, !wrong, md(wrong ? '`(int) Math.random()` casts first. A number below 1 becomes 0, every time. Then 0 times ' + n + ' is 0. Roll and see.' : 'Parentheses are back: multiply first, then cast.')); }, { cls: 'quiet' });
    const el = h('div.w.model', stem(o.q || 'Set the two numbers so that the last row shows exactly the values you want.', 'Build'), list.el, expr, rows, hist, h('div.bar', A.btn('Roll 300 times', roll, { icon: 'play', cls: 'main' }), trap), box); paint();
    el.solve = () => { for (const g of goals) { n = g[2] - g[1] + 1; k = g[1]; test(); } roll(); return list.over() ? '' : 'the ranges are not accepted'; }; return el;
  };

  /* ------------------------------------------------------- cuts: { s: 'education', goals: ['cat', ...] } */
  V.cuts = o => {
    const s = o.s, N = s.length, fin = ended(o), box = fb(), name = o.name || 's'; let a = o.at ? o.at[0] : null, b = o.at ? o.at[1] : null;
    const strip = h('div.cutw', { style: '--n:' + N }), draw = () => { const x = a === null ? -1 : Math.min(a, b === null ? a : b), y = b === null ? -1 : Math.max(a, b); strip.replaceChildren(...[...s].map((c, i) => h('span.cl' + (b !== null && b >= a && i >= x && i < y ? '.in' : ''), { style: '--i:' + i }, h('b', c === ' ' ? '\u2423' : c), h('small', String(i)))), ...Array.from({ length: N + 1 }, (_, i) => h('button.cp' + (i === a || i === b ? '.on' : ''), { type: 'button', style: '--i:' + i, 'aria-label': 'cut at ' + i, onclick: () => pick(i) }, h('span', String(i))))); };
    if (o.mini) { draw(); strip.querySelectorAll('button').forEach(x => { x.tabIndex = -1; x.disabled = true; }); return h('div.cutm', strip, h('code', name + '.substring(' + a + ', ' + b + ')')); }
    const res = h('div.cutr'), tell = () => {
      if (a === null) return res.replaceChildren(h('span.quiet', 'Click a cutting place, then a second one.')); if (b === null) return res.replaceChildren(h('code', name + '.substring(' + a + ', …)'), h('span.quiet', 'Now the second cut.'));
      const r = J.run('String ' + name + ' = ' + JSON.stringify(s) + ';\nSystem.out.print(' + name + '.substring(' + a + ', ' + b + '));'); if (r.error) return res.replaceChildren(h('code', name + '.substring(' + a + ', ' + b + ')'), h('span.bad', r.error.message.replace(/^java\.lang\./, '')));
      res.replaceChildren(h('code', name + '.substring(' + a + ', ' + b + ')'), h('b', JSON.stringify(r.out)), h('span.quiet', b + ' \u2212 ' + a + ' = ' + A.plural(b - a, 'character')), b === N && a < N ? h('span', 'or shorter: ', h('code', name + '.substring(' + a + ')')) : '');
    };
    const list = tasks(o.goals.map(g => 'Cut out `"' + g + '"`.'), () => { fin(miss === 0); say(box, true, md(o.why || 'The first number is where the piece **starts**. The second is where the next piece would start: that letter is not included.')); }); let miss = 0;
    const pick = i => { if (a === null || b !== null) { a = i; b = null; hush(box); } else b = i; draw(); tell(); const g = o.goals[list.at()]; if (b === null || g === undefined) return; const got = b >= a ? s.slice(a, b) : null; if (got === g) { list.next(); if (!list.over()) say(box, true, md('Yes: `"' + g + '"`.')); } else { miss++; say(box, false, md(got === null ? 'The second cut lies before the first one. Java throws an exception.' : got === g.slice(0, -1) || got === s.slice(a, a + g.length - 1) && s.slice(a, a + g.length) === g ? 'One letter is missing at the end. The letter **at** the second number is not included.' : 'That gives `"' + got + '"`. The task is `"' + g + '"`.')); } };
    draw(); tell(); const el = h('div.w.model', stem(o.q || 'Click two cutting places.', 'Cut'), h('div.lv', h('div', h('div', h('code', 'String ' + name + ' = ' + JSON.stringify(s) + ';')), strip, res), list.el), box);
    el.solve = () => { const at = i => strip.querySelectorAll('.cp')[i].click(); at(0); at(N); for (const g of o.goals) { const i = s.indexOf(g); if (i < 0) return g + ' is not in ' + s; at(i); at(i + g.length); } return list.over() ? '' : 'the cuts are not accepted'; }; return el;
  };

  /* --------------------------------- paint: { rows, cols, goals: [{ t, is: 'r == c', tip, no: [regex, msg] }] } or { from, to, v: 'x', goals }
   * ink: ['Y', 'B'] gives painted and empty cells the colours of A.pixels, for all pictures or for one goal */
  V.paint = o => {
    const line = o.rows === undefined, W = line ? o.to - o.from + 1 : o.cols, H = line ? 1 : o.rows, bitsOf = c => M.paint(J, o, c);
    const grid = (bits, want, ink) => h('div.pg' + (line ? '.one' : ''), { style: '--n:' + W, role: 'img', 'aria-label': 'Grid of cells' }, line ? null : [h('span'), Array.from({ length: W }, (_, c) => h('span.ax', String(c)))], Array.from({ length: H }, (_, r) => [line ? null : h('span.ax', String(r)), Array.from({ length: W }, (_, c) => { const i = r * W + c, on = bits[i] === '1', bad = want && bits && bits[i] !== want[i], x = bits && (ink || o.ink); return h('i' + (on ? '.on' : '') + (bad ? '.bad' : ''), x ? { style: 'border-color:transparent;background:' + A.PX[x[on ? 0 : 1]] } : null, line ? String(o.from + c) : ''); })]));
    if (o.mini) return h('div.pm', grid(bitsOf(o.is).bits), h('code', o.is));
    const fin = ended(o), box = fb(), goals = o.goals, a = h('div'), b = h('div'), inp = h('input.ans', { type: 'text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', 'aria-label': 'Condition', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') go(); } }); let miss = 0, bad = 0;
    const list = tasks(goals.map(g => g.t), () => { fin(miss === 0); say(box, true, md(o.why || 'All pictures are painted.')); tip.hidden = show.hidden = true; }), cur = () => goals[list.at()], fresh = () => { bad = 0; show.hidden = true; const g = cur(); if (!g) return; tip.hidden = !g.tip; a.replaceChildren(h('div.mem-h', 'Target'), grid(bitsOf(g.is).bits, null, g.ink)); b.replaceChildren(h('div.mem-h', 'Yours'), grid('')); inp.value = ''; };
    const go = () => {
      const g = cur(), c = inp.value.trim().replace(/^if\s*(?=\()/, ''); if (!c) return inp.focus(); const r = bitsOf(c); if (r.error) { miss++; return say(box, false, md('`' + r.error.message.split('\n').slice(0, 2).join(' ').replace(/\s+/g, ' ') + '`' + (r.error.hint ? '\n\n' + r.error.hint : ''))); }
      if (!g) { hush(box); a.replaceChildren(); return b.replaceChildren(h('div.mem-h', 'Yours'), grid(r.bits)); } const want = bitsOf(g.is).bits;
      b.replaceChildren(h('div.mem-h', 'Yours'), grid(r.bits, want, g.ink)); const more = [...want].filter((x, i) => x === '0' && r.bits[i] === '1').length, less = [...want].filter((x, i) => x === '1' && r.bits[i] === '0').length;
      if (more || less) { miss++; bad++; show.hidden = bad < 2; return say(box, false, md([more ? '**' + more + '** painted, but should be empty' : '', less ? '**' + less + '** empty, but should be painted' : ''].filter(Boolean).join('; ') + '. The wrong cells have a red frame.')); }
      if (g.no && new RegExp(g.no[0]).test(c)) return say(box, false, md(g.no[1])); const last = g; list.next(); if (!list.over()) { fresh(); say(box, true, md(last.why || 'Yes: `' + c + '`.')); }
    };
    const tip = A.btn('Hint', () => { if (cur()) say(box, true, md(cur().tip)); }, { icon: 'tip', cls: 'quiet' }), show = A.btn('Show one answer', () => { miss++; inp.value = cur().is; go(); }, { cls: 'quiet' });
    const el = h('div.w.model', stem(o.q || 'A cell is painted if the condition is `true`. Write the condition for each picture.', 'Paint'), h('div.lv' + (line ? '.flat' : ''), h('div', list.el, h('div.bar', h('code', 'if ('), inp, h('code', ')'), A.btn('Paint', go, { icon: 'play', cls: 'run' }), tip, show)), h('div.pp', a, b)), box); fresh();
    el.solve = () => { inp.value = line ? (o.v || 'x') + ' == -99' : 'r == -99'; go(); for (let i = 0; i < goals.length; i++) { inp.value = goals[i].is; go(); if (list.at() !== i + 1) return 'the key of picture ' + (i + 1) + ' is not accepted: ' + box.textContent; } return ''; }; return el;
  };

  /* flow: { steps: ['Boil water', { if: 'Raining?', yes: [..], no: [..] }, { loop: 'Dishes left?', body: [..] }], row: 1 } */
  V.flow = o => {
    const step = t => h('div.fstep', { html: A.inline(t) }), head = (t, no) => h('div.fhead', h('div.fdw', h('div.fdec', h('span', { html: A.inline(t) })), no && h('b.fno', 'no'))), line = (c, t) => h('i.' + c, t && h('b', t)), list = l => h('div.flist', l.map((x, i) => [i > 0 && line('farr'), item(x)]));
    const way = (t, l) => h('div', l && l.length ? [line('farr', t), list(l)] : line('fline', t));   // one branch; an empty one is only a line
    const item = x => typeof x === 'string' ? step(x) : x.if ? h('div.fif', head(x.if), h('div.fbr', way('yes', x.yes), way('no', x.no))) : h('div.floop', head(x.loop, 1), h('div.fbody', line('farr', 'yes'), list(x.body)), h('div.fexit'));
    return h('div.flow' + (o.row ? '.frow' : ''), { role: 'img', 'aria-label': o.label || 'Diagram of the steps' }, list(o.steps));
  };
})(window.APCSA);
