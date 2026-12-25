/* plan.js - turns the schedule data and the saved progress into "where am I, what is next" */
(function (A) {
  'use strict';
  const P = A.plan, S = A.store, day = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const C = A.cat, find = (l, id) => (C[l] || []).find(x => x.id === id);
  P.day0 = day(P.start); P.dayX = day(P.exam); P.dayL = day(P.learnBy);
  const checks = () => S.get('plan-checks', {});
  P.check = (id, on) => { const c = checks(); if (on) c[id] = A.day(); else delete c[id]; S.set('plan-checks', c); };

  /* code -> { id, t, m, url, done } */
  P.item = x => {
    const has = A.progress.has, chk = checks();
    if (typeof x === 'object') return { id: 'do-' + x.do, t: x.t, m: x.m, url: x.url, manual: true, done: !!chk['do-' + x.do] };
    let m = /^([uw]\d?-[\w]+)(\/1)?$/.exec(x), o;
    if (m) { o = find('lessons', m[1]); return m[2] ? { id: x, t: o.topic + ' ' + o.title + ', first half', m: Math.round(o.mins / 2), url: o.url, manual: true, done: has(m[1]) || !!chk[x] || (S.get('at', {})[m[1]] || 0) >= o.half } : { id: x, t: (o.topic ? o.topic + ' ' : '') + o.title + (o.half ? ', second half' : ''), m: o.half ? Math.round(o.mins / 2) : o.mins, url: o.half ? o.url + '&s=' + o.half : o.url, done: has(x) }; }
    if ((m = /^set-(\w+)$/.exec(x))) { o = find('sets', m[1]); return { id: x, t: o.title, m: Math.round(o.n * 3.1), url: 'practice.html?set=' + o.id, done: has(x) }; }
    if ((m = /^frq-(.+)$/.exec(x))) { o = find('frqs', m[1]); return { id: x, t: 'FRQ: ' + o.title, m: 45, url: 'frq.html?q=' + o.id, done: has(x) }; }
    if ((m = /^drill-(\w+)$/.exec(x))) { o = find('drills', m[1]); return { id: x, t: 'Speed drill: ' + o.name, m: 6, url: 'practice.html?drill=' + o.id, done: !!S.get('drills', {})[m[1]], light: true }; }
    if ((m = /^exam-(\d)\/([12])$/.exec(x))) { const r = S.get('exam-results', {})[m[1]] || {}; return { id: x, t: 'Mock exam ' + m[1] + ', Section ' + (m[2] === '1' ? 'I' : 'II'), m: 90, url: 'exam.html?exam=' + m[1], done: m[2] === '1' ? r.ok !== null && r.ok !== undefined : r.p !== null && r.p !== undefined }; }
    throw new Error('unknown plan item ' + x);
  };

  /* a week off moves everything behind it. To still reach the exam, one flexible week that lies ahead is dropped for it.
   * The last week always stays the last one. lost = weeks for which there is no room any more. */
  P.build = () => {
    const off = S.get('weeks-off', []), last = P.weeks.length - 1, queue = P.weeks.map((w, i) => i).slice(0, last), drop = [], out = [];
    for (let c = 0; c <= last; c++) {
      const from = P.day0 + c * 7;
      if (off.includes(c) && c < last) { const i = P.flex.find(f => queue.includes(f)); if (i !== undefined) drop.push(...queue.splice(queue.indexOf(i), 1)); out.push({ c, from, off: true }); continue; }
      const i = c < last ? queue.shift() : last; if (i === undefined) continue;
      const w = P.weeks[i]; out.push({ c, from, n: i, p: w.p, t: w.t, s: w.s.map((items, j) => ({ n: j, items: items.map(P.item) })) });
    }
    out.forEach(w => (w.s || []).forEach(s => { const must = s.items.filter(i => !i.light); s.done = (must.length ? must : s.items).every(i => i.done); s.m = s.items.reduce((a, i) => a + i.m, 0); }));
    return { weeks: out, dropped: drop.map(i => P.weeks[i].t), lost: queue.length };
  };
  /* first day of the week in which an item is planned, null if its week was dropped */
  P.when = id => { const w = P.build().weeks.find(w => (w.s || []).some(s => s.items.some(i => i.id === id))); return w ? w.from : null; };
  P.status = () => {
    const b = P.build(), all = b.weeks.flatMap(w => (w.s || []).map((s, j) => Object.assign(s, { w, day: w.from + Math.round(j * 7 / w.s.length) }))), today = A.day(), done = all.filter(s => s.done).length;
    const due = all.filter(s => s.day + Math.ceil(7 / s.w.s.length) <= today).length, next = all.find(s => !s.done) || null, learn = all.filter(s => s.w.p === 'learn'), left = learn.filter(s => !s.done).length;
    /* weeks off count neither for the speed nor for the days that are left */
    const off = S.get('weeks-off', []), isOff = d => off.includes(Math.floor((d - P.day0) / 7)), weeks = (a, b) => { let n = 0; for (let d = a; d <= b; d++) if (!isOff(d)) n++; return n / 7; };
    const from = Math.max(today, P.day0), speed = today < P.day0 + 10 ? 4 : Math.max(.5, done / Math.max(1, weeks(P.day0, today))), need = left / Math.max(.5, weeks(from, P.dayL));
    let eta = from; for (let k = left * 7; k > 1e-6; eta++) if (!isOff(eta)) k -= speed;
    return Object.assign(b, { all, done, due, diff: done - due, next, today, left, eta, need, speed, daysLeft: P.dayX - today, started: today >= P.day0 || done > 0 });
  };
  P.say = s => { const d = s.diff; if (!s.started) return ['on', 'The plan starts on ' + A.fmtDay(P.day0, { weekday: 'long', month: 'long', day: 'numeric' }) + '.']; if (d >= 0 && d < 1) return ['on', 'You are on pace.']; if (d > 0) return ['on', 'You are ' + A.plural(d, 'session') + ' ahead of the plan.']; return [d < -3 ? 'late' : 'near', 'You are ' + A.plural(-d, 'session') + ' behind the plan.']; };
})(window.APCSA);
