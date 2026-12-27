#!/usr/bin/env node
/* Takes practice sets in headless Chrome and opens the finished attempts again from the list "Your attempts":
 * with the clock, without the clock, an attempt from before the chosen answers were saved, and one that cannot be shown.
 * For a unit check of the physics course it also skips the lessons of the topics that are all right, and takes it back.
 *   node scripts/attempts-check.cjs                  sets of both courses
 *   node scripts/attempts-check.cjs 1t physics/1c    only these sets
 */
'use strict';
const { run } = require('./browser-run.cjs'), only = process.argv.slice(2);

/* ---- runs inside the page; the pages under test are opened in a frame ---- */
function qa() {
  if (window !== window.top) return; const bad = [], what = new URLSearchParams(location.search).get('qa'), id = what.split('/').pop(), base = what.slice(0, -id.length), PRE = base ? 'apphys-' : 'apcsa-', KEY = PRE + 'set-results', check = base && /c$/.test(id); let solved = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms)), need = (ok, text) => { if (!ok) throw new Error(text); };
  const f = document.createElement('iframe'); f.style.cssText = 'width:' + innerWidth + 'px;height:800px;border:0'; document.body.append(f);
  const D = () => f.contentDocument, all = q => [...D().querySelectorAll(q)], btn = t => all('button, a.btn').find(b => b.textContent.trim() === t);
  const until = async (fn, text) => { for (let i = 0; i < 200; i++) { let v; try { v = fn(); } catch (e) { /* the page is still loading */ } if (v) return v; await wait(25); } throw new Error('no ' + text); };
  const open = async url => { f.src = 'about:blank'; await wait(40); f.src = base + url; await until(() => D().readyState === 'complete' && D().querySelector('main > *'), url); f.contentWindow.confirm = () => true; };
  const results = () => { const w = f.contentWindow.qaErrors; if (w && w.length) bad.push(...w); return { score: D().querySelector('.big b').textContent, marks: all('.rev-i').map(d => d.classList.contains('ok') ? 1 : 0).join(''), text: D().querySelector('main').innerText }; };
  /* opens every question and reads which option is marked as wrong */
  const chosen = async () => { all('.rev-i').forEach(d => { d.open = true; }); await wait(60); return all('.rev-i').map(d => { need(d.querySelector('.opt.yes') && d.querySelector('.feedback.yes').textContent.trim().length > 5, 'explanation in a question'); const x = d.querySelector('.opt.no'); return x ? x.textContent.replace(/\n/g, ' ') : ''; }).join('\n'); };
  const rows = () => all('.tries li > *'), again = async i => { await open('practice.html?set=' + id); const a = rows()[i]; need(a && a.tagName === 'A', 'attempt ' + (i + 1) + ' in the list is not a link'); a.click(); await until(() => D().querySelector('.res'), 'result after the click'); };
  /* the box below a unit check: one line for each topic, and a button where every answer was right */
  const topicsOk = marks => { const by = {}; f.contentWindow.APCSA.sets[id].qs.forEach((q, i) => { by[q.t] = (by[q.t] === undefined ? 1 : by[q.t]) & +marks[i]; }); return Object.keys(by).filter(t => by[t]); };
  const skipped = () => all('.cb li').filter(l => l.querySelector('.cb-t').textContent === 'skipped').map(l => l.querySelector('a b').textContent);
  const lessonOf = t => f.contentWindow.APCSA.cat.lessons.find(l => l.topic === t).id, done = () => JSON.parse(localStorage.getItem(PRE + 'progress') || '[]');
  const skipBox = async marks => {
    const good = topicsOk(marks), before = skipped(), can = good.filter(t => !before.includes(t)), rows = all('.cb li').length, n = new Set(f.contentWindow.APCSA.sets[id].qs.map(q => q.t)).size; need(rows === n, 'the box has ' + rows + ' lines for ' + n + ' topics');
    need(all('.cb button').filter(b => b.textContent.trim() === 'Skip it').length === can.length, 'the wrong lessons can be skipped'); const b = can.length > 1 ? all('.cbx .bar button')[0] : btn('Skip it'); if (can.length) { need(b, 'no button to skip'); b.click(); await wait(30); }
    need(good.every(t => skipped().includes(t)), 'not all lessons are skipped'); need(good.every(t => done().includes(lessonOf(t))), 'a skipped lesson does not count as done'); solved++;
  };
  const change = fn => { const v = JSON.parse(localStorage.getItem(KEY)); fn(v[id]); localStorage.setItem(KEY, JSON.stringify(v)); };
  (async () => {
    try {
      localStorage.clear();
      /* with the clock: every third question wrong, the last one open */
      await open('practice.html?set=' + id); btn('Start the clock').click(); await until(() => D().querySelector('.q-body .opt'), 'first question');
      const A = f.contentWindow.APCSA, qs = A.sets[id].qs, n = qs.length; let want = '';
      for (let i = 0; i < n; i++) { const o = A.optionOrder(qs[i], '0'), r = A.rightIndex(qs[i]), last = i === n - 1, wrong = i % 3 === 1; if (!last) all('.q-body .opt')[o.findIndex(k => (k === r) !== wrong)].click(); want += last || wrong ? 0 : 1; await wait(120); btn('Next').click(); }
      btn('Finish the set').click(); await until(() => D().querySelector('.res'), 'result'); const a = results(), ca = await chosen();
      need(a.marks === want, 'the result shows ' + a.marks + ', answered was ' + want); need(/try=0$/.test(f.contentWindow.location.href), 'the address does not name the attempt');
      f.contentWindow.location.reload(); await wait(150); await until(() => D().querySelector('.res'), 'result after a reload'); need(results().marks === want, 'another result after a reload'); solved++; if (check) { need(want.includes('0') && !/come back|comes back/.test(results().text) && (localStorage.getItem(PRE + 'review') || '{}') === '{}', 'a missed question of the unit check comes back before the lesson'); await skipBox(want); }
      await again(0); let b = results(); need(b.marks === want && b.score === a.score, 'another result from the list'); need(await chosen() === ca, 'other chosen options from the list'); need(/, timed/.test(b.text) && !/were not saved/.test(b.text), 'wrong note'); solved++;
      /* without the clock: every fourth question wrong on the first try */
      await open('practice.html?set=' + id); btn('Start untimed').click(); await until(() => D().querySelector('.w.mcq'), 'slow question'); let slow = '', cs = [];
      { const A = f.contentWindow.APCSA, qs = A.sets[id].qs; for (let i = 0; i < n; i++) { const o = A.optionOrder(qs[i]), r = A.rightIndex(qs[i]), wrong = i % 4 === 0, w = o.findIndex(k => k !== r); if (wrong) all('.w.mcq .opt')[w].click(); all('.w.mcq .opt')[o.indexOf(r)].click(); slow += wrong ? 0 : 1; cs.push(wrong ? 'ABCD'[w] : ''); await wait(20); btn(i < n - 1 ? 'Next question' : 'Finish').click(); } }
      (await until(() => btn('See every question'), 'link to every question')).click(); await until(() => D().querySelector('.res'), 'result of the slow run'); need(results().marks === slow, 'the slow run shows ' + results().marks + ', answered was ' + slow);
      if (check) {
        await skipBox(slow); const gone = skipped(); await open('index.html'); await until(() => D().querySelector('.todo, .next, .unit'), 'home page'); const A = f.contentWindow.APCSA, open1 = A.plan.status().next; need(gone.length && gone.every(t => A.plan.status().all.every(s => s.items.every(i => i.id.split('/')[0] !== lessonOf(t) || i.done))), 'a skipped lesson is still open in the plan'); need(open1 && open1.items.some(i => !i.done), 'no next session');
        await again(0); const u = btn('Undo'), t = u.closest('li').querySelector('a b').textContent; u.click(); await wait(30); need(!skipped().includes(t) && !done().includes(lessonOf(t)), 'a skipped lesson does not come back'); solved++;
      }
      need((await chosen()).split('\n').every((x, i) => cs[i] ? x[0] === cs[i] : !x), 'other options than the first tries'); solved++;
      /* the same two attempts, saved the old way */
      change(v => v.forEach(r => { delete r.ans; delete r.t; delete r.seed; }));
      for (const [i, m] of [[0, slow], [1, want]]) { await again(i); b = results(); need(b.marks === m, 'old attempt shows ' + b.marks + ' instead of ' + m); need(/were not saved/.test(b.text), 'no note at an old attempt'); need(!(await chosen()).trim(), 'an old attempt marks an option as chosen'); solved++; }
      const d = D().documentElement; if (d.scrollWidth > d.clientWidth) bad.push('the result is wider than the window');
      /* no log: listed, but not a link; its address leads to the set */
      localStorage.removeItem(PRE + 'attempts'); await open('practice.html?set=' + id + '&try=0'); need(rows().length === 2 && rows().every(x => x.tagName === 'DIV'), 'an attempt without answers is a link'); if (D().documentElement.scrollWidth > D().documentElement.clientWidth) bad.push('the set page is wider than the window'); solved++;
    } catch (e) { bad.push(String(e.message || e)); }
    const p = document.createElement('pre'); p.textContent = 'QA_RESULT:' + btoa(unescape(encodeURIComponent(JSON.stringify({ bad: window.qaErrors.concat(bad), solved })))); f.remove(); document.body.append(p);
  })();
}
run((only.length ? only : ['1t', '2t', '3b', '4t', 'physics/1c', 'physics/2c', 'physics/6c', 'physics/8c', 'physics/3t', 'physics/5a']).map(x => 'practice.html?qa=' + x), qa, /qa=/);
