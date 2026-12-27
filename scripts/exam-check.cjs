#!/usr/bin/env node
/* Takes whole mock exams of both courses in headless Chrome, in a frame:
 * first with a clock that runs out in both sections, then completely, with a reload in the middle of Section I and in the break,
 * scores Section II, opens the result again from the list, and clears the exam.
 *   node scripts/exam-check.cjs                every mock exam
 *   node scripts/exam-check.cjs 1 physics/2    only these exams
 */
'use strict';
const fs = require('fs'), path = require('path'), { run } = require('./browser-run.cjs'), root = path.resolve(__dirname, '..'), only = process.argv.slice(2);

/* ---- runs inside the page; the pages under test are opened in a frame ---- */
function qa() {
  if (window !== window.top) return; const bad = [], what = new URLSearchParams(location.search).get('qa'), id = what.split('/').pop(), base = what.slice(0, -id.length), PRE = base ? 'apphys-' : 'apcsa-'; let solved = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms)), need = (ok, text) => { if (!ok) throw new Error(text); };
  const f = document.createElement('iframe'); f.style.cssText = 'width:' + innerWidth + 'px;height:800px;border:0'; document.body.append(f);
  const D = () => f.contentDocument, W = () => f.contentWindow, all = q => [...D().querySelectorAll(q)], btn = t => all('button, a.btn').find(b => b.textContent.trim() === t), text = () => D().querySelector('main').innerText;
  const until = async (fn, name) => { for (let i = 0; i < 240; i++) { let v; try { v = fn(); } catch (e) { /* the page is still loading */ } if (v) return v; await wait(25); } throw new Error('no ' + name); };
  const press = async t => { const b = await until(() => btn(t), 'button “' + t + '”'); W().confirm = () => true; b.click(); await wait(30); };
  const loaded = async (q, name) => { await until(() => D().readyState === 'complete' && D().querySelector(q), name); W().confirm = () => true; }, open = async (url, q) => { f.src = 'about:blank'; await wait(40); f.src = base + url; await loaded(q, url); };
  const again = async (q, name) => { W().location.reload(); await wait(150); await loaded(q, name); }, get = k => JSON.parse(localStorage.getItem(PRE + k) || 'null'), set = (k, v) => localStorage.setItem(PRE + k, JSON.stringify(v));
  const wide = where => { const d = D().documentElement; if (d.scrollWidth > d.clientWidth) bad.push(where + ': the page is wider than the window'); }, errors = () => { const w = W().qaErrors; if (w && w.length) bad.push(...w.splice(0)); };
  const page = 'exam.html?exam=' + id, row = () => all('.exams a').find(a => a.getAttribute('href') === page), big = () => D().querySelector('.big b').textContent;
  (async () => {
    try {
      localStorage.clear();
      /* the clock runs out in both sections */
      await open('exam.html', '.exams a'); need(/Open$/.test(row().innerText.trim()), 'a new exam is not offered with “Open”'); wide('the list');
      await open(page, '.sect'); wide('the start'); await press('Start Section I'); await until(() => D().querySelector('.q-body .opt'), 'first question'); D().querySelector('.q-body .opt').click(); await wait(30); errors(); W().addEventListener('pagehide', () => { const s = get('run-' + id); s.left = 1.5; set('run-' + id, s); }); await again('.q-body .opt', 'question after a reload');
      await until(() => D().querySelector('main h1') && D().querySelector('main h1').textContent === 'Break', 'break after the clock of Section I ran out'); need(get('exam-' + id).mcq.ans.filter(a => a !== null).length === 1, 'the answer from before is lost'); await press('Start Section II'); await until(() => D().querySelector('.frq-e'), 'Section II');
      errors(); W().addEventListener('pagehide', () => { const s = get('exam-' + id); s.fleft = 1.5; set('exam-' + id, s); }); await again('.frq-e', 'Section II after a reload'); await until(() => D().querySelector('.res'), 'result after the clock of Section II ran out'); need(!text().includes('is not done yet'), 'a section counts as not done after the time is over'); solved++;
      await press('Clear this exam and take it again'); await loaded('.sect', 'start after clearing'); need(btn('Start Section I'), 'an old run is still there after clearing');

      /* the whole exam: every fourth answer wrong, the last question open, one marked for review */
      localStorage.clear(); await open(page, '.sect'); await press('Start Section I'); await until(() => D().querySelector('.q-body .opt'), 'first question');
      const E = W().APCSA.exams[id], CO = W().APCSA.course, n = E.mcq.length; let want = 0; need(n === CO.nq, n + ' questions instead of ' + CO.nq); need(D().querySelector('.clk').textContent === W().APCSA.clock(CO.mcq), 'the clock of Section I starts at ' + D().querySelector('.clk').textContent);
      for (let i = 0; i < n; i++) {
        const A = W().APCSA, q = A.exams[id].mcq[i], o = A.optionOrder(q, id), r = A.rightIndex(q), wrong = i % 4 === 2; need(D().querySelector('.q-num').textContent === String(i + 1), 'question ' + (i + 1) + ' does not follow'); wide('question ' + (i + 1));
        if (i === 5) D().querySelector('.flagb').click(); if (i < n - 1) { all('.q-body .opt')[o.findIndex(k => (k === r) !== wrong)].click(); want += wrong ? 0 : 1; }
        if (i === 20) { errors(); await again('.q-body .opt', 'Section I after a reload'); need(D().querySelector('.q-num').textContent === '21' && all('.q-body .opt.sel').length === 1 && get('run-' + id).ans.filter(a => a !== null).length === 21, 'a reload in the middle of Section I loses something'); }
        btn('Next').click(); await wait(10);
      }
      await until(() => D().querySelector('.q-check'), 'check page'); need(/1 question is still unanswered/.test(text()) && all('.q-check .qn.flag:not(i)').length === 1, 'the check page does not show the open or the marked question'); wide('the check page');
      await press('Submit Section I'); await until(() => btn('Start Section II'), 'break'); errors(); await again('.clk.huge', 'break after a reload'); need(get('exam-' + id).mcq.ok === want, 'Section I has ' + get('exam-' + id).mcq.ok + ' right answers, expected ' + want); solved++;

      await press('Start Section II'); await until(() => D().querySelector('.frq-e'), 'Section II'); need(D().querySelector('.clk').textContent === W().APCSA.clock(CO.frq), 'the clock of Section II starts at ' + D().querySelector('.clk').textContent);
      for (let i = 0; i < E.frq.length; i++) {
        all('.tabs .qn')[i].click(); await wait(30); wide('free-response question ' + (i + 1)); const c = all('.ticks input'), e = D().querySelector('.frq-e textarea');
        if (c.length) { const m = c.length; for (let k = 0; k < m; k++) { all('.ticks input')[k].click(); await wait(5); } need(all('.ticks input').every(x => x.checked), 'a tick of question ' + (i + 1) + ' is lost'); } else { need(e, 'no place for the answer to question ' + (i + 1)); e.value = W().APCSA.frqs[E.frq[i]].sol; e.dispatchEvent(new (W().Event)('input', { bubbles: true })); await wait(400); }
      }
      all('.tabs .qn')[0].click(); await wait(30); need(all('.tabs .qn.has').length === E.frq.length, 'Section II does not show which questions have an answer');
      await press('Submit Section II'); await until(() => D().querySelector('.res'), 'result'); wide('the result'); const m = want / CO.nq * CO.wM, paper = !!base; if (paper) need(big() === '\u2013' && /not counted yet/.test(text()) && !/AP score of/.test(text()), 'a score is shown before the answers on paper are scored');
      for (const d of all('.rev-i.f')) { d.open = true; await wait(120); d.querySelectorAll('.rub-l input').forEach(c => { if (!c.checked) c.click(); }); } await wait(60); wide('the scored result');
      need(get('exam-results')[id].p === CO.maxF, 'all points together are ' + get('exam-results')[id].p + ' instead of ' + CO.maxF); const total = String(Math.round(m + CO.wF)); need(big() === total && /AP score of/.test(text()), 'the total is ' + big() + ' instead of ' + total); need(all('.rev > .rev-i').length === n && all('.rev > .rev-i.ok').length === want, 'the list of all questions is wrong'); solved++;
      errors(); await again('.res', 'result after a reload'); need(big() === total, 'another total after a reload'); await open('exam.html', '.exams a'); need(row().innerText.includes(total + ' of 100') && /See the result$/.test(row().innerText.trim()), 'the list shows “' + row().innerText + '”');
      const S = W().APCSA.plan.status().all.flatMap(s => s.items).filter(i => i.id.startsWith('exam-' + id + '/')); need(S.every(i => i.done), 'the plan does not count the finished exam'); solved++;
      await open(page, '.res'); await press('Clear this exam and take it again'); await loaded('.sect', 'start after clearing'); await open('exam.html', '.exams a'); need(row().innerText.includes(total + ' of 100'), 'the old score is gone after clearing the answers'); errors(); solved++;
    } catch (e) { bad.push(String(e.message || e)); try { errors(); } catch (x) { /* the frame is gone */ } }
    const p = document.createElement('pre'); p.textContent = 'QA_RESULT:' + btoa(unescape(encodeURIComponent(JSON.stringify({ bad: window.qaErrors.concat(bad), solved })))); f.remove(); document.body.append(p);
  })();
}

const list = d => fs.readdirSync(path.join(root, d)).map(f => (/^exam-(\d+)\.js$/.exec(f) || [])[1]).filter(Boolean).sort();
const ids = only.length ? only : [...list('content/exams'), ...list('physics/content/exams').map(x => 'physics/' + x)];
run(ids.map(x => 'exam.html?qa=' + x), qa, /./);
