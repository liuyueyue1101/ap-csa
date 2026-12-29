/* widgets.js - editor, code runner and the question types used in lessons, practice sets and the FRQ lab.
 * Every interactive widget calls o.done(firstTryCorrect) once.
 */
(function (A) {
  'use strict';
  const h = A.h, W = A.W = {}, once = o => { let u = false; return (ok, k) => { if (!u) { u = true; if (o.done) o.done(ok, k); } }; };
  const fbBox = () => h('div.feedback', { 'aria-live': 'polite' });
  const say = (box, ok, html) => { box.className = 'feedback show ' + (ok ? 'yes' : 'no'); box.replaceChildren(A.icon(ok ? 'check' : 'x'), h('div', { html })); };
  const files = f => h('div.files', Object.entries(f).map(([n, t]) => h('figure', h('figcaption', n), h('pre', t))));
  const stem = (q, kind) => h('div.stem', h('span.kind', kind), h('div', { html: A.md(q) }));
  A.ui = { once, fbBox, say, stem };

  /* ---------------------------------------------------------------- editor */
  A.editor = o => {
    const saved = o.key && A.store.get('code-' + o.key, null), ta = h('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': o.label || 'Java code editor', readonly: o.readonly || null }), pre = h('pre', { 'aria-hidden': 'true' }), gut = h('div.gut', { 'aria-hidden': 'true' });
    let bad = 0, cur = 0; const src0 = o.value.replace(/^\n+|\s+$/g, '') + '\n';
    const paint = () => { const v = ta.value, ls = o.plain ? v.split('\n').map(A.esc) : A.codeLines(v); while (ls.length < (o.rows || 4)) ls.push(''); pre.innerHTML = ls.map((l, i) => '<span class="el' + (i + 1 === bad ? ' bad' : i + 1 === cur ? ' now' : '') + '">' + (l || ' ') + '</span>').join('\n'); gut.replaceChildren(...ls.map((_, i) => h('span' + (i + 1 === bad ? '.bad' : ''), String(i + 1)))); };
    const ins = t => { if (!document.execCommand || !document.execCommand('insertText', false, t)) { const a = ta.selectionStart; ta.setRangeText(t, a, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
    const lineStart = p => ta.value.lastIndexOf('\n', p - 1) + 1; let free = false;
    ta.addEventListener('keydown', e => {
      e.stopPropagation(); if (o.readonly) return; const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
      if (e.key === 'Escape') { free = true; return; }
      if (e.key === 'Tab' && !free) { e.preventDefault(); const s = lineStart(a); if (e.shiftKey) { const m = /^ {1,4}/.exec(v.slice(s)); if (m) { ta.setSelectionRange(s, s + m[0].length); ins(''); ta.setSelectionRange(Math.max(s, a - m[0].length), Math.max(s, b - m[0].length)); } } else if (v.slice(a, b).includes('\n')) { const t = v.slice(s, b); ta.setSelectionRange(s, b); ins(t.replace(/^/gm, '    ')); } else ins('    '); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (o.onrun) o.onrun(); }
      else if (e.key === 'Enter') { e.preventDefault(); const l = v.slice(lineStart(a), a), ind = /^ */.exec(l)[0], open = /\{\s*$/.test(l); if (open && v[a] === '}') { ins('\n' + ind + '    \n' + ind); ta.setSelectionRange(a + ind.length + 5, a + ind.length + 5); } else ins('\n' + ind + (open ? '    ' : '')); }
      else if (e.key === '}' && a === b && /^ +$/.test(v.slice(lineStart(a), a))) { e.preventDefault(); const s = lineStart(a); ta.setSelectionRange(Math.max(s, a - 4), a); ins('}'); }
      free = false;
    });
    ta.addEventListener('input', () => { bad = cur = 0; paint(); if (o.key) A.store.set('code-' + o.key, ta.value); if (o.oninput) o.oninput(); });
    ta.value = saved !== null && saved !== undefined ? saved : src0; const el = h('div.ed' + (o.plain ? '.plain' : ''), gut, h('div.ed-w', pre, ta)); paint();
    return { el, ta, get: () => ta.value.replace(/\s+$/, ''), set: v => { ta.value = v.replace(/\s+$/, '') + '\n'; bad = 0; paint(); if (o.key) A.store.set('code-' + o.key, ta.value); }, reset: () => { ta.value = src0; bad = 0; paint(); if (o.key) A.store.set('code-' + o.key, src0); }, mark: l => { bad = l; cur = 0; paint(); }, now: l => { cur = l; bad = 0; paint(); }, changed: () => ta.value.trim() !== src0.trim() };
  };

  /* ---------------------------------------------------------------- pixels */
  const PX = { '#': '#10203A', K: '#10203A', R: '#D7263D', G: '#2E9E5B', B: '#1F4FD1', Y: '#FFC629', O: '#FF7A1A', P: '#7C3AED', W: '#FFFFFF', T: '#14A3A8', S: '#F6B79A', N: '#8A5A3B', '.': '#E3EAF5', ' ': 'transparent' };
  A.PX = PX;
  A.pixels = (text, all) => { const rows = A.norm(text).split('\n').filter(r => all || r.length).slice(0, 100).map(r => r.slice(0, 100)), w = Math.max(1, ...rows.map(r => r.length)); return h('svg.pixels', { viewBox: '0 0 ' + w + ' ' + Math.max(1, rows.length), role: 'img', 'aria-label': 'Picture made from the printed characters', 'shape-rendering': 'crispEdges' }, rows.flatMap((r, y) => [...r].map((c, x) => PX[c] !== undefined && c !== ' ' ? h('rect', { x, y, width: 1.02, height: 1.02, fill: PX[c] }) : null))); };

  /* ------------------------------------------------- run, step, and grade
   * o: run (starter), tests, sol, out, hint[], files, pixels, key, pre, ask, rows,
   * must (regex list with messages), see (what a reader checks without running it, as in a rubric) */
  W.run = o => {
    const fin = once(o), outBox = h('div.run-out', { 'aria-live': 'polite' }), graded = !!(o.sol || o.out), hints = [].concat(o.hint || []); let hintN = 0, tries = 0, won = false;
    const ed = A.editor({ value: o.run, key: o.key, rows: o.rows, onrun: () => go() }), keys = o.stdin === undefined ? null : h('textarea.ans', { rows: 2, spellcheck: 'false', 'aria-label': 'Keyboard input', onkeydown: e => e.stopPropagation() }), typed = () => keys ? keys.value : undefined; if (keys) keys.value = o.stdin;
    const hasMain = () => { const p = (() => { try { return JavaLite.parse(ed.get()); } catch (e) { return null; } })(); return !p || p.body.length > 0 || p.methods.some(m => m.name === 'main') || p.classes.some(c => c.methods.some(m => m.name === 'main')); };
    const console_ = r => { const k = []; if (r.out) k.push(o.pixels ? A.pixels(r.out, graded) : null, o.pixels ? h('details', h('summary', 'Printed text'), h('pre.out', r.out)) : h('pre.out', r.out)); else if (!r.error) k.push(h('p.quiet', 'It ran. Nothing was printed.')); if (r.error) k.push(A.errorBox(r.error)); return k; };
    function go() {
      const code = ed.get(); tries++; const kids = []; let ok = null, ran = null; ed.mark(0);
      if (!o.tests || hasMain()) { const r = JavaLite.run((o.pre ? o.pre + '\n' : '') + code, { files: o.files, seed: o.seed, stubs: !!o.tests, stdin: typed() }); if (o.pre) r.error = A.ownErr(r.error, o.pre.split('\n').length); ran = r.error; if (r.error && !(o.tests && r.error.message === 'no main method found')) ed.mark(r.error.line); if (!(o.tests && r.error && r.error.message === 'no main method found')) kids.push(...console_(r)); if (o.out && !o.tests) ok = r.ok && A.norm(r.out) === A.norm(o.out); }
      if (graded && (o.tests || o.sol && !o.out)) {
        const g = A.grade(JavaLite, code, o.sol, o.tests, { files: o.files, pre: o.pre }); ok = g.every(x => x.ok); const ce = g[0].err && g[0].err.kind === 'compile' && !g[0].err.inTest;
        if (ce) { ed.mark(g[0].err.line); if (!kids.length) kids.push(A.errorBox(g[0].err)); } else if (o.tests) { g.forEach(t => { if (ran && t.err && t.err.message === ran.message) t.err.inTest = true; }); kids.push(W.testList(g)); }
      }
      let other = ''; if (ok && !won) for (const x of o.also || []) other = other || A.unlike(JavaLite, o, code, x); if (other) { ok = false; kids.push(h('p.feedback.show.no', A.icon('x'), h('div', { html: A.inline(other) }))); }
      const bare = code.replace(/\/\*[^]*?\*\/|\/\/.*$/gm, ''), miss = (o.must || []).find(m => !new RegExp(m[0]).test(bare)); if (ok && miss) { ok = false; kids.push(h('p.feedback.show.no', A.icon('x'), h('div', { html: A.inline(miss[1]) }))); }
      const no = (o.mustnot || []).find(m => new RegExp(m[0]).test(bare)); if (ok && no) { ok = false; kids.push(h('p.feedback.show.no', A.icon('x'), h('div', { html: A.inline(no[1]) }))); }
      const costs = ok && (o.see || []).map(s => A.unseen(JavaLite, o, { see: s }, code)).find(Boolean); if (costs) { ok = false; kids.push(h('p.feedback.show.no', A.icon('x'), h('div', { html: A.inline('It works. But on the exam this costs a point: ' + costs + '.') }))); }
      if (graded) { if (ok) { kids.push(h('div.feedback.show.yes', A.icon('check'), h('div', { html: A.inline(o.win || 'That works.') }))); fin(true); won = true; } else if (!won && !o.tests && !kids.some(k => k && k.classList && (k.classList.contains('err') || k.classList.contains('feedback')))) kids.push(h('div.feedback.show.no', A.icon('x'), h('div', { html: 'Not the target output yet.' + (o.out ? '' : '') }), o.out || o.sol && !o.pixels ? h('details', h('summary', 'Compare with the target'), h('pre.out', o.out || JavaLite.run((o.pre ? o.pre + '\n' : '') + o.sol, { files: o.files }).out)) : null)); }
      else if (kids.length) fin(true);
      outBox.replaceChildren(...kids.filter(Boolean));
    }
    const slot = h('div'), bar = h('div.bar', A.btn('Run', go, { icon: 'play', cls: 'run', title: 'Ctrl + Enter' }), !o.nostep && A.btn('Step through', () => { const code = (o.pre ? o.pre + '\n' : '') + ed.get() + (o.tests && !hasMain() ? '\n' + o.tests[0][1] : ''); const s = A.stepper(code, { files: o.files, seed: o.seed, stubs: !!o.tests, stdin: typed() }); slot.replaceChildren(h('div.inline-step', s, A.btn('Close', () => slot.replaceChildren(), { cls: 'quiet' }))); }, { icon: 'step', cls: 'quiet' }),
      hints.length > 0 && A.btn('Hint', () => { if (hintN < hints.length) hintBox.append(h('p', { html: '<b>Hint ' + (hintN + 1) + '.</b> ' + A.inline(hints[hintN]) })); hintN++; if (hintN >= hints.length) hb().disabled = true; }, { icon: 'tip', cls: 'quiet.hb' }), h('span.sp'),
      o.sol && A.btn('Solution', () => { if (!tries && !solBox.childNodes.length) { solBox.replaceChildren(h('p.quiet', 'Run your own version once first. Then the solution opens.')); return; } if (solBox.dataset.on) { solBox.replaceChildren(); delete solBox.dataset.on; } else { solBox.dataset.on = 1; solBox.replaceChildren(h('div.mem-h', 'One solution'), A.code(o.sol), o.why ? A.text(o.why) : ''); fin(false); } }, { cls: 'quiet' }), A.btn('Reset', () => { if (!ed.changed() || confirm('Replace your code with the starting code?')) { ed.reset(); outBox.replaceChildren(); won = false; } }, { icon: 'reset', cls: 'quiet' }));
    const hintBox = h('div.hints'), solBox = h('div.sol'), hb = () => bar.querySelector('.hb');
    return h('div.w.runbox', o.q && stem(o.q, graded ? 'Write' : 'Try'), o.files && files(o.files), o.goal && h('div.goal', h('div.mem-h', 'Target'), o.pixels ? A.pixels(o.goal) : h('pre.out', o.goal)), ed.el, keys && h('label.keys', h('span.mem-h', 'Typed on the keyboard'), keys), bar, hintBox, outBox, solBox, slot);
  };
  W.testList = g => h('ul.tests', g.map(t => h('li.' + (t.ok ? 'yes' : 'no'), A.icon(t.ok ? 'check' : 'x'), h('div', h('div.t-l', t.label), !t.ok && h('div.t-d', t.err && !t.err.inTest ? A.errorBox(t.err) : t.err ? h('p', (t.err.message || '').split('\n').slice(0, 2).join(' ')) : [h('div', h('span', 'expected'), h('pre', A.norm(t.want) || '(nothing)')), h('div', h('span', 'yours'), h('pre', A.norm(t.got) || '(nothing)'))]))))) ;

  /* ------------------------------------------------------- multiple choice */
  W.mcq = (q, o) => {
    o = o || {}; const fin = once(o), t0 = Date.now(), order = A.optionOrder(q, o.seed), right = A.rightIndex(q), fb = fbBox(), codey = x => typeof x === 'string' && (/\n/.test(x) || /^```/.test(x)); let first = true, solved = false;
    const opts = order.map((k, i) => { const x = q.o[k], b = h('button.opt', { type: 'button', onclick: () => pick(k, b) }, h('span.let', 'ABCD'[i]), codey(x) ? A.code(x.replace(/^```\n?/, ''), { nonum: 1 }) : typeof x !== 'string' ? A.fig(x) : q.cols ? A.optCols(x) : h('span', { html: A.inline(x) })); return b; });
    function pick(k, b) {
      if (solved) return; const ok = k === right; if (first) { first = false; const s = (Date.now() - t0) / 1000; A.review.log(q, ok, Math.min(s, 600), o.mode); fin(ok, k); }
      if (ok) { solved = true; b.classList.add('yes'); opts.forEach(x => { x.disabled = true; }); say(fb, true, A.md(q.why)); } else { b.classList.add('no'); b.disabled = true; const r = q.no && q.no[q.a === undefined ? k - 1 : k]; say(fb, false, A.md(r || 'Not this one. ' + (q.code ? 'Check the code again.' : 'Try again.'))); }
    }
    const given = [q.uml && A.viz.uml(q.uml), q.table && A.table(q.table), q.files && files(q.files), q.code && A.code(q.code), q.fig && A.fig(q.fig)].filter(Boolean), wide = q.o.some(codey), figs = q.o.some(x => typeof x !== 'string');
    const steps = q.code && o.step !== false && /^(out|rt)$/.test(String(q.v)) ? h('details.stepme', { ontoggle: e => { const d = e.target; if (d.open && d.childNodes.length === 1) d.append(A.stepper((q.pre ? q.pre + '\n' : '') + q.code, { files: q.files })); } }, h('summary', 'Step through this code')) : null;
    const answer = [q.after && A.text(q.after), h('div.opts' + (wide ? '.wide' : figs ? '.figs' : q.cols ? '.cols' : ''), q.cols && A.colsHead(q), opts), fb], broad = Math.max(0, ...(q.code || '').split('\n').map(l => l.length)) > 54;
    return h('div.w.mcq', stem(q.q, o.kind || 'Question'), given.length && !wide && !figs && !broad && !o.stack ? h('div.mq', h('div', given), h('div', answer)) : [given, answer], steps);
  };

  /* --------------------------------------------------------------- predict */
  W.predict = o => {
    const fin = once(o), src = (o.pre ? o.pre + '\n' : '') + o.predict, r = JavaLite.run(src, { files: o.files, seed: o.seed }), want = A.norm(r.out), multi = want.includes('\n'), fb = fbBox(), slot = h('div'); let tries = 0;
    const inp = h(multi ? 'textarea.ans' : 'input.ans', { autocapitalize: 'off', type: multi ? null : 'text', rows: multi ? Math.min(8, want.split('\n').length + 1) : null, spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Your prediction', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter' && (!multi || e.ctrlKey)) check(); } });
    const check = () => { if (!inp.value.trim()) { inp.focus(); return; } const ok = A.norm(inp.value).trim() === want.trim(); tries++; fin(ok && tries === 1); say(fb, ok, ok ? A.md(o.why || 'Yes, that is exactly what it prints.') : 'That is not what it prints. ' + (tries > 1 ? 'Step through it and watch where your version differs.' : 'Trace it once more, one line at a time.')); if (ok || tries > 1) open.hidden = false; };
    const open = A.btn('Step through it', () => { slot.replaceChildren(A.stepper(src, { files: o.files, seed: o.seed })); open.hidden = true; }, { icon: 'step', cls: 'quiet' }); open.hidden = true;
    return h('div.w.predict', stem(o.q || 'Predict the output, then check.', 'Predict'), A.code(o.predict, { hl: o.hl }), h('div.bar', inp, A.btn('Check', check, { cls: 'main' }), open), fb, slot);
  };

  /* ---------------------------------------------- fill in blanks: «a|b» */
  W.fill = o => {
    const fin = once(o), keys = [], ins = [], fb = fbBox(); let tries = 0; const src = o.fill.replace(/«(.+?)»/g, (m, a) => { keys.push(a.split('|')); return 'zq' + (keys.length - 1) + 'qz'; });
    const v = A.code(src); v.querySelectorAll('.tx').forEach(t => { t.innerHTML = t.innerHTML.replace(/(?:<i class="\w*">)?zq(\d+)qz(?:<\/i>)?/g, '<input class="blank" data-i="$1" size="' + '$1' + '">'); }); v.querySelectorAll('.blank').forEach(b => { const k = +b.dataset.i; ins[k] = b; b.size = Math.max(3, ...keys[k].map(x => x.length)) + 1; b.setAttribute('aria-label', 'Blank ' + (k + 1)); b.spellcheck = false; b.autocomplete = 'off'; b.autocapitalize = 'off'; b.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') check(); }); });
    const nz = s => s.replace(/\s+/g, '').replace(/;$/, ''), check = () => { if (ins.every(b => !b.value.trim())) return; tries++; let good = 0; ins.forEach((b, i) => { const ok = keys[i].some(k => nz(k) === nz(b.value)); b.classList.toggle('yes', ok); b.classList.toggle('no', !ok); if (ok) good++; }); const all = good === ins.length; fin(all && tries === 1); say(fb, all, all ? A.md(o.why || 'All blanks are right.') : good + ' of ' + ins.length + ' blanks are right. Fix the red ones.'); if (tries > 1 && !all) show.hidden = false; };
    const show = A.btn('Show answers', () => { ins.forEach((b, i) => { b.value = keys[i][0]; b.classList.remove('no'); b.classList.add('yes'); }); say(fb, true, A.md(o.why || 'Read each answer in place and say why it belongs there.')); }, { cls: 'quiet' }); show.hidden = true;
    return h('div.w.fill', stem(o.q || 'Fill in the blanks.', 'Complete'), v, h('div.bar', A.btn('Check', check, { cls: 'main' }), show), fb);
  };

  /* ------------------------------------- put the lines in order (Parsons) */
  W.order = o => {
    const fin = once(o), good = o.order.map(l => l), all = A.shuffle(good.concat(o.extra || []), A.rng(A.hash(good.join('|')))), bank = h('div.bank', { 'aria-label': 'Available lines' }), mine = h('div.mine', { 'aria-label': 'Your program' }), fb = fbBox(); let tries = 0;
    const chip = l => { const b = h('button.line' + (o.words ? '.words' : ''), { type: 'button', html: o.words ? A.inline(l) : A.codeLines(l.trim())[0] }); b._l = l; b.addEventListener('click', () => { (b.parentNode === bank ? mine : bank).append(b); b.focus({ preventScroll: true }); lay(); }); b.addEventListener('keydown', e => { if (b.parentNode !== mine) return; if (e.key === 'ArrowUp' && b.previousSibling) { b.previousSibling.before(b); b.focus(); e.preventDefault(); lay(); } if (e.key === 'ArrowDown' && b.nextSibling) { b.nextSibling.after(b); b.focus(); e.preventDefault(); lay(); } e.stopPropagation(); }); b.draggable = true; b.addEventListener('dragstart', e => { drag = b; e.dataTransfer.effectAllowed = 'move'; }); b.addEventListener('dragover', e => { if (!drag || drag === b || b.parentNode !== mine) return; e.preventDefault(); const r = b.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) b.before(drag); else b.after(drag); lay(); }); return b; }; let drag = null;
    [bank, mine].forEach(z => { z.addEventListener('dragover', e => { e.preventDefault(); if (drag && !z.contains(drag)) { z.append(drag); lay(); } }); z.addEventListener('drop', e => { e.preventDefault(); drag = null; }); });
    const lay = () => { let d = 0; [...mine.children].forEach(b => { const t = b._l.trim(); if (t.startsWith('}')) d--; b.style.marginLeft = Math.max(0, d) * 1.6 + 'em'; b.classList.remove('yes', 'no'); if (t.endsWith('{')) d++; }); [...bank.children].forEach(b => { b.style.marginLeft = 0; b.classList.remove('yes', 'no'); }); };
    const orders = [good].concat((o.alt || []).map(a => a.map(g => good[g]))), fits = (list, x) => { let i = 0; while (i < list.length && x[i] !== undefined && list[i].trim() === x[i].trim()) i++; return i; }, same = list => list.length === good.length && orders.some(x => fits(list, x) === good.length);
    const check = () => { const l = [...mine.children].map(b => b._l); if (!l.length) return; tries++; const ok = same(l); fin(ok && tries === 1); if (ok) { [...mine.children].forEach(b => b.classList.add('yes')); say(fb, true, A.md(o.why || 'That order works.')); return; } const i = Math.max(...orders.map(x => fits(l, x))); if (mine.children[i]) mine.children[i].classList.add('no'); say(fb, false, l.length !== good.length && i === l.length ? 'Good so far. Some lines are still missing.' : (o.extra || []).some(x => l[i] && x.trim() === l[i].trim()) ? 'The marked line does not belong in this program.' : (i ? 'The first ' + A.plural(i, 'line') + (i === 1 ? ' is' : ' are') + ' right. ' : '') + 'Look again at the marked line.'); };
    all.forEach(l => bank.append(chip(l)));
    return h('div.w.order', stem(o.q, 'Build'), h('div.two', h('div', h('div.mem-h', (o.words ? 'Steps' : 'Lines') + (o.extra ? ' (some do not belong)' : '')), bank), h('div', h('div.mem-h', o.words ? 'Your order' : 'Your program'), mine)), h('div.bar', A.btn('Check', check, { cls: 'main' }), h('span.quiet', 'Click a line to move it. Drag, or use the up and down keys, to reorder.')), fb);
  };

  /* ---------------------------------------------------- click the bad line */
  W.bug = o => {
    const fin = once(o), fb = fbBox(), fix = h('div'), lines = [].concat(o.line); let tries = 0, over = false;
    const v = A.code(o.bug, { onpick: (n, row) => { if (over) return; tries++; const ok = lines.includes(n); fin(ok && tries === 1); row.classList.add(ok ? 'yes' : 'no'); if (ok) { over = true; say(fb, true, A.md(o.why)); if (o.fix) fix.replaceChildren(h('div.mem-h', 'Fixed'), A.code(o.fix)); } else say(fb, false, (o.not && o.not[n]) ? A.md(o.not[n]) : tries > 2 ? 'Look closely at line ' + lines[0] + '.' : 'Line ' + n + ' is fine. ' + (o.clue || 'Try another line.')); } });
    return h('div.w.bug', stem(o.q || 'One line is wrong. Click it.', 'Find the bug'), v, fb, fix);
  };

  /* -------------------------------------------------------- sort into bins */
  W.sort = o => {
    const fin = once(o), fb = fbBox(), items = o.keep ? o.items : A.shuffle(o.items, A.rng(A.hash(o.items[0][0]))); let miss = 0, left = items.length;
    const rows = items.map(([t, k, why]) => { const row = h('li', h('span.it', { html: A.inline(t) }), h('span.bins', o.sort.map((b, i) => { const x = h('button.bin', { type: 'button', onclick: () => { if (row.dataset.ok) return; if (i === k) { row.dataset.ok = 1; x.classList.add('yes'); left--; if (!left) { fin(miss === 0); say(fb, true, (miss ? A.plural(miss, 'wrong try').replace('trys', 'tries') + ' on the way. ' : 'All right on the first try. ') + A.inline(o.why || '')); } else if (why) say(fb, true, A.inline(why)); } else { miss++; x.classList.add('no'); x.disabled = true; if (why) say(fb, false, A.inline(why)); } } }, h('span', { html: A.inline(b) })); return x; }))); return row; });
    return h('div.w.sorter', stem(o.q, 'Decide'), h('ul.sort', rows), fb);
  };

  /* ----------------------------------------------------------------- pairs */
  W.pairs = o => {
    const fin = once(o), fb = fbBox(), rnd = A.rng(A.hash(o.pairs[0][0])); let sel = null, miss = 0, left = o.pairs.length;
    const mk = (side, i) => { const b = h('button.pc', { type: 'button', html: A.inline(o.pairs[i][side]), onclick: () => { if (b.dataset.ok) return; if (!sel || sel.side === side) { if (sel) sel.b.classList.remove('on'); sel = { side, i, b }; b.classList.add('on'); return; } sel.b.classList.remove('on'); if (sel.i === i) { [b, sel.b].forEach(x => { x.dataset.ok = 1; x.classList.add('yes'); x.dataset.n = o.pairs.length - left + 1; }); left--; if (!left) { fin(miss === 0); say(fb, true, A.inline(o.why || (miss ? 'All matched.' : 'All matched with no mistakes.'))); } } else { miss++; const c = sel.b; [b, c].forEach(x => x.classList.add('no')); setTimeout(() => [b, c].forEach(x => x.classList.remove('no')), 500); } sel = null; } }); return b; };
    const ix = o.pairs.map((_, i) => i); return h('div.w.pairs', stem(o.q || 'Match each item with its partner.', 'Match'), h('div.two', h('div.col', A.shuffle(ix, rnd).map(i => mk(0, i))), h('div.col', A.shuffle(ix, rnd).map(i => mk(1, i)))), fb);
  };

  /* ------------------------------------------------ think first, then open */
  W.think = o => { const fin = once(o), a = h('div.ans-text', { hidden: true, html: A.md(o.a) }), b = A.btn('Show answer', () => { a.hidden = false; b.remove(); fin(true); }, { cls: 'quiet' }); return h('div.w.think', stem(o.think, 'Say it aloud'), b, a); };

  const NOTE = { trap: 'Trap', exam: 'On the exam', key: 'Remember', tip: 'Tip' };
  W.note = (k, s) => h('aside.note.' + k, A.icon(k), h('div', h('b', NOTE[k]), h('div', { html: A.md(s) })));

  /* one content block -> element */
  A.block = (b, o) => {
    o = o || {}; const w = x => Object.assign({}, x, { done: o.done, key: x.key || (o.key ? o.key() : null) });
    if (typeof b === 'string') return A.text(b, 'prose');
    if (b.ask) return W.mcq(b, { done: o.done, mode: 'l', kind: b.kind });      // before `code`: a question may contain code
    if (b.viz) { const f = A.viz && A.viz[b.viz]; return f ? f(Object.assign({ done: o.done, key: o.key ? o.key() : null }, b)) : h('p', 'Missing visual: ' + b.viz); }      // a visual may contain code, too
    if (b.code) return h('div', A.code(b.code, b), b.cap && h('p.cap', { html: A.inline(b.cap) }));
    if (b.step) return h('div.w', b.q && stem(b.q, 'Watch'), A.stepper((b.pre ? b.pre + '\n' : '') + b.step, Object.assign({}, b, { quiz: b.quiz, onquiz: null, onend: (r, n) => { if (o.done && n) o.done(r === n); } })), b.cap && h('p.cap', { html: A.inline(b.cap) }));
    if (b.run !== undefined) return W.run(w(b)); if (b.predict) return W.predict(w(b)); if (b.fill) return W.fill(w(b)); if (b.order) return W.order(w(b)); if (b.bug) return W.bug(w(b)); if (b.sort) return W.sort(w(b)); if (b.pairs) return W.pairs(w(b)); if (b.think) return W.think(w(b));
    for (const k in A.moreBlocks || {}) if (b[k] !== undefined) return A.moreBlocks[k](w(b), o);      // physics: figures, simulations, numbers ...
    for (const k in NOTE) if (b[k]) return W.note(k, b[k]);
    if (b.cmp) return h('div.cmp', b.cmp.map(c => h('section' + (c.ok === true ? '.yes' : c.ok === false ? '.no' : ''), c.h && h('h3', { html: A.inline(c.h) }), c.code && A.code(c.code, c), c.p && A.text(c.p), (c.b || []).map(x => A.block(x, o)))));
    if (b.table) return A.table(b.table, b.nohead);
    if (b.pixels) return h('div.pxw', A.pixels(b.pixels), b.cap && h('p.cap', { html: A.inline(b.cap) }));
    if (b.html) return h('div', { html: b.html });
    return h('pre', JSON.stringify(b));
  };
  A.blockKind = b => typeof b === 'string' ? 'text' : b.viz ? 'viz' : b.run !== undefined ? 'run' : Object.keys(A.moreBlocks || {}).find(k => b[k] !== undefined) || ['run', 'ask', 'predict', 'fill', 'order', 'bug', 'sort', 'pairs', 'think', 'step', 'code', 'cmp', 'table'].find(k => b[k]) || 'note';
})(window.APCSA);
