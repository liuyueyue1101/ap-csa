#!/usr/bin/env node
/* Opens every page of the physics course in headless Chrome. Every activity of every lesson is solved with its own key,
 * a wrong answer is tried where that is possible, every experiment has to reach its goals, and every set, exam and FRQ is opened.
 *   node scripts/physics-browser-check.cjs              everything
 *   node scripts/physics-browser-check.cjs u2-4 w-lab   only these lessons
 */
'use strict';
const fs = require('fs'), path = require('path'), { run } = require('./browser-run.cjs'), root = path.resolve(__dirname, '..', 'physics'), only = process.argv.slice(2);

/* ---- runs inside the page ---- */
function qa() {
  const A = window.APCSA, bad = [], wait = ms => new Promise(r => setTimeout(r, ms)), id = new URLSearchParams(location.search).get('lesson');
  let solved = 0;
  window.confirm = () => true;
  const report = () => { const p = document.createElement('pre'); p.id = 'qa'; p.textContent = 'QA_RESULT:' + btoa(unescape(encodeURIComponent(JSON.stringify({ bad: window.qaErrors.concat(bad), solved })))); document.body.append(p); };
  const wide = where => { const d = document.documentElement, w = d.scrollWidth - d.clientWidth; if (w > 0) { const e = [...document.querySelectorAll('main *')].filter(x => x.getBoundingClientRect().right > d.clientWidth + 1 && !x.closest('.tw, .stage, .fig, .katex-display')).slice(0, 2).map(x => x.tagName + '.' + x.className); bad.push(where + ': the page is ' + w + ' px wider than the window (' + e.join(', ') + ')'); } };
  const same = html => { const d = document.createElement('span'); d.innerHTML = A.inline(html); return d.innerHTML; }, val = a => typeof a === 'function' ? a(10) : a;
  /* labels in figures: none may be cut off, and no two may cover each other */
  const labels = (where, host) => (host || document.querySelector('.scene')).querySelectorAll('svg.fig').forEach((s, n) => {
    const v = s.viewBox.baseVal, b = [...s.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('[transform*=rotate]')).map(t => ({ t: t.textContent, r: t.getBBox(), g: t.closest('g[transform]') }));
    b.forEach(x => { if (!x.g && (x.r.x < v.x - 2 || x.r.y < v.y - 4 || x.r.x + x.r.width > v.x + v.width + 3 || x.r.y + x.r.height > v.y + v.height + 5)) bad.push(where + ', figure ' + (n + 1) + ': the label “' + x.t + '” sticks out'); });
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const p = b[i].r, q = b[j].r, w = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), h = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y); if (w > 2 && h > p.height * .25) bad.push(where + ', figure ' + (n + 1) + ': the labels “' + b[i].t + '” and “' + b[j].t + '” cover each other'); }
  });

  /* the figures of a whole set, exam or FRQ, also those that the page does not show yet */
  const figures = (x, out, seen) => { if (!x || typeof x !== 'object' || seen.has(x)) return out; seen.add(x); if (!Array.isArray(x) && (x.d && x.w && Array.isArray(x.d) || x.gx && x.gy || x.fbd || x.bars || x.row)) out.push(x); else for (const k of Object.keys(x)) figures(x[k], out, seen); return out; };
  const sheets = () => { const host = document.createElement('div'); host.style.width = '900px'; document.body.append(host); for (const d of [...Object.values(A.sets), ...Object.values(A.exams), ...Object.values(A.frqs)]) (d.qs || d.mcq || [d]).forEach(q => { const f = figures(q, [], new Set()); host.replaceChildren(...f.map(g => A.fig(g))); labels(q.id || d.id, host); }); host.remove(); };

  async function scene(k) {
    const box = document.querySelector('.scene'), S = A.lessons[id].scenes[k], all = (q, x) => [...(x || box).querySelectorAll(q)], btn = (w, t) => all('button', w).find(b => b.textContent.trim() === t);
    const type = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, verdict = w => { const f = all('.feedback.show', w).pop(); return f ? (f.classList.contains('yes') ? 'yes' : 'no') : ''; };
    const need = (ok, text) => { if (!ok) throw new Error(text); }, blocks = [];
    const walk = b => { if (!b || typeof b !== 'object') return; if (b.side) return b.side.forEach(c => c.forEach(walk)); blocks.push(b); if (b.cmp) b.cmp.forEach(c => (c.b || []).forEach(walk)); };
    S.b.forEach(walk); if (k === 0 && A.lessons[id].art) walk(A.lessons[id].art);
    async function each(sel, kind, solve) {
      const els = all(sel).filter(e => !e.parentElement.closest(sel)), list = blocks.filter(b => b[kind] !== undefined);
      if (els.length !== list.length) bad.push('scene ' + (k + 1) + ': ' + els.length + ' ' + kind + ' widgets for ' + list.length + ' blocks');
      for (let i = 0; i < Math.min(els.length, list.length); i++) try { await solve(els[i], list[i]); solved++; } catch (e) { bad.push('scene ' + (k + 1) + ', ' + kind + ' ' + (i + 1) + ': ' + e.message); }
    }
    const yes = w => need(verdict(w) === 'yes', 'the key is not accepted: ' + (all('.feedback.show', w).pop() || { textContent: 'no feedback' }).textContent.slice(0, 90));
    await each('.w.mcq', 'ask', async (w, q) => { const order = A.optionOrder(q), right = A.rightIndex(q), o = all('.opt', w); o[order.findIndex(x => x !== right)].click(); need(verdict(w) === 'no', 'a wrong option is not marked'); o[order.indexOf(right)].click(); yes(w); });
    await each('.w.order', 'order', async (w, b) => { for (const l of b.order) { const c = all('.bank .line', w).find(x => x._l === l); need(c, 'missing line ' + l); c.click(); } btn(w, 'Check').click(); yes(w); });
    await each('.w.sorter', 'sort', async (w, b) => { for (const li of all('.sort li', w)) { const it = b.items.find(x => same(x[0]) === li.querySelector('.it').innerHTML); need(it, 'unknown item'); all('.bin', li)[it[1]].click(); } yes(w); });
    await each('.w.pairs', 'pairs', async (w, b) => { const [l, r] = all('.col', w); for (const [x, y] of b.pairs) { [...l.children].find(e => e.innerHTML === same(x) && !e.dataset.ok).click(); [...r.children].find(e => e.innerHTML === same(y) && !e.dataset.ok).click(); } yes(w); });
    await each('.w.think', 'think', async w => { btn(w, 'Show answer').click(); need(!w.querySelector('.ans-text').hidden, 'the answer stays hidden'); });
    await each('.w.numq:not(.inner)', 'num', async (w, b) => { const p = b.parts || [[null, b.a]], x = all('.nin', w); x.forEach((e, i) => type(e, String(val(p[i][1]) * 1.7 + (val(p[i][1]) < 0 ? -1.1 : 1.1)))); btn(w, 'Check').click(); need(verdict(w) === 'no', 'a wrong number is accepted'); x.forEach((e, i) => type(e, A.fmt(val(p[i][1])))); btn(w, 'Check').click(); yes(w); });
    await each('.w.exprq', 'expr', async (w, b) => { const x = w.querySelector('.ans'); all('.keys .key:not(.op)', w).forEach(e => e.click()); need(x.value && !w.querySelector('.xprev.bad'), 'the keys type letters that cannot be read: ' + x.value); type(x, b.vars[0] + '+7'); btn(w, 'Check').click(); need(verdict(w) === 'no', 'a wrong formula is accepted'); type(x, b.a.replace(/[a-zA-Z_]\w*/g, v => b.vars.includes(v) ? A.typed(v) : v)); btn(w, 'Check').click(); yes(w); });
    await each('.w.rankq', 'rank', async (w, b) => { const u = [...new Set(b.want)].sort((p, q) => q - p); all('.sort li', w).forEach((li, i) => all('.bin', li)[u.indexOf(b.want[i])].click()); btn(w, 'Check').click(); yes(w); });
    await each('.w.exq', 'ex', async w => { let n = 0; while (w.querySelector('.bar button') && n++ < 30) w.querySelector('.bar button').click(); need(n < 30, 'the example does not end'); });
    for (const [c, kind] of [['fbdq', 'fbdq'], ['barq', 'barq'], ['sketchq', 'sketch'], ['plotq', 'plot'], ['sim', 'sim']]) await each('.w.' + c, kind, async (w, b) => { w.solve(); if (kind !== 'sim' || b.goal || b.guess) yes(w); });
    if (/\[object|\bundefined\b|\bNaN\b|\$/.test(box.innerText)) bad.push('scene ' + (k + 1) + ': broken text: ' + /.{0,40}(\[object|\bundefined\b|\bNaN\b|\$).{0,20}/.exec(box.innerText)[0]); if (box.querySelector('.katex-error')) bad.push('scene ' + (k + 1) + ': broken formula ' + box.querySelector('.katex-error').textContent);
  }

  (async () => {
    try {
      for (let i = 0; i < 100 && !document.querySelector('main > *'); i++) await wait(50); if (document.fonts) await document.fonts.ready;
      if (id) {
        const L = A.lessons[id]; if (!L) throw new Error('the lesson did not load');
        for (let k = 0; k < L.scenes.length; k++) { wide('scene ' + (k + 1)); labels('scene ' + (k + 1)); await scene(k); await wait(20); wide('scene ' + (k + 1) + ', solved'); document.querySelector('.l-foot .go').click(); await wait(20); }
        if (!A.progress.has(id)) bad.push('the lesson is not marked as done');
      } else {
        await wait(300); wide('page'); solved = 1; if (A.figSvg) sheets(); const score = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Score my answer');
        if (score) { score.click(); await wait(100); const n = document.querySelectorAll('.rv').length; if (!n) bad.push('no solution'); document.querySelectorAll('details').forEach(d => { d.open = true; }); await wait(100); wide('the solution'); document.querySelectorAll('.katex-error').forEach(e => bad.push('broken formula ' + e.textContent)); }
        const text = document.getElementById('main').innerText.trim(); if (/could not be loaded|does not exist/i.test(text) || text.length < 80) bad.push('the page is empty: ' + text.slice(0, 80)); if (/\[object|\bundefined\b|\bNaN\b/.test(text)) bad.push('broken text');
      }
    } catch (e) { bad.push(String(e.message || e)); } report();
  })();
}

const list = d => fs.existsSync(path.join(root, 'content', d)) ? fs.readdirSync(path.join(root, 'content', d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
const lessons = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(u => list('unit' + u).map(x => 'u' + x)).concat(list('more'));
const pages = only.length ? only.map(x => /[.?]/.test(x) ? x : 'learn.html?lesson=' + x) : [...lessons.map(x => 'learn.html?lesson=' + x), ...['index', 'practice', 'exam', 'frq', 'sheet', 'schedule'].map(x => x + '.html'), ...[1, 2, 3, 4, 5, 6, 7, 8].map(u => 'unit.html?u=' + u), ...list('practice').map(x => 'practice.html?set=' + x), ...list('exams').map(x => 'exam.html?exam=' + x.replace('exam-', '')), ...list('frq').map(x => 'frq.html?q=' + x), 'practice.html?drill=units'];
run(pages.map(p => 'physics/' + p), qa, /lesson=/);
