/* browser-run.cjs - opens pages of this repository in headless Chrome and collects what a test function inside the page reports.
 * Used by browser-lesson-check.cjs, attempts-check.cjs, exam-check.cjs and physics-browser-check.cjs. No packages needed.
 * CHROME_BIN names the browser if it is not on the PATH, SIZE=500x900 sets the window, JOBS the number of pages at the same time.
 * Chrome opens no window below 500 px. For the width of a phone, SIZE=360x740, let CHROME_BIN name a chrome-headless-shell.
 */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
/* qa: function that runs in the page and adds <pre>QA_RESULT:base64 of { bad: [texts], solved: n }</pre>. count: which pages count for the sum */
/* runs in every page from the start, also in frames: a word such as "false" or "null" between elements is an expression that was never meant to be shown */
function stray() {
  const seen = new Set(), look = n => { if (!/^\s*(false|null|undefined|NaN|\[object \w+\])\s*$/.test(n.data) || !n.parentElement || !n.parentElement.children.length) return; const t = 'the page shows the word “' + n.data.trim() + '” in ' + n.parentElement.tagName.toLowerCase() + '.' + n.parentElement.className; if (!seen.has(t)) { seen.add(t); (window.top.qaErrors || window.qaErrors).push(t); } };
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 3) look(n); else if (n.nodeType === 1 && n.id !== 'qa') { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) look(w.currentNode); } }))).observe(document.body, { childList: true, subtree: true });
}
exports.run = (pages, qa, count) => {
  const chrome = [process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean).find(b => spawnSync(b, ['--version'], { stdio: 'ignore' }).status === 0);
  if (!chrome) { console.error('FAIL: headless Chrome or Chromium is required (set CHROME_BIN)'); process.exit(1); }
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1'), file = path.join(root, decodeURIComponent(u.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    let body = fs.readFileSync(file); if (file.endsWith('.html')) body = String(body).replace('<body>', "<body><script>window.qaErrors=[];if(innerWidth>" + parseInt(process.env.SIZE || 1440) + ")qaErrors.push('the window is '+innerWidth+' px wide, wider than SIZE asks for');addEventListener('error',function(e){qaErrors.push('page error: '+(e.message||'could not load '+(e.target.src||e.target.href)));},true);(" + stray + ')();</script>').replace('</body>', '<script>(' + qa + ')();</script></body>');
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
  });
  const open = (port, page) => new Promise(done => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apcsa-qa-')), size = (process.env.SIZE || '1440x900').replace('x', ',');
    const p = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--user-data-dir=' + dir, '--window-size=' + size, '--virtual-time-budget=120000', '--dump-dom', 'http://127.0.0.1:' + port + '/' + page], { stdio: ['ignore', 'pipe', 'ignore'] });
    let out = ''; p.stdout.on('data', d => { out += d; }); const timer = setTimeout(() => p.kill('SIGKILL'), 90000);
    p.on('close', () => { clearTimeout(timer); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); const m = /QA_RESULT:([A-Za-z0-9+/=]+)/.exec(out); done(m ? JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')) : { bad: ['no result from the browser'], solved: 0 }); });
  });
  server.listen(0, '127.0.0.1', async () => {
    const port = server.address().port, queue = pages.slice(); let failed = 0, solved = 0;
    await Promise.all(Array.from({ length: Math.min(+process.env.JOBS || Math.max(2, Math.min(6, os.cpus().length - 1)), queue.length) }, async () => {
      while (queue.length) { const page = queue.shift(), r = await open(port, page); if (count.test(page)) solved += r.solved; if (r.bad.length) { failed++; console.error('FAIL ' + page + '\n  ' + r.bad.join('\n  ')); } }
    }));
    server.close(); console.log(pages.length + ' pages opened, ' + solved + ' activities solved, ' + (failed ? failed + ' pages with problems' : 'all good')); process.exitCode = failed ? 1 : 0;
  });
};
