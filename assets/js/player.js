/* player.js - shows one lesson, scene by scene. learn.html?lesson=u3-1&s=3 */
(function (A) {
  'use strict';
  const h = A.h;
  A.player = (id, root) => {
    const L = A.lessons[id], N = L.scenes.length, plan = (A.cat.lessons || []).find(x => x.id === id) || {}, seen = new Set([0]), got = {}; A.lessonQuestions(L);
    let i = Math.min(N, Math.max(0, +(A.param('s') || 0))), notes = A.store.get('notes', false), tFrom = Date.now(); const cache = [], at = A.store.get('at', {}), was = A.progress.has(id) ? 0 : at[id] || 0;   // furthest scene, to continue later
    const laps = h('div.laps', { role: 'group', 'aria-label': 'Scenes' }), scene = h('section.scene', { tabindex: '-1' }), back = A.btn('Back', () => go(i - 1), { icon: 'back', cls: 'quiet' }), next = A.btn('Next', () => go(i + 1), { cls: 'go' }), where = h('span.quiet');
    const noteBtn = A.btn('Notes', () => { notes = !notes; A.store.set('notes', notes); noteBtn.setAttribute('aria-pressed', notes); draw(); }, { icon: 'note', cls: 'quiet', title: 'Notes for the person teaching (T)' });
    const full = A.btn('', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(), { icon: 'full', cls: 'quiet', aria: 'Full screen', title: 'Full screen (F)' });
    root.replaceChildren(h('div.lesson', h('header.l-top', h('a.brand', { href: A.course.hub, 'aria-label': 'Home' }, A.logo()), h('span.t-name', (/^\d/.test(L.topic) ? L.topic + ' ' : '') + L.title), laps, noteBtn, full), scene, h('footer.l-foot', back, where, next)));
    for (let k = 0; k <= N; k++) laps.append(h('button.lap' + (k && k === plan.half ? '.half' : ''), { type: 'button', title: k < N ? L.scenes[k].h || L.title : 'Finish', 'aria-label': 'Scene ' + (k + 1), onclick: () => go(k) }));
    const build = k => {
      const s = L.scenes[k]; let n = 0; const o = () => { const key = id + '-' + k + '-' + n++; return { key: () => key, done: ok => { if (!(key in got)) got[key] = ok; } }; }; const put = b => { const x = o(); return b && b.side ? h('div.side', b.side.map(c => h('div', c.map(put)))) : A.block(b, x); };
      if (k === 0) return h('div.cover', h('div', h('h1', L.title), L.full && h('p.quiet', 'Topic ' + L.topic + ': ' + L.full), h('div.goal-l', { html: A.md(L.goal) }), s.b.map(put), was > 1 && was < N && h('p', A.btn('Continue with scene ' + (was + 1), () => go(was), { cls: 'go' }))), h('div.art', L.art ? put(L.art) : null));
      return h('div', h('h2', { html: A.inline(s.h) }), h('div.blocks', s.b.map(put)));
    };
    const finish = () => {
      const v = Object.values(got), ok = v.filter(Boolean).length, again = A.progress.has(id); A.progress.mark(id); const r = A.store.get('lesson-results', {}); r[id] = { ok, n: v.length, d: A.day(), m: Math.min(600, Math.round((Date.now() - tFrom) / 6e4)) }; A.store.set('lesson-results', r);
      const miss = L._qs.filter(q => A.review.all()[q.id]).length, nx = plan.next;
      return h('div', h('h2', again ? 'Done again' : 'Lesson finished'), h('div.blocks', h('div.prose', h('p', v.length ? 'You got ' + ok + ' of ' + v.length + ' activities right on the first try.' : 'You skipped the activities this time. Go back and do a few of them: answering is what makes it stick.'), miss ? h('p', A.plural(miss, 'missed question') + ' will come back tomorrow on the Practice page.') : null), L.recap && h('div', h('h3', 'Answer these without looking'), A.text(L.recap.map(x => '- ' + x).join('\n'))), L.sum && h('div.sum', h('h3', 'The page to remember'), A.text(L.sum.map(x => '- ' + x).join('\n'))), L.home && h('div', h('h3', 'Before the next lesson'), A.text(L.home)), nx && !nx.today && h('p', 'That was the plan for this session. Next time: ' + nx.title + (/[.!?]$/.test(nx.title) ? '' : '.')), h('div.bar', nx && nx.today && A.link('Next: ' + nx.title, nx.url, 'go'), A.link('Back to Today', A.course.hub, nx && nx.today ? '' : 'go'), nx && !nx.today && A.link('Keep going', nx.url), A.link('Practice', 'practice.html'))));
    };
    const draw = () => { const s = L.scenes[i]; scene.replaceChildren(i < N ? cache[i] || (cache[i] = build(i)) : finish(), notes && s && s.n ? h('div.teach', h('b', 'For the teacher'), h('div', { html: A.md(s.n) })) : ''); };
    const go = (k, first) => { if (k < 0 || k > N) return; i = k; seen.add(k); draw(); [...laps.children].forEach((l, x) => { l.classList.toggle('done', seen.has(x)); if (x === i) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); }); back.disabled = i === 0; next.style.visibility = i === N ? 'hidden' : ''; next.lastChild.textContent = i === N - 1 ? 'Finish' : i === 0 ? 'Start' : 'Next'; where.textContent = i < N ? (i + 1) + ' of ' + N + (i + 1 === plan.half ? '. A good place to stop for today.' : '') : ''; if (i > (at[id] || 0)) { at[id] = i; A.store.set('at', at); } history.replaceState(null, '', '?lesson=' + id + (i ? '&s=' + i : '')); if (!first) { window.scrollTo(0, 0); scene.focus({ preventScroll: true }); } };
    document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(i - 1); } else if (e.key === 't' || e.key === 'T') noteBtn.click(); else if (e.key === 'f' || e.key === 'F') full.click(); });
    noteBtn.setAttribute('aria-pressed', notes); document.title = L.title + ' - ' + A.course.name; go(i, true); return { go, got };
  };
})(window.APCSA);
