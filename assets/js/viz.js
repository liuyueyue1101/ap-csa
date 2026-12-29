/* viz.js - small pictures and simulations used by lessons. Each entry takes its block and returns an element. */
(function (A) {
  'use strict';
  const h = A.h, V = A.viz = {};
  const PAL = [['#1F4FD1', '#8FB0FF'], ['#0B7A75', '#7FD8CF'], ['#B5179E', '#F3A6E6'], ['#C2410C', '#FFB48A'], ['#6D28D9', '#C6A8FA'], ['#2F7D32', '#A5DBA0'], ['#B07A00', '#FFD766'], ['#C61F35', '#FFA5AF']];

  /* the student's creature: the same name always gives the same sprite. stage 0 to 4 adds parts */
  A.creature = (name, stage) => {
    const hs = A.hash((name || 'Momo').trim().toLowerCase()), r = A.rng(hs), [dark, light] = PAL[hs % PAL.length], W = 13, H = 13, g = Array.from({ length: H }, () => Array(W).fill('')); stage = stage || 0;
    const put = (y, x, c) => { if (y >= 0 && y < H && x >= 0 && x < W) { g[y][x] = c; g[y][W - 1 - x] = c; } }, wide = [2, 3, 4, 4, 4, 4, 3].map(w => w + (r() < .3 ? 1 : 0));
    wide.forEach((w, i) => { for (let k = 0; k <= w; k++) put(3 + i, 6 - k, k === w || i === 0 || i === 6 ? dark : r() < .16 && i > 3 ? dark : light); });
    const eye = r() < .5 ? 2 : 1; put(5, 6 - eye - (eye === 1 ? 1 : 0), '#fff'); put(6, 6 - eye - (eye === 1 ? 1 : 0), '#10203A'); if (r() < .6) { g[8][6] = '#10203A'; if (r() < .5) put(8, 5, '#10203A'); } else put(8, 5, '#fff');
    const leg = 3 + Math.floor(r() * 2); put(10, leg, dark); put(11, leg, dark); if (r() < .5) put(11, leg - 1, dark);
    const top = Math.floor(r() * 3); if (top === 0) { put(2, 4, dark); put(1, 3, dark); } else if (top === 1) { put(2, 5, dark); put(1, 5, light); } else { put(2, 3, dark); put(2, 4, dark); }
    if (stage > 0) { put(7, 0, dark); put(6, 0, light); put(7, 1, dark); } if (stage > 1) { put(4, 1, light); put(5, 0, dark); put(4, 0, dark); } if (stage > 2) { g[2][6] = '#FFC629'; put(1, 6, '#FFC629'); g[0][6] = '#FFC629'; } if (stage > 3) { put(1, 5, '#FFC629'); put(1, 4, '#FFC629'); put(0, 4, '#FFC629'); }
    return h('svg.sprite', { viewBox: '0 0 13 13', role: 'img', 'aria-label': 'Creature ' + (name || ''), 'shape-rendering': 'crispEdges' }, g.flatMap((row, y) => row.map((c, x) => c ? h('rect', { x, y, width: 1.03, height: 1.03, fill: c }) : null)));
  };
  A.stage = () => { const n = A.progress.all().filter(x => /^u[34]-\d/.test(x)).length; return n >= 26 ? 4 : n >= 17 ? 3 : n >= 9 ? 2 : n >= 3 ? 1 : 0; };
  A.creatureName = () => A.store.get('creature', '') || 'Momo';
  V.creature = o => {
    const box = h('div.cr-art'), nm = o.name || A.creatureName(), hs = n => A.hash(n.trim().toLowerCase()), st = n => h('table.t', h('tbody', [['name', '"' + n + '"'], ['hunger', hs(n) % 10], ['energy', (hs(n) >>> 5) % 10], ['happy', String((hs(n) >>> 9) % 2 === 0)]].map(([a, b]) => h('tr', h('th', a), h('td', h('code', String(b))))))), side = h('div');
    const inp = h('input.ans', { type: 'text', value: nm, maxlength: 14, 'aria-label': 'Creature name', oninput: () => paint(true) }), paint = save => { const n = inp.value || '?'; box.replaceChildren(A.creature(n, A.stage())); if (o.state) side.replaceChildren(st(n)); if (save && inp.value.trim()) A.store.set('creature', inp.value.trim()); }; paint();
    return h('div.creature', box, h('label', h('span', o.label || 'Name your creature'), inp), side);
  };

  /* class diagram: {viz:'uml', name, attrs:[], methods:[]} ; + public, - private */
  V.uml = o => h('div.uml', { role: 'img', 'aria-label': 'Class diagram for ' + o.name }, h('div.uml-n', o.name), h('div', (o.attrs || []).map(a => h('div', a))), h('div', (o.methods || []).map(a => h('div', a))));
  /* shared parts: a caption with Back / Step / Play, and a row of choices */
  const stem = (q, kind) => q ? h('div.stem', h('span.kind', kind), h('div', { html: A.md(q) })) : null;
  const fb = () => h('div.feedback', { 'aria-live': 'polite' }), say = (box, ok, html) => { box.className = 'feedback show ' + (ok ? 'yes' : 'no'); box.replaceChildren(A.icon(ok ? 'check' : 'x'), h('div', { html })); };
  const choices = (label, list, pick, on) => { const bs = list.map((t, i) => h('button.bin', { type: 'button', 'aria-pressed': String(i === on), onclick: () => { bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); pick(i); } }, t)); return h('div.choices', { role: 'group', 'aria-label': label }, bs); };
  const film = (count, draw, extra) => {
    let i = 0, timer = null; const cap = h('p.film-c', { 'aria-live': 'polite' }), num = h('span.num'), stop = () => { clearInterval(timer); timer = null; play.lastChild.textContent = 'Play'; };
    const show = k => { i = Math.max(0, Math.min(count() - 1, k)); cap.innerHTML = A.inline(draw(i) || ''); num.textContent = 'Step ' + i + ' of ' + (count() - 1); back.disabled = i === 0; fwd.disabled = i === count() - 1; if (fwd.disabled) stop(); };
    const back = A.btn('Back', () => { stop(); show(i - 1); }, { icon: 'back', cls: 'quiet' }), fwd = A.btn('Step', () => { stop(); show(i + 1); }, { icon: 'next', cls: 'main' });
    const play = A.btn('Play', () => { if (timer) return stop(); if (i === count() - 1) show(0); play.lastChild.textContent = 'Pause'; timer = setInterval(() => { if (!play.isConnected) return stop(); show(i + 1); }, 900); }, { icon: 'play', cls: 'quiet' });
    return { cap, bar: h('div.st-bar', back, fwd, play, extra, h('span.sp'), num), show, stop, at: () => i };
  };
  const arr = a => '{' + a.join(', ') + '}';
  A.vizkit = { stem, fb, say, choices, film };      // for viz-basics.js

  /* table with blanks: rows hold «answer» cells */
  V.filltable = o => {
    const ins = [], box = fb(), nz = s => s.replace(/\s+/g, '').replace(/^"|"$/g, ''); let tries = 0, sent = false;
    const cell = c => { const m = /^«(.+)»$/.exec(c); if (!m) return h('span', { html: A.inline(c) }); const inp = h('input.blank', { type: 'text', autocapitalize: 'off', size: Math.max(3, m[1].length + 1), autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Blank ' + (ins.length + 1), onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { const k = ins.findIndex(x => x.el === inp); if (ins[k + 1]) ins[k + 1].el.focus(); else check(); } } }); ins.push({ el: inp, a: m[1] }); return inp; };
    const table = h('div.tw', h('table.t.ft', h('thead', h('tr', o.head.map(c => h('th', { html: A.inline(c) })))), h('tbody', o.rows.map(r => h('tr', r.map(c => h('td', cell(c))))))));
    const check = () => { if (ins.every(x => !x.el.value.trim())) return ins[0].el.focus(); tries++; let good = 0; ins.forEach(x => { const ok = nz(x.el.value) === nz(x.a); x.el.classList.toggle('yes', ok); x.el.classList.toggle('no', !ok); if (ok) good++; }); const all = good === ins.length; if (!sent) { sent = true; if (o.done) o.done(all); } say(box, all, all ? A.md(o.why || 'All cells are right.') : good + ' of ' + ins.length + ' cells are right. Look at the red ones again, the first one first.'); show.hidden = all || tries < 2; };
    const show = A.btn('Show answers', () => { ins.forEach(x => { x.el.value = x.a; x.el.classList.remove('no'); x.el.classList.add('yes'); }); say(box, true, A.md(o.why || '')); }, { cls: 'quiet' }); show.hidden = true;
    return h('div.w', stem(o.q, 'Trace'), table, h('div.bar', A.btn('Check', check, { cls: 'main' }), show), box);
  };

  /* a week of positions on a map: which building is home? */
  V.privacy = o => {
    const B = { A: [13, 10.5], B: [38.2, 10.5], C: [86.5, 47], D: [13, 47], E: [61.5, 10.5], F: [38.2, 47], G: [86.5, 10.5], H: [61.5, 47] }, r = A.rng(11), pts = [];
    for (let d = 0; d < 7; d++) for (let t = 0; t < 24; t++) {
      let w = 'C'; const wk = d < 5; if (wk && t >= 8 && t < 15) w = 'F'; else if (d === 1 && t === 17) w = 'B'; else if (d === 2 && (t === 16 || t === 17)) w = 'H'; else if (d === 5 && t > 10 && t < 16) w = 'G'; else if (d === 6 && t > 9 && t < 13) w = 'D';
      const way = wk && (t === 7 || t === 15), [x, y] = way ? [B.C[0] + (B.F[0] - B.C[0]) * (.2 + r() * .6), 58] : B[w]; pts.push({ d, t, w: way ? '' : w, x: way ? x : x + 2.4 + (r() - .5) * 9, y: way ? y + (r() - .5) : y + 1.6 + (r() - .5) * 7 });
    }
    const dots = pts.map(p => h('circle.ping', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 1 })), box = fb(); let days = o.mini ? 7 : 1, when = 0, found = false;
    const WHEN = [['All hours', () => true], ['11 pm to 5 am', p => p.t >= 23 || p.t < 5], ['8 am to 3 pm', p => p.t >= 8 && p.t < 15], ['Tuesday, 5 pm', p => p.d === 1 && p.t === 17]];
    const paint = () => pts.forEach((p, i) => { dots[i].style.display = p.d < days && WHEN[when][1](p) ? '' : 'none'; });
    const blocks = Object.entries(B).map(([k, [x, y]]) => { const g = h('g.bld', o.mini ? {} : { role: 'button', tabindex: '0', 'aria-label': 'Building ' + k }, h('rect', { x: x - 9, y: y - 7.5, width: 18, height: 15, rx: 1.5 }), h('text', { x: x - 7.4, y: y - 3.2 }, k)); const go = () => guess(k, g); if (!o.mini) { g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); } return g; });
    const map = h('svg.map', { viewBox: '0 0 100 62', role: 'img', 'aria-label': 'Town map with eight buildings and position dots' }, h('path.river', { d: 'M0 30C18 24 30 34 50 29S84 25 100 31' }), [25.6, 49.8, 74].map(x => h('path.road', { d: 'M' + x + ' 0V62' })), h('path.road', { d: 'M0 21.5H100M0 36H100M0 58H100' }), blocks, dots);
    if (o.mini) { paint(); return map; }
    function guess(k, g) { if (found) return; blocks.forEach(b => b.classList.remove('no', 'yes')); if (k === 'C') { found = true; g.classList.add('yes'); say(box, true, A.md('Building C. The phone is there every night. **Nobody typed in an address.** Now set the time to "Tuesday, 5 pm". Building B is a heart clinic, and that is nobody’s business either.')); } else { g.classList.add('no'); say(box, false, A.md(k === 'F' ? 'There are many dots at F, but only from 8 am to 3 pm on school days. What does that tell you?' : 'Not ' + k + '. Where is a phone at 3 in the morning? Change the hours and add more days.')); } }
    const lab = h('span.num', '1 day'), rng = h('input', { type: 'range', min: 1, max: 7, value: 1, 'aria-label': 'Days of data', oninput: () => { days = +rng.value; lab.textContent = A.plural(days, 'day'); paint(); } });
    paint(); return h('div.w', stem('One app saved a position every hour. There is no name in the data. **Click the building where this person lives.**', 'Find out'), h('div.mapw', map, h('div', h('label.rng', 'Days of data', rng, lab), choices('Hours shown', WHEN.map(w => w[0]), i => { when = i; paint(); }, 0), box, h('p.cap', 'Simulated data for an invented town.'))));
  };

  /* reports from an app against what an inspector counts */
  V.sample = () => {
    const S = [['Hill Street', 9, 12, 10], ['Mill Street', 2, 13, 3]], box = fb(), r = A.rng(5); let insp = false, chosen = false; const counts = [];
    const rows = S.map(([name, users, all, rep], i) => { const xs = Array.from({ length: all }, (_, k) => [4 + (k + .5) * 92 / all + (r() - .5) * 3, 6 + r() * 8]), seen = new Set(A.shuffle(xs.map((_, k) => k), A.rng(i + 3)).slice(0, rep)); counts.push(h('b')); return h('button.street', { type: 'button', onclick: () => { if (chosen) return; chosen = true; look.hidden = false; say(box, i === 0, i === 0 ? 'The app data points to Hill Street, so most people choose it. Now send an inspector to both streets.' : 'Brave choice: the app data points to Hill Street. Send an inspector to both streets and see.'); } }, h('span.st-n', name, h('small', users + ' of 10 people here use the app')), h('svg', { viewBox: '0 0 100 20', 'aria-hidden': 'true' }, h('rect.asph', { x: 0, y: 1, width: 100, height: 18, rx: 1 }), h('path.mid', { d: 'M2 10H98' }), xs.map(([x, y], k) => h('circle' + (seen.has(k) ? '.rep' : '.miss'), { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.7 }))), counts[i]); });
    const root = h('div.w.sample', stem('The city has money for **one** street. People report potholes with an app. Which street do you repair first?', 'Decide'), rows, h('div.key-row', h('span', h('i.dot.rep'), 'reported in the app'), h('span.only-insp', h('i.dot.miss'), 'found by the inspector only')), box);
    const paint = () => { root.classList.toggle('insp', insp); S.forEach((s, i) => { counts[i].textContent = insp ? s[2] + ' potholes, ' + s[3] + ' reported' : s[3] + ' reports'; }); };
    const look = A.btn('Send an inspector to both streets', () => { insp = !insp; look.lastChild.textContent = insp ? 'Back to the app view' : 'Send an inspector to both streets'; paint(); if (insp) say(box, true, 'Mill Street has more potholes. It only has fewer **reports**, because few people there use the app.'.replace(/\*\*(.+?)\*\*/, '<strong>$1</strong>')); }, { cls: 'main' }); look.hidden = true; box.after(h('div.bar', look)); paint(); return root;
  };

  /* maximum by hand: one card at a time, one number in memory */
  V.cards = o => {
    const vals = [34, 12, 57, 41, 78, 8, 69]; if (o.mini) return h('div.fan', { 'aria-hidden': 'true' }, vals.slice(0, 5).map((v, i) => h('div.pcard' + (i === 2 ? '.up' : ''), i === 2 ? String(v) : '')));
    let i = 0, best = null, miss = 0; const box = fb(), row = h('div.cards'), mem = h('div.memo'), bar = h('div.bar');
    const paint = () => { row.replaceChildren(...vals.map((v, k) => h('div.pcard' + (k === i ? '.up' : k < i ? '.past' : ''), k === i ? String(v) : ''))); mem.replaceChildren(h('span.mem-h', 'You remember'), h('b', best === null ? 'nothing yet' : String(best))); bar.replaceChildren(...(i >= vals.length ? [A.btn('Play again', () => { i = 0; best = null; miss = 0; box.className = 'feedback'; paint(); }, { icon: 'reset', cls: 'quiet' })] : best === null ? [A.btn('Remember ' + vals[0], () => { best = vals[0]; i = 1; paint(); }, { cls: 'main' })] : [A.btn('Keep ' + best, () => choose(false)), A.btn('Replace with ' + vals[i], () => choose(true))])); };
    const choose = rep => { const v = vals[i], ok = rep === (v > best); if (!ok) { miss++; say(box, false, rep ? v + ' is smaller than ' + best + '. Replacing it would lose the largest value so far.' : v + ' is larger than ' + best + '. If you keep ' + best + ', you will never see ' + v + ' again.'); return; } if (rep) best = v; i++; box.className = 'feedback'; paint(); if (i === vals.length) { say(box, true, 'The largest value is ' + best + '. You looked at each card once and remembered one number.' + (miss ? '' : ' No mistakes.')); if (o.done) o.done(miss === 0); } };
    paint(); return h('div.w', stem(o.q, 'Play'), row, mem, bar, box);
  };

  /* click the cell g[r][c] */
  V.gridpick = o => {
    let k = 0, miss = 0; const box = fb(), ask = h('p.film-c'), cells = []; const label = () => { ask.innerHTML = k < o.cells.length ? 'Click <code>g' + o.cells[k] + '</code> <span class="quiet">(' + (k + 1) + ' of ' + o.cells.length + ')</span>' : 'Finished.'; };
    const pick = (r, c, b) => { if (k >= o.cells.length) return; const want = o.cells[k], got = '[' + r + '][' + c + ']'; cells.forEach(x => x.classList.remove('no')); if (got === want) { b.classList.add('yes'); b.textContent = got; k++; label(); if (k === o.cells.length) { say(box, true, miss ? A.plural(miss, 'wrong click') + '. Down first, then across.' : 'All ' + o.cells.length + ' on the first try.'); if (o.done) o.done(miss === 0); } else box.className = 'feedback'; } else { miss++; b.classList.add('no'); const [, wr, wc] = /\[(\d)\]\[(\d)\]/.exec(want); say(box, false, 'You clicked <code>g' + got + '</code>.' + (+wr === c && +wc === r ? ' Row and column are swapped.' : ' Go down to row ' + wr + ' first, then across to column ' + wc + '.')); } };
    label(); return h('div.w', stem('How fast can you find them? Rows and columns both start at 0.', 'Aim'), ask, h('div.gridp', { style: '--n:' + o.cols }, h('span'), Array.from({ length: o.cols }, (_, c) => h('span.ax', String(c))), Array.from({ length: o.rows }, (_, r) => [h('span.ax', String(r)), Array.from({ length: o.cols }, (_, c) => { const b = h('button.pk', { type: 'button', 'aria-label': 'row ' + r + ' column ' + c, onclick: () => pick(r, c, b) }); cells.push(b); return b; })])), box);
  };

  /* loop order against visiting order */
  V.walk = o => {
    const R = o.rows, C = o.cols, seq = (n, back) => Array.from({ length: n }, (_, i) => back ? n - 1 - i : i);
    const W = [['Row by row', 'for (int r = 0; r < g.length; r++) {\n    for (int c = 0; c < g[0].length; c++) {\n        visit(g[r][c]);\n    }\n}', seq(R).flatMap(r => seq(C).map(c => [r, c]))], ['Column by column', 'for (int c = 0; c < g[0].length; c++) {\n    for (int r = 0; r < g.length; r++) {\n        visit(g[r][c]);\n    }\n}', seq(C).flatMap(c => seq(R).map(r => [r, c]))], ['Rows from the right', 'for (int r = 0; r < g.length; r++) {\n    for (int c = g[0].length - 1; c >= 0; c--) {\n        visit(g[r][c]);\n    }\n}', seq(R).flatMap(r => seq(C, true).map(c => [r, c]))]];
    let w = 0; const code = h('div'), cells = seq(R).map(() => seq(C).map(() => h('span.pk'))), grid = h('div.gridp', { style: '--n:' + C }, h('span'), seq(C).map(c => h('span.ax', String(c))), seq(R).map(r => [h('span.ax', String(r)), cells[r]]));
    const f = film(() => R * C + 1, i => { W[w][2].forEach(([r, c], k) => { const x = cells[r][c]; x.textContent = k < i ? String(k + 1) : ''; x.classList.toggle('now', k === i - 1); x.classList.toggle('yes', k < i - 1); }); if (!i) return 'Press Step. The number shows when each cell is visited.'; const [r, c] = W[w][2][i - 1]; return 'Visit ' + i + ': `r` is ' + r + ', `c` is ' + c + ', the cell is `g[' + r + '][' + c + ']`.'; });
    const set = i => { w = i; code.replaceChildren(A.code(W[i][1])); f.stop(); f.show(0); }; set(0);
    return h('div.w', stem('Pick a loop order. Before you press Step, point at the cell that comes **second**.', 'Watch'), choices('Loop order', W.map(x => x[0]), set, 0), h('div.side', h('div', code), h('div', grid)), f.cap, f.bar);
  };

  /* selection and insertion sort with real numbers */
  A.sortFrames = (algo, vals) => {
    const a = vals.map((v, id) => ({ v, id })), n = a.length, F = [], done = [], snap = (cap, m) => F.push(Object.assign({ pos: a.map(x => x && x.id), cap, done: done.slice() }, m)), now = () => a.map(x => x.v);
    if (algo === 'selection') {
      snap('Nothing is sorted yet.', { sorted: 0 });
      for (let j = 0; j < n - 1; j++) {
        let m = j; snap('Pass ' + (j + 1) + '. Start with ' + a[j].v + ' as the smallest so far.', { sorted: j, min: j });
        for (let k = j + 1; k < n; k++) { const less = a[k].v < a[m].v; snap(less ? a[k].v + ' is smaller than ' + a[m].v + '. Remember ' + a[k].v + '.' : a[k].v + ' is not smaller than ' + a[m].v + '.', { sorted: j, min: less ? k : m, look: k }); if (less) m = k; }
        const x = a[j].v, y = a[m].v;[a[j], a[m]] = [a[m], a[j]]; done.push(now()); snap(m === j ? x + ' is already in the right place. Pass ' + (j + 1) + ' is finished.' : 'Swap ' + y + ' with ' + x + '. Index ' + j + ' is final. Pass ' + (j + 1) + ' is finished.', { sorted: j === n - 2 ? n : j + 1, end: j + 1 });
      }
    } else {
      snap('One element alone is always in order, so index 0 counts as sorted.', { sorted: 1 });
      for (let j = 1; j < n; j++) {
        const t = a[j]; a[j] = null; let k = j - 1; snap('Pass ' + j + '. Take ' + t.v + ' out.', { sorted: j, hold: t.id, gap: j });
        while (k >= 0 && a[k].v > t.v) { a[k + 1] = a[k]; a[k] = null; snap(a[k + 1].v + ' is larger than ' + t.v + ', so it moves right.', { sorted: j, hold: t.id, gap: k }); k--; }
        a[k + 1] = t; done.push(now()); snap((k >= 0 ? a[k].v + ' is not larger than ' + t.v + '. ' : 'Nothing is left to compare. ') + t.v + ' goes to index ' + (k + 1) + '. Pass ' + j + ' is finished.', { sorted: j + 1, end: j });
      }
    }
    return F;
  };
  V.sorter = o => {
    let vals = o.vals || (o.algo === 'selection' ? [6, 9, 3, 8, 2, 5] : [6, 3, 9, 4, 2, 8]), F = A.sortFrames(o.algo, vals); const n = vals.length, stage = h('div.bars', { style: '--n:' + n, role: 'img' }), hist = h('ol.hist'); let bars = [];
    const build = () => { bars = vals.map(v => h('div.sb', h('b', String(v)), h('i', { style: 'height:' + v * 9 + '%' }))); stage.replaceChildren(...bars, h('div.span-l', h('span', 'sorted')), ...vals.map((_, i) => h('span.ix', { style: '--x:' + i }, String(i)))); };
    const draw = i => {
      const f = F[i]; stage.setAttribute('aria-label', 'Bars: ' + f.pos.map(p => p === null ? 'gap' : vals[p]).join(', '));
      f.pos.forEach((id, x) => { if (id === null || id === undefined) return; const b = bars[id]; b.style.setProperty('--x', x); b.className = 'sb' + (x < f.sorted ? ' in' : '') + (f.look === x ? ' look' : '') + (f.min === x ? ' min' : ''); });
      if (f.hold !== undefined) { bars[f.hold].style.setProperty('--x', f.gap); bars[f.hold].className = 'sb hold'; }
      stage.style.setProperty('--s', f.sorted); stage.classList.toggle('none', !f.sorted); hist.replaceChildren(...f.done.map((d, k) => h('li' + (f.end === k + 1 ? '.new' : ''), h('span', 'after pass ' + (k + 1)), h('code', arr(d))))); return f.cap;
    };
    build(); if (o.mini) { draw(o.algo === 'selection' ? 13 : 8); return h('div.art-b', stage); }
    const f = film(() => F.length, draw, [A.btn('Next pass', () => { f.stop(); let k = f.at() + 1; while (k < F.length - 1 && !F[k].end) k++; f.show(k); }, { cls: 'quiet' }), A.btn('New numbers', () => { vals = A.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], Math.random).slice(0, n); F = A.sortFrames(o.algo, vals); build(); f.stop(); f.show(0); }, { icon: 'reset', cls: 'quiet' })]); f.show(0);
    return h('div.w', stem(o.q || (o.algo === 'selection' ? 'Before each pass, point at the bar that will be swapped to the front.' : 'Before each pass, point at the place where the next bar will go.'), 'Watch'), h('div.side', h('div', stage, h('div.key-row', h('span', h('i.dot.k-in'), 'sorted part'), o.algo === 'selection' ? [h('span', h('i.dot.k-look'), 'looking at'), h('span', h('i.dot.k-min'), 'smallest so far')] : h('span', h('i.dot.k-look'), 'being inserted'))), h('div', h('div.mem-h', 'Array after each pass'), hist)), f.cap, f.bar);
  };

  /* the guessing game: range still possible */
  V.guess = o => {
    if (o.mini) return h('div.halves', { 'aria-hidden': 'true' }, [100, 50, 25, 12, 6, 3, 1].map(v => h('div', { style: 'width:' + Math.max(v, 4) + '%' }, String(v))));
    const M = 100; let secret, lo, hi, n, over; const box = fb(), list = h('ol.guesses'), bar = h('div.range', h('span.poss')), ends = h('div.ends', h('span'), h('span')), inp = h('input.ans', { type: 'number', min: 1, max: M, 'aria-label': 'Your guess', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') go(); } });
    const paint = () => { bar.firstChild.style.left = (lo - 1) + '%'; bar.firstChild.style.width = Math.max(1, hi - lo + 1) + '%'; ends.firstChild.textContent = A.plural(hi - lo + 1, 'number') + ' still possible'; ends.lastChild.textContent = lo + ' to ' + hi; };
    const reset = () => { secret = 1 + Math.floor(Math.random() * M); lo = 1; hi = M; n = 0; over = false; list.replaceChildren(); box.className = 'feedback'; inp.value = ''; paint(); };
    const go = () => { const g = Math.round(+inp.value); if (over || !(g >= 1 && g <= M)) return inp.focus(); n++; const left = hi - lo + 1, out = g < lo || g > hi; let t; if (g === secret) { over = true; t = 'yes'; lo = hi = g; } else if (g < secret) { t = 'too low'; lo = Math.max(lo, g + 1); } else { t = 'too high'; hi = Math.min(hi, g - 1); } const now = over ? 1 : hi - lo + 1; list.append(h('li', h('b', String(g)), h('span', over ? 'that is it' : t + ', ' + now + ' left'))); paint(); inp.value = ''; inp.focus();
      if (over) say(box, n <= 7, n <= 7 ? 'Found in ' + A.plural(n, 'guess').replace('guesss', 'guesses') + '. Seven are always enough, if you take the middle every time.' : 'Found in ' + n + ' guesses. Try again and always take the **middle** of what is still possible.'.replace(/\*\*(.+?)\*\*/, '<strong>$1</strong>')); else if (out) say(box, false, g + ' was already ruled out.'); else if (now > left / 2 + 1) say(box, false, 'Only ' + (left - now) + ' of ' + left + ' numbers are gone. A guess in the middle always removes half.'); else box.className = 'feedback'; };
    reset(); return h('div.w', stem('The computer has a secret number from 1 to 100. Find it in **7 guesses or fewer**.', 'Play'), bar, ends, h('div.bar', inp, A.btn('Guess', go, { cls: 'main' }), A.btn('New number', () => { reset(); inp.focus(); }, { icon: 'reset', cls: 'quiet' })), list, box);
  };

  /* merge sort: split rows, then merge rows value by value */
  V.merge = o => {
    const src = o.vals || [6, 3, 8, 1, 7, 2, 5, 4], F = [], rows = [[src]]; while (rows[rows.length - 1][0].length > 1) rows.push(rows[rows.length - 1].flatMap(p => [p.slice(0, p.length / 2), p.slice(p.length / 2)]));
    const shown = []; rows.forEach((r, i) => { shown.push({ k: 'split', parts: r }); F.push({ rows: shown.map(x => x), cap: i === 0 ? 'Eight values in one piece.' : i === rows.length - 1 ? 'Split again. One element alone is sorted, so splitting stops here.' : 'Split every piece in the middle.' }); });
    let cur = rows[rows.length - 1].map(p => p.slice()); while (cur.length > 1) {
      const next = []; const base = F[F.length - 1].rows.slice(); for (let i = 0; i < cur.length; i += 2) { const a = cur[i], b = cur[i + 1], out = []; let x = 0, y = 0; next.push(out); while (x < a.length || y < b.length) { const left = y >= b.length || x < a.length && a[x] < b[y], cap = x >= a.length || y >= b.length ? 'One side is empty. Take the rest: ' + (left ? a[x] : b[y]) + '.' : 'Compare ' + a[x] + ' and ' + b[y] + '. Take ' + (left ? a[x] : b[y]) + '.'; out.push(left ? a[x++] : b[y++]); F.push({ rows: base.concat([{ k: 'merge', parts: next.map(p => p.slice()), size: a.length + b.length, n: cur.length / 2 }]), cap }); } }
      F[F.length - 1].end = true; cur = next;
    } F[F.length - 1].cap += ' Sorted.';
    const box = h('div.mrows'), f = film(() => F.length, i => { const L = F[i].rows; box.replaceChildren(...L.map((r, k) => h('div.mrow.' + r.k, r.parts.map((p, j) => h('div.piece', p.map((v, z) => h('span' + (k === L.length - 1 && r.k === 'merge' && j === r.parts.length - 1 && z === p.length - 1 ? '.new' : ''), String(v))), r.size ? Array.from({ length: r.size - p.length }, () => h('span.em', ' ')) : null)), r.n ? Array.from({ length: r.n - r.parts.length }, () => h('div.piece', Array.from({ length: r.size }, () => h('span.em', ' ')))) : null))); return F[i].cap; }, A.btn('Next row', () => { f.stop(); let k = f.at() + 1; while (k < F.length - 1 && !(F[k].end || k < rows.length)) k++; f.show(k); }, { cls: 'quiet' })); f.show(0);
    return h('div.w', stem('Follow the pieces down, then watch them come back together in order.', 'Watch'), box, f.cap, f.bar);
  };

  /* calls of fib(n) as a tree that opens click by click */
  V.calltree = o => {
    let calls = 0; const info = h('p.film-c', { 'aria-live': 'polite' }), seen = {};
    const node = n => { calls++; seen[n] = (seen[n] || 0) + 1; const kids = h('div.kids'), val = h('b'), me = { v: null, up: null }, btn = h('button.call', { type: 'button', onclick: () => open() }, h('code', 'fib(' + n + ')'), val); const set = v => { me.v = v; val.textContent = '= ' + v; btn.classList.add('yes'); btn.disabled = true; if (me.up) me.up(); };
      const open = () => { if (btn.disabled) return; btn.disabled = true; if (n < 2) { set(n); info.innerHTML = 'fib(' + n + ') is a base case and returns ' + n + '.'; return count(); } const a = node(n - 1), b = node(n - 2); a.up = b.up = () => { if (a.v !== null && b.v !== null) set(a.v + b.v); }; kids.append(a.el, b.el); info.innerHTML = 'fib(' + n + ') calls fib(' + (n - 1) + ') and fib(' + (n - 2) + ') and waits for both.'; count(); };
      me.el = h('div.node', btn, kids); me.open = open; return me; };
    const total = h('span.num'), count = () => { const twice = Object.entries(seen).filter(([k, c]) => c > 1 && k > 1).map(([k, c]) => 'fib(' + k + ') ' + c + ' times'); total.textContent = A.plural(calls, 'call') + (twice.length ? ', including ' + twice.join(' and ') : ''); }; let top = node(o.n); const wrap = h('div.tree', top.el); count(); info.textContent = 'Click fib(' + o.n + ') to start.';
    const all = () => { let b; while ((b = wrap.querySelector('.call:enabled'))) b.click(); info.innerHTML = 'fib(' + o.n + ') returns ' + top.v + '.'; };
    return h('div.w', stem(o.q, 'Open'), wrap, info, h('div.bar', A.btn('Open all', all, { cls: 'quiet' }), A.btn('Start over', () => { calls = 0; for (const k in seen) delete seen[k]; top = node(o.n); wrap.replaceChildren(top.el); count(); info.textContent = 'Click fib(' + o.n + ') to start.'; }, { icon: 'reset', cls: 'quiet' }), h('span.sp'), total));
  };
})(window.APCSA);
