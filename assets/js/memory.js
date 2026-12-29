/* memory.js - step through a program: current line, call stack, objects, arrays, lists, files and output */
(function (A) {
  'use strict';
  const h = A.h, COLORS = ['#1F4FD1', '#B5179E', '#0B7A75', '#C2410C', '#6D28D9', '#2F7D32', '#A16207'];
  const unq = s => String(s).trim().replace(/^["']|["']$/g, '');

  /* value a quiz stop asks about: v = variable or variable.field after the statement, out = text it prints, cond = truth value */
  A.quizAnswer = (res, i, q) => {
    const tr = res.trace, d = tr[i].frames.length; let j = i + 1;
    if (q.cond) return / is (true|false)$/.test((tr[j] || {}).note || '') ? RegExp.$1 : null;
    while (j < tr.length - 1 && tr[j].frames.length > d) j++;
    const s = tr[j]; if (!s) return null;
    if (q.out) return res.out.slice(tr[i].out, s.out).replace(/\n$/, '');
    const [name, ...path] = q.v.split('.'), f = s.frames[Math.min(d, s.frames.length) - 1]; let v = f && (f.vars.find(x => x.n === name) || {}).v;
    for (const p of path) { const o = v && s.heap[v.r]; if (!o) return null; if (o.f) v = (o.f.find(x => x.n === p) || {}).v; else if (p === 'size' || p === 'length') return String(o.a.length); else v = o.a[+p]; }
    if (v && v.r) { const o = s.heap[v.r]; return o.a ? '[' + o.a.map(x => unq(x.p)).join(', ') + ']' : null; }
    return v ? unq(v.p) : null;
  };
  A.quizStops = (res, quiz) => { const at = new Map(), hits = {}; res.trace.forEach((s, i) => { const n = hits[s.line] = (hits[s.line] || 0) + 1; (quiz || []).forEach(q => { if (q.line === s.line && (q.hit || 1) === n) at.set(i, q); }); }); return at; };

  function say(a, b) {                          // what changed between two snapshots
    const out = []; if (!a) return ['Ready. The highlighted line runs next.'];
    if (b.note) out.push(b.note);
    const da = a.frames.length, db = b.frames.length, fa = a.frames, fb = b.frames, txt = v => v.r ? 'a reference' : v.p;
    if (db > da) out.push('Calls ' + fb[db - 1].m);
    const n = Math.min(da, db);
    if (n) { const x = fa[n - 1].vars, y = fb[n - 1].vars; for (const v of y) { const o = x.find(k => k.n === v.n); if (!o) out.push(v.v.u ? v.n + ' is declared, no value yet' : v.n + (v.v.r ? ' refers to ' + kind(b.heap[v.v.r]) : ' is ' + v.v.p)); else if (o.v.p !== v.v.p || o.v.r !== v.v.r) out.push(v.v.r ? v.n + ' now refers to ' + kind(b.heap[v.v.r]) : v.n + ' changes from ' + txt(o.v) + ' to ' + v.v.p); } }
    for (const id in b.heap) {
      const o = b.heap[id], p = a.heap[id];
      if (!p) { if (!out.some(t => t.includes('refers to'))) out.push('New object: ' + kind(o)); continue; }
      if (o.f) o.f.forEach((f, i) => { const q = p.f[i]; if (q && (q.v.p !== f.v.p || q.v.r !== f.v.r)) out.push(o.cls + '.' + f.n + (f.v.r ? ' now refers to ' + kind(b.heap[f.v.r]) : ' becomes ' + f.v.p)); });
      if (o.a) { if (o.a.length !== p.a.length) out.push('The list now has ' + o.a.length + (o.a.length === 1 ? ' element' : ' elements')); else o.a.forEach((c, i) => { if (c.p !== p.a[i].p || c.r !== p.a[i].r) out.push('Element ' + i + ' becomes ' + (c.r ? 'a reference' : c.p)); }); }
    }
    for (const s of b.statics) { const q = a.statics.find(k => k.cls === s.cls && k.n === s.n); if (q && q.v.p !== s.v.p) out.push(s.cls + '.' + s.n + ' becomes ' + s.v.p); }
    return out.slice(0, 4);
  }
  const kind = o => !o ? 'an object' : o.k === 'obj' ? 'a ' + o.cls + ' object' : o.k === 'list' ? 'an ArrayList' : o.k === 'arr' ? 'an array' : o.k === 'scan' ? 'a Scanner' : 'a String';

  function draw(box, s, prev, wires) {
    const color = id => COLORS[(id - 1) % COLORS.length], old = (get) => { try { return prev ? get(prev) : null; } catch (e) { return null; } };
    const val = (v, was) => { const ch = was && (was.p !== v.p || was.r !== v.r) ? '.chg' : ''; return v.r ? h('span.ref' + ch, { 'data-to': v.r, style: '--c:' + color(v.r), title: 'reference to object ' + v.r }, String(v.r)) : h('span.val' + (v.z ? '.nul' : '') + (v.u ? '.unset' : '') + ch, v.u ? 'no value' : v.p); };
    const row = (n, v, was, t) => h('div.var', h('span.vn', { title: t || null }, n), val(v, was));
    const used = {}; const count = v => { if (v.r) used[v.r] = (used[v.r] || 0) + 1; };
    s.frames.forEach(f => f.vars.forEach(x => count(x.v))); s.statics.forEach(x => count(x.v)); Object.values(s.heap).forEach(o => { (o.f || []).forEach(x => count(x.v)); (o.a || []).forEach(count); });
    const inGrid = new Set(), isGrid = o => o.k === 'arr' && /\[\]$/.test(o.ety) && o.a.length && o.a.every(c => c.r && used[c.r] === 1 && s.heap[c.r].a && s.heap[c.r].a.length && s.heap[c.r].a.every(x => !x.r));
    Object.values(s.heap).forEach(o => { if (isGrid(o)) o.a.forEach(c => inGrid.add(c.r)); });
    const badge = o => h('span.badge', { style: '--c:' + color(o.id) }, String(o.id));
    const card = o => {
      const p = old(q => q.heap[o.id]); let body, name;
      if (o.k === 'obj') { name = o.cls; body = o.f.length ? o.f.map((f, i) => row(f.n, f.v, p && p.f[i] && p.f[i].v, f.t)) : h('div.novar', 'no instance variables'); }
      else if (o.k === 'str') { name = 'String'; body = h('span.val', JSON.stringify(o.v)); }
      else if (o.k === 'scan') { name = 'Scanner' + (o.closed ? ' (closed)' : ''); body = h('pre.file-text', h('span.read', o.t.slice(0, o.p).replace(/\n/g, '\u21b5\n')), h('span.cursor'), o.t.slice(o.p).replace(/\n/g, '\u21b5\n')); }
      else if (isGrid(o)) { name = o.ety.replace('[]', '') + '[' + o.a.length + '][' + s.heap[o.a[0].r].a.length + ']'; body = h('table.grid', h('tr', h('th'), s.heap[o.a[0].r].a.map((_, c) => h('th', String(c)))), o.a.map((c, r) => h('tr', h('th', String(r)), s.heap[c.r].a.map((x, k) => h('td', val(x, old(q => q.heap[c.r].a[k]))))))); }
      else { name = o.k === 'list' ? 'ArrayList' : o.ety + '[]'; body = o.a.length ? h('div.cells', o.a.map((c, i) => h('div.cell', h('span.ix', String(i)), val(c, p && p.a.length === o.a.length && p.a[i])))) : h('div.novar', 'empty'); name += o.k === 'list' ? ', size ' + o.a.length : ', length ' + o.a.length; }
      return h('div.obj' + (p === undefined && prev ? '.new' : ''), { 'data-obj': o.id, style: '--c:' + color(o.id) }, h('div.obj-h', badge(o), h('span', name)), body);
    };
    const st = {}; s.statics.forEach(x => (st[x.cls] = st[x.cls] || []).push(x));
    box.frames.replaceChildren(...Object.keys(st).map(c => h('div.frame.cls', h('div.frame-h', 'class ' + c), st[c].map(x => row(x.n, x.v, old(q => q.statics.find(k => k.cls === c && k.n === x.n).v))))),
      ...s.frames.map((f, i) => h('div.frame' + (i === s.frames.length - 1 ? '.on' : ''), h('div.frame-h', f.m + (i < s.frames.length - 1 ? ' (waiting, line ' + f.line + ')' : '')), f.vars.length ? f.vars.map(x => row(x.n, x.v, old(q => q.frames[i].m === f.m && q.frames[i].vars.find(k => k.n === x.n).v), x.t)) : h('div.novar', 'no variables yet'))).reverse());
    const objs = Object.values(s.heap).filter(o => !inGrid.has(o.id)).sort((a, b) => a.id - b.id);
    box.heap.replaceChildren(...objs.map(card)); box.heapWrap.hidden = !objs.length && !box.sticky; if (objs.length) box.sticky = true;
    wires();
  }
  function wire(svg, mem) {                     // arrows from reference dots to the objects
    const m = mem.getBoundingClientRect(); if (!m.width) return; svg.setAttribute('width', m.width); svg.setAttribute('height', mem.scrollHeight); svg.replaceChildren();
    mem.querySelectorAll('.ref').forEach(r => {
      const t = mem.querySelector('[data-obj="' + r.dataset.to + '"]'); if (!t || t.contains(r)) return;
      const a = r.getBoundingClientRect(), b = t.getBoundingClientRect(), x1 = a.right - m.left, y1 = a.top + a.height / 2 - m.top, inHeap = r.closest('.obj'); if (b.left < a.right && !inHeap) return;
      const y2 = b.top + 17 - m.top; let d, x2 = b.left - m.left - 3;
      if (!inHeap) { const k = Math.max(18, (x2 - x1) * .5); d = 'M' + x1 + ' ' + y1 + 'C' + (x1 + k) + ' ' + y1 + ' ' + (x2 - k) + ' ' + y2 + ' ' + x2 + ' ' + y2; }
      else { const lane = b.left - m.left - 12 - (r.dataset.to % 3) * 4, x0 = a.left - m.left; d = b.left > a.right + 8 ? 'M' + x1 + ' ' + y1 + 'C' + (x1 + 24) + ' ' + y1 + ' ' + (x2 - 24) + ' ' + y2 + ' ' + x2 + ' ' + y2 : 'M' + x0 + ' ' + y1 + 'C' + lane + ' ' + y1 + ' ' + lane + ' ' + y2 + ' ' + x2 + ' ' + y2; }
      svg.append(h('path', { d, fill: 'none', stroke: getComputedStyle(r).getPropertyValue('--c'), 'stroke-width': 2 }), h('path', { d: 'M' + (x2 - 7) + ' ' + (y2 - 5) + 'L' + (x2 + 1) + ' ' + y2 + 'L' + (x2 - 7) + ' ' + (y2 + 5) + 'z', fill: getComputedStyle(r).getPropertyValue('--c') }));
    });
  }

  A.errorBox = (e, o) => h('div.err', { role: 'alert' }, h('div.err-h', e.kind === 'compile' ? 'Does not compile' : e.kind === 'limit' ? 'Stopped' : e.kind === 'empty' ? 'Not written yet' : 'Stopped by an exception', e.line && !(o && o.noline) && !e.inTest ? h('span.at', 'line ' + e.line) : null), h('pre', e.message), e.hint && h('p', e.hint));

  A.stepper = (src, o) => {
    o = o || {}; src = src.replace(/^\n+|\s+$/g, '');
    const res = JavaLite.run(src, { trace: true, files: o.files, seed: o.seed === undefined ? 7 : o.seed, maxSnaps: 900, showStrings: o.strings, maxMs: 2500, stubs: o.stubs, stdin: o.stdin });
    if (!res.trace) return h('div.stepper', A.code(src, { hl: res.error.line }), A.errorBox(res.error));
    const tr = res.trace, stops = A.quizStops(res, o.quiz), done = new Set(), n = tr.length, code = A.code(src, { file: o.file }), rows = [...code.querySelectorAll('.ln')], starts = []; let i = 0, timer = null, right = 0;
    src.split('\n').reduce((p, l) => { starts.push(p); return p + l.length + 1; }, 0); const plain = A.codeLines(src);
    const box = { frames: h('div.frames'), heap: h('div.heap') }; box.heapWrap = h('div.heap-w', h('div.mem-h', 'Objects'), box.heap);
    const svg = h('svg.wires', { 'aria-hidden': 'true' }), mem = h('div.mem', h('div.frames-w', h('div.mem-h', 'Variables'), box.frames), box.heapWrap, svg), out = h('pre.out'), msg = h('div.say', { 'aria-live': 'polite' }), ask = h('div.stop', { hidden: true });
    const range = h('input', { type: 'range', min: 0, max: n - 1, value: 0, 'aria-label': 'Step', oninput: () => { stop(); show(+range.value); } }), num = h('span.num');
    const play = A.btn('Play', () => timer ? stop() : start(), { icon: 'play', cls: 'quiet' }), fwd = A.btn('Step', () => { stop(); next(); }, { icon: 'next', cls: 'main' }), bk = A.btn('Back', () => { stop(); show(i - 1); }, { icon: 'back', cls: 'quiet' });
    const usesOut = /System\.out/.test(src);
    const root = h('div.stepper' + (o.wide ? '.wide' : ''), { tabindex: '-1', onkeydown: e => { if (e.target.matches('input:not([type=range]),textarea')) return; if (e.key === 'ArrowRight') { next(); e.preventDefault(); e.stopPropagation(); } if (e.key === 'ArrowLeft') { show(i - 1); e.preventDefault(); e.stopPropagation(); } } },
      h('div.st-main', h('div.st-left', code, usesOut && h('div.outw', h('div.mem-h', 'Output'), out)), mem), msg, ask, h('div.st-bar', bk, fwd, play, range, num));
    const wires = () => requestAnimationFrame(() => wire(svg, mem));
    function show(k) {
      k = Math.max(0, Math.min(n - 1, k)); const s = tr[k], p = k ? tr[k - 1] : null; i = k; ask.hidden = true; fwd.hidden = false;
      rows.forEach((r, x) => { const on = !s.end && x + 1 === s.line, bad = s.end && s.error && x + 1 === s.line; r.classList.toggle('now', on); r.classList.toggle('bad', !!bad); const tx = r.lastChild, a = starts[x], hit = !s.end && s.e > a && s.s < a + (r._len || (r._len = src.split('\n')[x].length)); if (hit) { tx.innerHTML = A.codeLines(src, [s.s, s.e])[x] || ' '; r._m = 1; } else if (r._m) { tx.innerHTML = plain[x] || ' '; r._m = 0; } });
      const cur = rows[s.line - 1]; if (cur) { const c = code.querySelector('.lines'), see = () => { const t = cur.offsetTop - c.offsetTop; if (t < c.scrollTop + 30 || t > c.scrollTop + c.clientHeight - 60) c.scrollTop = k ? t - c.clientHeight / 2 : t - c.clientHeight + 80; }; if (k) see(); else requestAnimationFrame(see); }   // step 0: keep as much of the classes above in view as possible
      draw(box, s, p, wires); const text = res.out.slice(0, s.out), pl = p ? p.out : 0; out.replaceChildren(text.slice(0, pl), h('b', text.slice(pl))); out.scrollTop = out.scrollHeight;
      const l = say(p, s); if (s.end) l.push(s.error ? s.error.message : res.truncated ? 'This recording stops here.' : 'The program is finished.'); msg.replaceChildren(...l.map(t => h('span' + (s.end && s.error && t === s.error.message ? '.bad' : ''), t))); if (s.end && s.error && s.error.hint) msg.append(h('span', s.error.hint));
      if (k === n - 1 ? document.activeElement === fwd : !k && document.activeElement === bk) root.focus({ preventScroll: true }); range.value = k; num.textContent = 'Step ' + k + ' of ' + (n - 1); bk.disabled = k === 0; fwd.disabled = k === n - 1; if (k === n - 1) { stop(); if (o.onend) { o.onend(right, stops.size); o.onend = null; } }
    }
    function next() {
      const q = stops.get(i); if (!q || done.has(i)) return show(i + 1);
      stop(); const want = A.quizAnswer(res, i, q), at = i, inp = h('input.ans', { type: 'text', autocapitalize: 'off', size: 12, autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Your prediction', onkeydown: e => { if (e.key === 'Enter') go(); e.stopPropagation(); } });
      const fb = h('span.fb'), text = q.q || (q.out ? 'What will this line print?' : q.cond ? 'Is this condition true or false?' : 'What will `' + q.v + '` be after this line runs?');
      const go = () => { if (!inp.value.trim()) return; const ok = unq(inp.value).replace(/\s+/g, ' ') === String(want).replace(/\s+/g, ' ').trim(); done.add(at); if (ok) right++; if (o.onquiz) o.onquiz(ok); show(at + 1); ask.replaceChildren(h('span.fb.' + (ok ? 'yes' : 'no'), ok ? 'Correct.' : 'It is ' + want + '. Look at what this line did, then keep going.')); ask.hidden = false; root.focus(); };
      ask.replaceChildren(h('span', { html: A.inline(text) }), inp, A.btn('Check', go, { cls: 'main' }), fb); ask.hidden = false; fwd.hidden = true; inp.focus();
    }
    function start() { if (i === n - 1) show(0); play.lastChild.textContent = 'Pause'; timer = setInterval(() => { if (!root.isConnected) return stop(); if (stops.has(i) && !done.has(i)) next(); else show(i + 1); }, 1000); }
    function stop() { if (timer) clearInterval(timer); timer = null; play.lastChild.textContent = 'Play'; }
    if (window.ResizeObserver) new ResizeObserver(() => wire(svg, mem)).observe(mem);
    show(0); root.result = res; root.showStep = show; return root;
  };
})(window.APCSA);
