/* Finds a shuffle in which the right answers of a set or exam are spread evenly over A, B, C and D, and writes it into the file as `mix`.
 *   node scripts/physics-mix.cjs [id ...]      without ids: all sets and exams that have no good mix yet
 */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../physics/content'), only = process.argv.slice(2);
globalThis.window = globalThis; const A = require('../assets/js/registry.js'); globalThis.APCSA = A; for (const f of ['course', 'mathx', 'fig']) require('../physics/js/' + f + '.js'); A.legsOk = () => () => true;
for (const d of ['practice', 'exams']) if (fs.existsSync(path.join(root, d))) for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js'))) {
  const file = path.join(root, d, f), had = [Object.keys(A.sets), Object.keys(A.exams)]; require(file); const s = Object.values(A.sets).find(x => !had[0].includes(x.id)), e = Object.values(A.exams).find(x => !had[1].includes(x.id)), it = s || e; if (!it || only.length && !only.includes(it.id)) continue;
  const qs = s ? s.qs : e.mcq, seeds = s ? ['', '0', '1'] : [e.id];
  /* 0 = perfect: equal numbers of each letter and never four in a row */
  const cost = mix => { let c = 0; qs.forEach(q => { q.mix = mix; }); seeds.forEach((sd, k) => { const p = qs.map(q => A.optionOrder(q, sd).indexOf(0)), n = [0, 1, 2, 3].map(x => p.filter(y => y === x).length), w = k < 2 ? 1 : .3; c += w * n.reduce((a, x) => a + (x - qs.length / 4) ** 2, 0); for (let i = 3; i < p.length; i++) if (p[i] === p[i - 1] && p[i] === p[i - 2]) c += p[i] === p[i - 3] ? 9 : 2; }); return c; };
  const now = cost(it.mix); let best = now, mix = it.mix; for (let i = 1; i < 3000; i++) { const c = cost('m' + i); if (c < best - .01) { best = c; mix = 'm' + i; } }
  if (mix !== it.mix) { let t = fs.readFileSync(file, 'utf8'); t = /, mix: '\w+'/.test(t) ? t.replace(/, mix: '\w+'/, ", mix: '" + mix + "'") : t.replace(/(A\.(?:set|exam)\('[^']+', \{ )/, "$1mix: '" + mix + "', "); t = t.replace(/\{ mix: '\w+', (.*?)mix: '\w+', /, "{ mix: '" + mix + "', $1"); fs.writeFileSync(file, t); }
  cost(mix); console.log(it.id, 'before ' + now.toFixed(1) + ', now ' + best.toFixed(1), seeds.map(sd => qs.map(q => 'ABCD'[A.optionOrder(q, sd).indexOf(0)]).join('')).join(' '));
}
