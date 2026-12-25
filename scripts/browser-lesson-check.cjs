#!/usr/bin/env node
/* Opens the pages of Unit 3, Unit 4 and the exam preparation in headless Chrome.
 * Every activity of every lesson is solved with its own key, one wrong answer is tried where that is possible,
 * and every set, mock exam and FRQ is opened. Page errors, dead activities and pages wider than the window fail.
 *   node scripts/browser-lesson-check.cjs            everything
 *   node scripts/browser-lesson-check.cjs u4-9 w-day only these lessons
 * No packages needed. CHROME_BIN names the browser if it is not on the PATH, SIZE=500x900 sets the window.
 */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..'), only = process.argv.slice(2);
const chrome = [process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean).find(b => spawnSync(b, ['--version'], { stdio: 'ignore' }).status === 0);
if (!chrome) { console.error('FAIL: headless Chrome or Chromium is required (set CHROME_BIN)'); process.exit(1); }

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
      const els = all(sel).filter(e => !e.parentElement.closest(sel)), list = blocks.filter(b => b[kind]);
      if (els.length !== list.length) bad.push('scene ' + (k + 1) + ': ' + els.length + ' ' + kind + ' widgets for ' + list.length + ' blocks');
      for (let i = 0; i < Math.min(els.length, list.length); i++) try { await solve(els[i], list[i]); solved++; } catch (e) { bad.push('scene ' + (k + 1) + ', ' + kind + ' ' + (i + 1) + ': ' + e.message); }
    }
    await each('.runbox', 'run', async (w, b) => {
      if (b.sol) { btn(w, 'Solution').click(); need(/Run your own/.test(w.querySelector('.sol').textContent), 'the solution opens before a try'); btn(w, 'Run').click(); need(verdict(w) !== 'yes', 'the starting code already passes'); type(w.querySelector('textarea'), b.sol); btn(w, 'Run').click(); need(verdict(w) === 'yes', 'the solution is not accepted'); }
      else { btn(w, 'Run').click(); need(w.querySelector('.run-out').childNodes.length, 'no output'); }
      const step = btn(w, 'Step through'); if (step) { step.click(); await wait(30); need(w.querySelector('.stepper'), 'no stepper'); btn(w, 'Close').click(); }
    });
    await each('.w.mcq', 'ask', async (w, q) => { const order = A.optionOrder(q), right = A.rightIndex(q), o = all('.opt', w); o[order.findIndex(x => x !== right)].click(); need(verdict(w) === 'no', 'a wrong option is not marked'); o[order.indexOf(right)].click(); need(verdict(w) === 'yes', 'the right option is not accepted'); });
    await each('.w.predict', 'predict', async (w, b) => { const r = JavaLite.run((b.pre ? b.pre + '\n' : '') + b.predict, { files: b.files, seed: b.seed }); type(w.querySelector('.ans'), A.norm(r.out)); btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the right output is not accepted'); });
    await each('.w.fill', 'fill', async (w, b) => { const keys = [...b.fill.matchAll(/«(.+?)»/g)].map(m => m[1].split('|')); all('.blank', w).forEach((x, j) => type(x, keys[j][keys[j].length - 1])); btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the key is not accepted'); });
    await each('.w.order', 'order', async (w, b) => { for (const l of b.order) { const c = all('.bank .line', w).find(x => x._l === l); need(c, 'missing line ' + l); c.click(); } btn(w, 'Check').click(); need(verdict(w) === 'yes', 'the right order is not accepted'); });
    await each('.w.bug', 'bug', async (w, b) => { const l = [].concat(b.line), rows = all('.ln', w); rows[rows.findIndex((_, i) => !l.includes(i + 1))].click(); need(verdict(w) === 'no', 'a wrong line is accepted'); rows[l[0] - 1].click(); need(verdict(w) === 'yes', 'the right line is not accepted'); });
    await each('.w.sorter', 'sort', async (w, b) => { for (const li of all('.sort li', w)) { const it = b.items.find(x => same(x[0]) === li.querySelector('.it').innerHTML); need(it, 'unknown item'); all('.bin', li)[it[1]].click(); } need(verdict(w) === 'yes', 'sorting does not end'); });
    await each('.w.pairs', 'pairs', async (w, b) => { const [l, r] = all('.col', w); for (const [x, y] of b.pairs) { [...l.children].find(e => e.innerHTML === same(x) && !e.dataset.ok).click(); [...r.children].find(e => e.innerHTML === same(y) && !e.dataset.ok).click(); } need(verdict(w) === 'yes', 'matching does not end'); });
    await each('.w.think', 'think', async w => { btn(w, 'Show answer').click(); need(!w.querySelector('.ans-text').hidden, 'the answer stays hidden'); });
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
        if (!A.progress.has(id)) bad.push('the lesson is not marked as done');
      } else { await wait(300); wide('page'); solved = 1; const text = document.getElementById('main').innerText.trim(); if (/could not be loaded|does not exist/i.test(text) || text.length < 80) bad.push('the page is empty: ' + text.slice(0, 80)); }
    } catch (e) { bad.push(String(e.message || e)); } report();
  })();
}

