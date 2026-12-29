#!/usr/bin/env node
/* Opens the pages of the course in headless Chrome: lessons, practice, mock exams and exam preparation.
 * Every activity of every lesson is solved with its own key, one wrong answer is tried where that is possible,
 * and every set, mock exam and FRQ is opened. Page errors, dead activities and pages wider than the window fail.
 *   node scripts/browser-lesson-check.cjs            everything
 *   node scripts/browser-lesson-check.cjs u4-9 w-day only these lessons, or pages such as csa.html and 'unit.html?u=2'
 * No packages needed. CHROME_BIN names the browser if it is not on the PATH, SIZE=500x900 sets the window.
 */
'use strict';
const fs = require('fs'), path = require('path'), { run } = require('./browser-run.cjs');
const root = path.resolve(__dirname, '..'), only = process.argv.slice(2);

/* ---- runs inside the page ---- */
function qa() {
  const A = window.APCSA, bad = [], wait = ms => new Promise(r => setTimeout(r, ms)), id = new URLSearchParams(location.search).get('lesson');
  let solved = 0;
  window.confirm = () => true;
  const report = () => { const p = document.createElement('pre'); p.id = 'qa'; p.textContent = 'QA_RESULT:' + btoa(unescape(encodeURIComponent(JSON.stringify({ bad: window.qaErrors.concat(bad), solved })))); document.body.append(p); };
  const wide = where => { const d = document.documentElement, w = d.scrollWidth - d.clientWidth; if (w > 0) bad.push(where + ': the page is ' + w + ' px wider than the window'); };
  const same = html => { const d = document.createElement('span'); d.innerHTML = A.inline(html); return d.innerHTML; };

  async function scene(k) {
    const box = document.querySelector('.scene'), S = A.lessons[id].scenes[k], all = (q, x) => [...(x || box).querySelectorAll(q)], btn = (w, t) => all('button', w).find(b => b.textContent.trim() === t);
    const type = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, verdict = w => { const f = all('.feedback.show', w).pop(); return f ? (f.classList.contains('yes') ? 'yes' : 'no') : ''; };
    const need = (ok, text) => { if (!ok) throw new Error(text); }, blocks = [];
    const walk = b => { if (!b || typeof b !== 'object') return; if (b.side) return b.side.forEach(c => c.forEach(walk)); blocks.push(b); if (b.cmp) b.cmp.forEach(c => (c.b || []).forEach(walk)); };
    S.b.forEach(walk); if (k === 0 && A.lessons[id].art) walk(A.lessons[id].art);
    async function each(sel, kind, solve) {
      const els = all(sel).filter(e => !e.parentElement.closest(sel)), list = blocks.filter(b => (b[kind] || b[kind] === '') && !b.viz);
      if (els.length !== list.length) bad.push('scene ' + (k + 1) + ': ' + els.length + ' ' + kind + ' widgets for ' + list.length + ' blocks');
      for (let i = 0; i < Math.min(els.length, list.length); i++) try { await solve(els[i], list[i]); solved++; } catch (e) { bad.push('scene ' + (k + 1) + ', ' + kind + ' ' + (i + 1) + ': ' + e.message); }
    }
    await each('.runbox', 'run', async (w, b) => {
      if (b.sol) { btn(w, 'Solution').click(); need(/Run your own/.test(w.querySelector('.sol').textContent), 'the solution opens before a try'); btn(w, 'Run').click(); need(verdict(w) !== 'yes', 'the starting code already passes'); type(w.querySelector('textarea'), b.sol); btn(w, 'Run').click(); need(verdict(w) === 'yes', 'the solution is not accepted'); }
      else { btn(w, 'Run').click(); need(w.querySelector('.run-out').childNodes.length, 'no output'); }
      const step = btn(w, 'Step through'); if (step) { step.click(); await wait(30); need(w.querySelector('.stepper'), 'no stepper'); btn(w, 'Close').click(); }
    });
    await each('.w.mcq', 'ask', async (w, q) => { const order = A.optionOrder(q), right = A.rightIndex(q), o = all('.opt', w); o[order.findIndex(x => x !== right)].click(); need(verdict(w) === 'no', 'a wrong option is not marked'); o[order.indexOf(right)].click(); need(verdict(w) === 'yes', 'the right option is not accepted'); });
    if (S.b.some(b => b.look)) {      // every question was missed once, so every one names its scenes; the links lead there and back
      const lines = all('.w.mcq > .look:not([hidden])'), asks = S.b.filter(b => b.look); if (lines.length !== asks.length) bad.push('scene ' + (k + 1) + ': ' + lines.length + ' of ' + asks.length + ' missed questions name a scene');
      for (let i = 0; i < lines.length; i++) for (const [j, t] of asks[i].look.entries()) {
        const b = lines[i].querySelectorAll('.btn')[j]; if (!b) { bad.push('scene ' + (k + 1) + ': no link to ' + t); continue; } const far = A.farScene(t); if (far) { if (b.getAttribute('href') !== '?lesson=' + far.id + '&s=' + far.k || b.target !== '_blank') bad.push('the link to ' + t + ' leads to ' + b.href); continue; }
        b.click(); await wait(10); if (box.querySelector('h2').innerHTML !== same(t)) bad.push('the link to ' + t + ' opens ' + box.querySelector('h2').textContent);
        const home = btn(document.querySelector('.l-foot'), 'Back to the questions'); if (!home || home.hidden) { bad.push('no way back to the questions'); continue; } wide('scene opened from a question'); home.click(); await wait(10); if (!box.contains(lines[i])) bad.push('the way back does not lead to the questions');
      }
    }
    await each('.w.predict', 'predict', async (w, b) => { const r = JavaLite.run((b.pre ? b.pre + '\n' : '') + b.predict, { files: b.files, seed: b.seed }); type(w.querySelector('.ans'), A.norm(r.out)); btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the right output is not accepted'); });
    await each('.w.fill', 'fill', async (w, b) => { const keys = [...b.fill.matchAll(/«(.+?)»/g)].map(m => m[1].split('|')); all('.blank', w).forEach((x, j) => type(x, keys[j][keys[j].length - 1])); btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the key is not accepted'); });
    await each('.w.order', 'order', async (w, b) => { for (const l of b.order) { const c = all('.bank .line', w).find(x => x._l === l); need(c, 'missing line ' + l); c.click(); } btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the right order is not accepted'); });
    await each('.w.bug', 'bug', async (w, b) => { const l = [].concat(b.line), rows = all('.ln', w); rows[rows.findIndex((_, i) => !l.includes(i + 1))].click(); need(verdict(w) === 'no', 'a wrong line is accepted'); rows[l[0] - 1].click(); need(verdict(w) === 'yes', 'the right line is not accepted'); });
    await each('.w.sorter', 'sort', async (w, b) => { for (const li of all('.sort li', w)) { const it = b.items.find(x => same(x[0]) === li.querySelector('.it').innerHTML); need(it, 'unknown item'); all('.bin', li)[it[1]].click(); } need(verdict(w) === 'yes', 'sorting does not end'); });
    await each('.w.pairs', 'pairs', async (w, b) => { const [l, r] = all('.col', w); for (const [x, y] of b.pairs) { [...l.children].find(e => e.innerHTML === same(x) && !e.dataset.ok).click(); [...r.children].find(e => e.innerHTML === same(y) && !e.dataset.ok).click(); } need(verdict(w) === 'yes', 'matching does not end'); });
    await each('.w.think', 'think', async w => { btn(w, 'Show answer').click(); need(!w.querySelector('.ans-text').hidden, 'the answer stays hidden'); });
    /* interactive models: solve() plays them with the right answers and returns '' or what went wrong */
    const models = all('.w.model'), want = blocks.filter(b => b.viz && !b.mini && ['collapse', 'live', 'robot', 'ring', 'random', 'cuts', 'paint'].includes(b.viz));
    if (models.length !== want.length) bad.push('scene ' + (k + 1) + ': ' + models.length + ' models for ' + want.length + ' blocks');
    models.forEach((w, i) => { const e = w.solve ? w.solve() : 'has no solve()'; if (e) bad.push('scene ' + (k + 1) + ', model ' + (i + 1) + ' (' + (want[i] || {}).viz + '): ' + e); else solved++; });
    const steppers = all('.stepper').filter(e => !e.closest('.runbox,.mcq,.predict')), steps = blocks.filter(b => b.step);
    if (steppers.length !== steps.length) bad.push('scene ' + (k + 1) + ': ' + steppers.length + ' steppers for ' + steps.length + ' blocks');
    for (let i = 0; i < Math.min(steppers.length, steps.length); i++) {
      const w = steppers[i], range = w.querySelector('input[type=range]'), stops = w.result && A.quizStops(w.result, steps[i].quiz); let guard = 0;
      if (!w.result) { bad.push('scene ' + (k + 1) + ': the code of a stepper does not compile'); continue; }
      while (+range.value < +range.max && guard++ < 2000) { const at = +range.value; w.querySelector('.st-bar .main').click(); const ask = w.querySelector('.stop'); if (!ask.hidden && ask.querySelector('input')) { type(ask.querySelector('input'), String(A.quizAnswer(w.result, at, stops.get(at)))); btn(ask, 'Check').click(); if (!/Correct/.test(w.querySelector('.stop').textContent)) bad.push('scene ' + (k + 1) + ': the right answer of the stepper is not accepted'); } }
      if (+range.value < +range.max) bad.push('scene ' + (k + 1) + ': the stepper gets stuck'); solved++;
    }
    if (/Missing visual|\[object|\bundefined\b|\bNaN\b/.test(box.textContent)) bad.push('scene ' + (k + 1) + ': broken text');
  }

  (async () => {
    try {
      for (let i = 0; i < 100 && !document.querySelector('main > *'); i++) await wait(50);
      if (id) {
        const L = A.lessons[id]; if (!L) throw new Error('the lesson did not load');
        for (let k = 0; k < L.scenes.length; k++) { wide('scene ' + (k + 1)); await scene(k); await wait(20); wide('scene ' + (k + 1) + ', solved'); document.querySelector('.l-foot .go').click(); await wait(20); }
        wide('last page'); if (!A.lessonDone(id)) bad.push('the lesson is not marked as done'); if (/^u/.test(id) && !document.querySelector('.sum li')) bad.push('the page to remember is missing');
      } else {
        if (/\/unit\.html$/.test(location.pathname)) { const n = () => document.querySelectorAll('.sm li').length && document.querySelectorAll('.sm').length, u = +A.param('u'), want = A.cat.lessons.filter(l => l.unit === u && l.topic).length; for (let i = 0; i < 100 && !n(); i++) await wait(50); if (n() !== want) bad.push('the page shows ' + n() + ' of ' + want + ' lessons'); }
        await wait(300); wide('page'); solved = 1; const text = document.getElementById('main').innerText.trim(); if (/could not be loaded|does not exist/i.test(text) || text.length < 80) bad.push('the page is empty: ' + text.slice(0, 80)); }
    } catch (e) { bad.push(String(e.message || e)); } report();
  })();
}

const list = d => fs.readdirSync(path.join(root, 'content', d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const lessons = [...['unit1', 'unit2', 'unit3', 'unit4'].flatMap(u => list(u).map(x => 'u' + x)), ...list('more')];
const pages = only.length ? only.map(x => /[.?]/.test(x) ? x : 'learn.html?lesson=' + x) : [...lessons.map(x => 'learn.html?lesson=' + x), 'index.html', 'csa.html', ...[1, 2, 3, 4].map(u => 'unit.html?u=' + u), 'practice.html', 'exam.html', 'frq.html', 'playground.html', 'schedule.html', 'parents.html', ...list('practice').map(x => 'practice.html?set=' + x), ...list('exams').map(x => 'exam.html?exam=' + x.replace('exam-', '')), ...list('frq').map(x => 'frq.html?q=' + x), 'practice.html?drill=sort'];
run(pages, qa, /lesson=/);
