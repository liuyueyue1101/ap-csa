/* core.js - page helpers: DOM building, text formatting, Java highlighting, saved progress, page frame.
 * A.course holds what differs between the two courses. Without it this is the AP CSA course; physics/js/course.js sets the other one.
 */
(function (A) {
  'use strict';
  const CO = A.course = Object.assign({
    id: 'csa', name: 'AP CSA', pre: 'apcsa-', home: 'csa.html', hub: 'index.html', day: 'Wednesday, May 12', short: 'May 12',
    nav: [['index.html', 'Today'], ['csa.html', 'AP CSA'], ['practice.html', 'Practice'], ['exam.html', 'Mock exams'], ['frq.html', 'FRQ lab'], ['playground.html', 'Playground'], ['schedule.html', 'Schedule']],
    units: { 1: 'Using Objects and Methods', 2: 'Selection and Iteration', 3: 'Class Creation', 4: 'Data Collections', 0: 'Units 1 and 2 together' },
    weights: { 1: '15 to 25', 2: '25 to 35', 3: '10 to 18', 4: '30 to 40' },
    about: { 1: 'Store values, calculate with them, and use objects and methods that somebody else wrote.', 2: 'Programs that decide and repeat, and the classic algorithms that every loop is built from.', 3: 'Write your own classes: design, instance variables, constructors, methods, and what the whole class shares.', 4: 'Many values at once: arrays, lists, grids and files, then searching, sorting and recursion.' },
    order: [1, 2, 0, 3, 4], drillText: 'Ten questions with new numbers every time. This is how tracing becomes automatic.',
    nq: 42, mcq: 90 * 60, frq: 90 * 60, wM: 55, wF: 45, maxF: 25, bands: [76, 60, 45, 35], ref: 'Java reference', setNote: '', frqNote: 'About 22 minutes per question. No compiler and no color in the editor, as in the real exam.',
    tags: [['concept', 'I did not know it'], ['read', 'I misread it'], ['trace', 'I slipped while tracing'], ['time', 'I ran out of time or guessed']],
    tips: { concept: 'Open the lesson again before the next set.', read: 'Underline what is asked before you look at the code.', trace: 'Make a trace table for every loop. Speed drills help most.', time: 'Do the next set timed and mark hard questions for later.' }
  }, A.course);
  /* the pages about both courses */
  A.HUB = { name: 'AP 2027', home: 'index.html', nav: [['index.html', 'Today'], ['physics/index.html', 'AP Physics 1'], ['csa.html', 'AP CSA'], ['parents.html', 'For parents']] };
  const NS = 'http://www.w3.org/2000/svg', SVG = new Set(['svg', 'path', 'g', 'rect', 'circle', 'line', 'text', 'title', 'polyline', 'polygon', 'ellipse', 'tspan', 'defs', 'clipPath']);
  /* h('div.card#x', {attrs}, children...) */
  const h = A.h = (sel, at, ...kids) => {
    const m = /^([a-z0-9]*)(#[\w-]+)?((?:\.[\w-]+)*)$/i.exec(sel), svg = SVG.has(m[1]);
    const el = svg ? document.createElementNS(NS, m[1]) : document.createElement(m[1] || 'div');
    if (m[2]) el.id = m[2].slice(1); if (m[3]) el.setAttribute('class', m[3].slice(1).replace(/\./g, ' '));
    if (at && (typeof at !== 'object' || at instanceof Node || Array.isArray(at))) { kids.unshift(at); at = null; }
    for (const k in at || {}) {
      const v = at[k]; if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (k === 'value') el.value = v; else el.setAttribute(k, v === true ? '' : v);
    }
    const add = k => { if (k === null || k === undefined || k === false) return; if (Array.isArray(k)) k.forEach(add); else el.append(k); };
    kids.forEach(add); return el;
  };
  const esc = A.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* small markdown: `code`, **bold**, *italic*, [text](url), lists, blank-line paragraphs, ``` for code or a printed figure */
  const inline = A.inline = s => {
    const keep = [];
    if (A.tex) s = A.nbsp(String(s)).replace(/\$\$([^$]+)\$\$|([(“]?)\$([^$]+)\$(\u00a0[^\s<*|$]+|[.,;:!?)”]*)/g, (m, d, y, t, z) => { const x = A.tex(d || t, !!d); keep.push(y || z ? t.length < 32 ? '<span class="nw">' + y + x + z + '</span>' : y + x + z : t && t.length < 20 ? '<span class="nw">' + x + '</span>' : x); return '\u0001' + (keep.length - 1) + '\u0002'; });   // formulas: physics only
    s = String(s).replace(/`([^`]+)`/g, (m, c) => { keep.push('<code>' + esc(c) + '</code>'); return '\u0001' + (keep.length - 1) + '\u0002'; });
    s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+|[\w./#?=&-]+)\)/g, (m, t, u) => '<a href="' + u + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>');
    return s.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[+i]);
  };
  A.md = s => {
    const figs = []; s = String(s).replace(/(?:^|\n)```\n([\s\S]*?)\n?```(?=\n|$)/g, (m, c) => { figs.push('<pre class="tfig">' + (/[;{]/.test(c) ? A.codeLines(c).join('\n') : esc(c)) + '</pre>'); return '\n\n\u0003' + (figs.length - 1) + '\n\n'; });
    return s.trim().split(/\n\s*\n/).map(b => {
      const fig = /^\u0003(\d+)$/.exec(b.trim()); if (fig) return figs[+fig[1]];
      const runs = []; b.split('\n').forEach(l => { const k = /^\s*- /.test(l) ? 'ul' : /^\s*\d+\. /.test(l) ? 'ol' : 'p', r = runs[runs.length - 1]; if (r && r[0] === k) r.push(l); else runs.push([k, l]); });
      return runs.map(([k, ...ls]) => k === 'p' ? '<p>' + ls.map(inline).join('<br>') + '</p>' : '<' + k + '>' + ls.map(l => '<li>' + inline(l.replace(/^\s*(-|\d+\.) /, '')) + '</li>').join('') + '</' + k + '>').join('');
    }).join('');
  };
  A.text = (s, cls) => h('div' + (cls ? '.' + cls : ''), { html: A.md(s) });

  /* Java highlighting: list of [class, text] */
  const KW = new Set('public private static final void int double boolean char class new return if else while for do break continue this null true false import throws throw try catch finally instanceof package'.split(' '));
  const RE = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\.\d+)|([A-Za-z_$][\w$]*)|(\s+)|([^\w\s"'])/g;
  const toks = A.tokens = src => {
    const out = []; let m; RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      let c = ''; const t = m[0];
      if (m[1]) c = 'c'; else if (m[2]) c = 's'; else if (m[3]) c = 'n'; else if (m[4]) c = KW.has(t) ? 'k' : /^[A-Z]\w*$/.test(t) && !/^[A-Z0-9_]+$/.test(t) ? 't' : /^\s*\(/.test(src.slice(RE.lastIndex, RE.lastIndex + 4)) ? 'm' : '';
      out.push([c, t]);
    }
    return out;
  };
  /* one html string per line; mark = [start, end] character range to underline */
  A.codeLines = (src, mark) => {
    const lines = ['']; let pos = 0; const put = (c, t, on) => { if (t) lines[lines.length - 1] += (on ? '<mark>' : '') + (c ? '<i class="' + c + '">' + esc(t) + '</i>' : esc(t)) + (on ? '</mark>' : ''); };
    for (const [c, t] of toks(src)) t.split('\n').forEach((part, i) => {
      if (i) { lines.push(''); pos++; }
      if (mark && pos < mark[1] && pos + part.length > mark[0]) { const a = Math.max(0, mark[0] - pos), b = Math.min(part.length, mark[1] - pos); put(c, part.slice(0, a)); put(c, part.slice(a, b), true); put(c, part.slice(b)); }
      else put(c, part);
      pos += part.length;
    });
    return lines;
  };
  /* static code panel with lane numbers. o: hl [lines], file, plain, onpick(line, row), nonum */
  A.code = (src, o) => {
    o = o || {}; src = src.replace(/^\n+|\s+$/g, ''); const hl = new Set([].concat(o.hl || []));
    const rows = A.codeLines(src).map((l, i) => { const row = h('div.ln' + (hl.has(i + 1) ? '.hl' : ''), h('span.lno', { 'aria-hidden': 'true' }, o.nonum ? '' : String(i + 1)), h('span.tx', { html: l || ' ' })); if (o.onpick) { row.setAttribute('role', 'button'); row.tabIndex = 0; row.classList.add('pick'); const f = () => o.onpick(i + 1, row); row.addEventListener('click', f); row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); } return row; });
    return h('div.code' + (o.plain ? '.plain' : '') + (o.nonum ? '.nonum' : ''), o.file && h('div.file', o.file), h('div.lines', { tabindex: '0', role: 'group', 'aria-label': o.file || 'Java code' }, rows));
  };

  /* saved data. Every course has its own keys; the hub reads both */
  A.makeStore = pre => ({
    get(k, d) { try { const v = localStorage.getItem(pre + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(pre + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  });
  const S = A.store = A.makeStore(CO.pre);
  try { if (localStorage.getItem('apcsa-progress') === null) for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/-apcsa-progress$/.test(k)) { localStorage.setItem('apcsa-progress', localStorage.getItem(k)); break; } } } catch (e) { /* storage blocked */ }
  A.day = d => { d = d || new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  A.dayDate = n => { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  A.fmtDay = (n, o) => A.dayDate(n).toLocaleDateString('en-US', o || { month: 'short', day: 'numeric' });
  A.name = () => { try { return (localStorage.getItem('apcsa-student-name') || '').trim(); } catch (e) { return ''; } };
  A.makeProgress = S => {
    const p = {
      all: () => { const v = S.get('progress', []); return Array.isArray(v) ? v : []; },
      has: id => p.all().includes(id),
      mark(id, on) { let v = p.all().filter(x => x !== id); if (on !== false) { v.push(id); const d = S.get('done-days', {}); if (!d[id]) { d[id] = A.day(); S.set('done-days', d); } } S.set('progress', v); }
    };
    return p;
  };
  A.progress = A.makeProgress(S);
  /* a lesson finished on these pages. The older slides of CSA Units 1 and 2 saved their progress under the same ids, so there only a result of this player counts */
  A.lessonDone = id => CO.id === 'csa' && /^u[12]-/.test(id) ? !!S.get('lesson-results', {})[id] : A.progress.has(id);
  /* spaced review: a missed question comes back after 1, 3, 7, 16 and 35 days. The physics unit checks (1c-01 ...) come before the lessons: a miss there is no weakness yet */
  const GAP = [1, 3, 7, 16, 35], check = id => CO.id === 'phys' && /^\dc-/.test(id);
  A.dueIn = S => { const v = S.get('review', {}), t = A.day(); return Object.keys(v).filter(k => v[k].due <= t).sort((a, b) => v[a].due - v[b].due); };
  A.review = {
    all: () => S.get('review', {}),
    due: () => A.dueIn(S),
    log(q, ok, secs, mode) {
      const v = A.review.all(), r = v[q.id], t = A.day();
      if (!ok) { if (!check(q.id) || A.progress.has('u' + q.t.replace('.', '-'))) v[q.id] = { b: 0, due: t + GAP[0], t: q.t }; } else if (r && r.due <= t) { r.b++; if (r.b >= GAP.length) delete v[q.id]; else r.due = t + GAP[r.b]; }
      S.set('review', v); const a = S.get('attempts', []); a.push([q.id, q.t, ok ? 1 : 0, Math.round(secs || 0), t, mode || 'l']); S.set('attempts', a.slice(-4000));
    }
  };
  /* topic -> {n, ok, secs} */
  A.topicStats = (from, modes) => { const out = {}; for (const [id, t, ok, s, d, m] of S.get('attempts', [])) { if (check(id) || from && d < from || modes && !modes.includes(m)) continue; const o = out[t] = out[t] || { n: 0, ok: 0, s: 0 }; o.n++; o.ok += ok; o.s += s; } return out; };

  A.load = src => new Promise((ok, no) => { const have = document.querySelector('script[data-src="' + src + '"]'); if (have) { if (have.dataset.ready) ok(); else { have.addEventListener('load', ok); have.addEventListener('error', no); } return; } const s = h('script', { src: src + (A.version ? '?v=' + A.version : ''), 'data-src': src }); s.addEventListener('load', () => { s.dataset.ready = '1'; ok(); }); s.addEventListener('error', () => no(new Error('Could not load ' + src))); document.head.append(s); });
  A.param = k => new URLSearchParams(location.search).get(k);
  /* the Back button can bring back a frozen copy of a page: a list with old ticks, a timed set with a dead clock. Load these again.
   * Lessons, sets without a clock, results and the playground stay as they are: answers and opened rows live only in memory */
  if (window.addEventListener) window.addEventListener('pageshow', e => { if (e.persisted && !document.querySelector('.lesson, .drill, .frq, .plainp, .res, .play')) location.reload(); });
  /* the units that a reader opened in a list belong to this entry of the browser history: they are still open after Back and after a reload */
  A.keepFolds = () => {
    const l = [...document.querySelectorAll('details.un')], now = () => l.map(d => d.open ? 1 : 0).join(''), was = (history.state || {}).folds; if (was && was.length === l.length) l.forEach((d, i) => { d.open = was[i] === '1'; });
    let last = now(); l.forEach(d => d.addEventListener('toggle', () => { if (now() !== last) { last = now(); history.replaceState(Object.assign({}, history.state, { folds: last }), ''); } }));
  };
  A.plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  A.clock = s => { s = Math.max(0, Math.round(s)); const p = x => String(x).padStart(2, '0'); return s >= 3600 ? Math.floor(s / 3600) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) : Math.floor(s / 60) + ':' + p(s % 60); };

  const ICON = {
    trap: 'M5 21V4m0 1c4-3 8 3 14 0v9c-6 3-10-3-14 0', exam: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16', key: 'M14.5 9.5a4 4 0 1 0-3.6 4L13 15.500h2v2h2v2h3v-3l-6.200-6', tip: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3',
    play: 'M7 4.500v15l12-7.500z', step: 'M5 5v14l9-7zM17 5v14', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', check: 'M4 12.500l5 5L20 6.500', x: 'M6 6l12 12M18 6L6 18', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', note: 'M5 4h14v12l-4 4H5zM15 20v-4h4M8 9h8M8 13h5', reset: 'M5 12a7 7 0 1 0 2-5L4 9M4 4v5h5'
  };
  A.icon = n => h('svg.ico', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: ICON[n] }));
  A.btn = (label, fn, o) => { o = o || {}; const b = h('button.btn' + (o.cls ? '.' + o.cls : ''), { type: 'button', onclick: fn, title: o.title, 'aria-label': o.aria }, o.icon && A.icon(o.icon), label && h('span', label)); return b; };
  A.link = (label, href, cls) => h('a.btn' + (cls ? '.' + cls : ''), { href }, h('span', label));

  /* first row = column heads, first cell of each row = row head (unless nohead) */
  A.table = (rows, nohead) => h('div.tw', h('table.t', h('thead', h('tr', rows[0].map(c => h('th', { html: A.inline(c), scope: 'col' })))), h('tbody', rows.slice(1).map(r => h('tr', r.map((c, i) => h(i || nohead ? 'td' : 'th', { html: A.inline(c), scope: i || nohead ? null : 'row' })))))));

  /* options with two columns ("0.5v | 2K" under two heads) and options that are figures: used by physics */
  A.optCols = x => h('span.oc', x.split(' | ').map(c => h('span', { html: A.inline(c) })));
  A.colsHead = q => h('div.oc-h', { 'aria-hidden': 'true' }, h('span'), h('span.oc', q.cols.map(c => h('span', { html: A.inline(c) }))));
  A.optsCls = q => q.o.some(x => typeof x !== 'string') ? '.figs' : q.cols ? '.cols' : '';

  /* page frame */
  A.logo = () => h('svg.logo', { viewBox: '0 0 48 32', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(i => h('rect', { x: 1.5 + i * 3.4, y: 1.5 + i * 3.4, width: 45 - i * 6.800, height: 29 - i * 6.800, rx: 14.5 - i * 3.400 })), h('circle', { cx: 24, cy: 30.4 - 5.1, r: 0 }));
  A.frame = (cur, o) => {
    o = o || CO; const nav = h('nav', { 'aria-label': 'Main' }, o.nav.map(([u, t]) => h('a', { href: u, 'aria-current': u === cur ? 'page' : null }, t)));
    document.body.prepend(h('a.skip', { href: '#main' }, 'Skip to content'), h('header.top', h('a.brand', { href: o.home }, A.logo(), h('span', o.name)), nav));
  };
  A.mount = (...k) => { const m = document.getElementById('main'); m.replaceChildren(...k.flat().filter(Boolean)); return m; };
})(window.APCSA);