/* ---- server and browser ---- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1'), file = path.join(root, decodeURIComponent(u.pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  let body = fs.readFileSync(file); if (file.endsWith('.html')) body = String(body).replace('<body>', "<body><script>window.qaErrors=[];addEventListener('error',function(e){qaErrors.push('page error: '+(e.message||'could not load '+(e.target.src||e.target.href)));},true);</script>").replace('</body>', '<script>(' + qa + ')();</script></body>');
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
});
const list = d => fs.readdirSync(path.join(root, 'content', d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const lessons = [...list('unit3').map(x => 'u' + x), ...list('unit4').map(x => 'u' + x), ...list('more')];
const pages = only.length ? only.map(x => 'learn.html?lesson=' + x) : [...lessons.map(x => 'learn.html?lesson=' + x), 'index.html', 'practice.html', 'exam.html', 'frq.html', 'playground.html', 'schedule.html', 'parents.html', ...list('practice').map(x => 'practice.html?set=' + x), ...list('exams').map(x => 'exam.html?exam=' + x.replace('exam-', '')), ...list('frq').map(x => 'frq.html?q=' + x), 'practice.html?drill=sort'];

const open = (port, page) => new Promise(done => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apcsa-qa-')), size = (process.env.SIZE || '1440x900').replace('x', ',');
  const p = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--user-data-dir=' + dir, '--window-size=' + size, '--virtual-time-budget=120000', '--dump-dom', 'http://127.0.0.1:' + port + '/' + page], { stdio: ['ignore', 'pipe', 'ignore'] });
  let out = ''; p.stdout.on('data', d => { out += d; }); const timer = setTimeout(() => p.kill('SIGKILL'), 90000);
  p.on('close', () => { clearTimeout(timer); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); const m = /QA_RESULT:([A-Za-z0-9+/=]+)/.exec(out); done(m ? JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')) : { bad: ['no result from the browser'], solved: 0 }); });
});
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port, queue = pages.slice(); let failed = 0, solved = 0;
  await Promise.all(Array.from({ length: Math.min(+process.env.JOBS || Math.max(2, Math.min(6, os.cpus().length - 1)), queue.length) }, async () => {
    while (queue.length) { const page = queue.shift(), r = await open(port, page); if (/lesson=/.test(page)) solved += r.solved; if (r.bad.length) { failed++; console.error('FAIL ' + page + '\n  ' + r.bad.join('\n  ')); } }
  }));
  server.close(); console.log(pages.length + ' pages opened, ' + solved + ' activities solved, ' + (failed ? failed + ' pages with problems' : 'all good')); process.exitCode = failed ? 1 : 0;
});
