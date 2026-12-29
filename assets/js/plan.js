/* plan.js - turns the schedule data and the saved progress into "where am I, what is next".
 * A week may have d: [3, 4, 5, 6], the days of its sessions, counted from Monday = 0. Without it they are spread evenly. */
(function (A) {
  'use strict';
  const day = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  /* P = plan data, C = catalog, CO = course. The hub makes one for each course */
  A.makePlan = (P, S, C, CO) => {
  const has = A.makeProgress(S).has, find = (l, id) => (C[l] || []).find(x => x.id === id);
  P.day0 = day(P.start); P.dayX = day(P.exam); P.dayL = day(P.learnBy);
  const checks = () => S.get('plan-checks', {}), W = CO.pre === 'apcsa-' ? S : A.makeStore('apcsa-');
  /* weeks off: one list for both courses, because their weeks are the same */
  P.off = () => W.get('weeks-off', []); P.setOff = v => W.set('weeks-off', v);
  P.check = (id, on) => { const c = checks(); if (on) c[id] = A.day(); else delete c[id]; S.set('plan-checks', c); };

  /* code -> { id, t, m, url, done } */
  P.item = x => {
    const chk = checks();
    if (typeof x === 'object') return { id: 'do-' + x.do, t: x.t, s: x.s, m: x.m, url: x.url, manual: true, done: !!chk['do-' + x.do] };
    let m = /^([uw]\d?-[\w]+)(\/1)?$/.exec(x), o;
    if (m) { o = find('lessons', m[1]); return m[2] ? { id: x, t: o.topic + ' ' + o.title + ', first half', m: Math.round(o.mins / 2), url: o.url, manual: true, done: has(m[1]) || !!chk[x] || (S.get('at', {})[m[1]] || 0) >= o.half - 1 } : { id: x, t: (o.topic ? o.topic + ' ' : '') + o.title + (o.half ? ', second half' : ''), m: o.half ? Math.round(o.mins / 2) : o.mins, url: o.half ? o.url + '&s=' + o.half : o.url, done: has(x) }; }
    if ((m = /^set-(\w+)$/.exec(x))) { o = find('sets', m[1]); return { id: x, t: o.title, m: Math.round(o.n * (o.kind === 'check' ? 2 : 3.1)), url: 'practice.html?set=' + o.id, done: has(x) }; }
    if ((m = /^frq-(.+)$/.exec(x))) { o = find('frqs', m[1]); return { id: x, t: 'FRQ: ' + o.title, m: o.mins || 45, url: 'frq.html?q=' + o.id, done: has(x) }; }
    if ((m = /^drill-(\w+)$/.exec(x))) { o = find('drills', m[1]); return { id: x, t: 'Speed drill: ' + o.name, m: 6, url: 'practice.html?drill=' + o.id, done: !!S.get('drills', {})[m[1]], light: true }; }
    if ((m = /^exam-(\d)\/([12])$/.exec(x))) { const r = S.get('exam-results', {})[m[1]] || {}; return { id: x, t: 'Mock exam ' + m[1] + ', Section ' + (m[2] === '1' ? 'I' : 'II'), m: Math.round((m[2] === '1' ? CO.mcq : CO.frq) / 60), url: 'exam.html?exam=' + m[1], done: m[2] === '1' ? r.ok !== null && r.ok !== undefined : r.p !== null && r.p !== undefined }; }
    throw new Error('unknown plan item ' + x);
  };

  /* a week off moves everything behind it. To still reach the exam, one flexible week that lies ahead is dropped for it.
   * The last week always stays the last one. lost = weeks for which there is no room any more. */
  P.build = () => {
    const off = P.off(), last = P.weeks.length - 1, queue = P.weeks.map((w, i) => i).slice(0, last), drop = [], out = [];
    for (let c = 0; c <= last; c++) {
      const from = P.day0 + c * 7;
      if (off.includes(c) && c < last) { const i = P.flex.find(f => queue.includes(f)); if (i !== undefined) drop.push(...queue.splice(queue.indexOf(i), 1)); out.push({ c, from, off: true }); continue; }
      const i = c < last ? queue.shift() : last; if (i === undefined) continue;
      const w = P.weeks[i]; out.push({ c, from, n: i, p: w.p, t: w.t, d: w.d, s: w.s.map((items, j) => ({ n: j, items: items.map(P.item) })) });
    }
    out.forEach(w => (w.s || []).forEach(s => { const must = s.items.filter(i => !i.light); s.done = (must.length ? must : s.items).every(i => i.done); s.m = s.items.reduce((a, i) => a + i.m, 0); }));
    return { weeks: out, dropped: drop.map(i => P.weeks[i].t), lost: queue.length };
  };
  /* first day of the week in which an item is planned, null if its week was dropped or if it has no place in the plan */
  P.when = id => { const w = P.build().weeks.find(w => (w.s || []).some(s => s.items.some(i => i.id === id))); return w ? w.from : null; };
  P.status = () => {
    const b = P.build(), all = b.weeks.flatMap(w => (w.s || []).map((s, j) => Object.assign(s, { w, day: w.from + (w.d ? w.d[j] : Math.round(j * 7 / w.s.length)), end: w.from + (w.d ? w.d[j] : Math.round(j * 7 / w.s.length)) + (w.d ? 1 : Math.ceil(7 / w.s.length)) }))), today = A.day(), done = all.filter(s => s.done).length;
    const due = all.filter(s => s.end <= today).length, next = all.find(s => !s.done) || null, rate = P.rate || 4, learn = all.filter(s => s.w.p === 'learn'), left = learn.filter(s => !s.done).length;
    /* weeks off count neither for the speed nor for the days that are left */
    const off = P.off(), isOff = d => off.includes(Math.floor((d - P.day0) / 7)), weeks = (a, b) => { let n = 0; for (let d = a; d <= b; d++) if (!isOff(d)) n++; return n / 7; };
    const from = Math.max(today, P.day0), speed = today < P.day0 + 10 ? rate : Math.max(.5, done / Math.max(1, weeks(P.day0, today))), need = left / Math.max(.5, weeks(from, P.dayL));
    let eta = from; for (let k = left * 7; k > 1e-6; eta++) if (!isOff(eta)) k -= speed; if (done >= due && eta > P.dayL) eta = P.dayL;
    return Object.assign(b, { all, done, due, diff: done - due, next, today, left, eta, need, speed, daysLeft: P.dayX - today, started: today >= P.day0 || done > 0 });
  };
  P.say = s => { const d = s.diff; if (!s.started) return ['on', 'The plan starts on ' + A.fmtDay(P.day0, { weekday: 'long', month: 'long', day: 'numeric' }) + '.']; if (d >= 0 && d < 1) return ['on', 'You are on pace.']; if (d > 0) return ['on', 'You are ' + A.plural(d, 'session') + ' ahead of the plan.']; return [d < -3 ? 'late' : 'near', 'You are ' + A.plural(-d, 'session') + ' behind the plan.']; };
  return P;
  };
  /* one line of a session: a box to tick, or a tick that comes by itself. base: folder of the course, for the hub */
  A.planItem = (it, P, redraw, base) => { const h = A.h, out = /^http/.test(it.url || ''); return h('li' + (it.done ? '.done' : ''),
    it.manual ? h('input', { type: 'checkbox', checked: it.done || null, 'aria-label': it.t, onchange: e => { P.check(it.id, e.target.checked); redraw(); } }) : h('span.tick', { role: 'img', 'aria-label': it.done ? 'done' : 'open' }, it.done ? A.icon('check') : ''),
    it.url ? h('a', Object.assign({ href: out ? it.url : (base || '') + it.url }, out ? { target: '_blank', rel: 'noopener' } : {}), it.t) : h('span', it.t)); };
  if (A.plan && A.cat) A.makePlan(A.plan, A.store, A.cat, A.course);
})(window.APCSA);
