# How the physics course is written

Everything the student sees is data in this folder. No build step is needed; the pages load the files directly.
Scope: AP Physics 1 as it is examined on **May 5, 2027** (course description 1.1–8.4 with the changes of fall 2026).
All questions are original. College Board text is never copied; official papers are only linked (`js/real.js`).

| Folder | Content |
|---|---|
| `unit1` … `unit8` | one file per topic, `u1-1` … `u8-4` |
| `more` | workshops `w-…` |
| `practice` | unit checks `1c`, practice sets `1a`, timed unit tests `1t`, mixed sets `m1` |
| `exams` | mock exams |
| `frq` | free-response questions with scoring guides |
| `plan.js` | the schedule: one entry per week, one list per session |
| `catalog.js` | generated: titles, lengths, order, plan. Never edited by hand |

The programs are in [physics/js](../js) and, shared with the CSA course, in [assets/js](../../assets/js).

## After every change

```
node scripts/physics-catalog.cjs            write catalog.js again
node scripts/physics-check.cjs              keys, coverage, exam mix, formulas, figures, schedule (seconds)
node scripts/physics-check.cjs u2-7 3a      only these lessons, sets, exams or questions
node scripts/physics-mix.cjs                find a new order of the options if the right answers of a set are not spread evenly
node scripts/physics-browser-check.cjs      open every page in headless Chrome, solve every activity, look for labels that cover each other
node scripts/physics-browser-check.cjs u2-7 only this lesson; `CHROME_BIN` names the browser, `JOBS` the number of pages at the same time, `SIZE=390x844` a phone
node scripts/attempts-check.cjs             take practice sets of both courses and open the finished attempts again; skip lessons after a unit check
node scripts/exam-check.cjs                 take whole mock exams of both courses: clock, reload, break, scoring, result
```

The deployment runs these checks. A wrong key or a broken page stops it.

## Lesson

```js
A.lesson('u1-1', { topic: '1.1', full: 'official title', title, mins, goal, art: { fig }, scenes: [ { h, ek: ['1.1.A.1'], b: [blocks], n: 'note for the teacher' } ], sum: ['line to remember'], recap: ['question'], home: 'small task' });
```

`ek` lists the statements of the course description that the scene teaches. The check fails if one of the 293 is missing.

## Text

`**bold**`, `$x$` math, `$$x$$` math in the middle of the line. Use `String.raw` when a text contains `\`.

## Blocks

| Block | Fields |
|---|---|
| `'text'` | paragraph |
| `{ think, a }` | say it aloud, then see the answer |
| `{ key }`, `{ trap }`, `{ exam }`, `{ tip }` | colored boxes |
| `{ fig, cap }` | figure, see the top of `js/fig.js` |
| `{ table: [[head], [row]] }` | table |
| `{ side: [[blocks], [blocks]] }`, `{ cmp: [{ h, b: [blocks] }] }` | columns |
| `{ ex, steps: [[title, text, fig?]], fig }` | worked example, one step at a time |
| `{ ask, o, why, no, cols, fig, table, after, sk, v, as }` | multiple choice, see below |
| `{ num, a, unit, tol, traps: [[value, message]], hint, why, fig }` or `parts: [[label, value, unit, traps]]` | number; `a` may be `g => …`, then 10, 9.8 and 9.81 all count |
| `{ expr, a: 'v0^2/(2*a)', show: 'd', vars, traps, keys, hint, why }` | formula, compared by value |
| `{ rank, items: [[name, text]], want: [numbers], top, why, fig }` | ranking, greatest first |
| `{ fbdq, want: [[label, degrees, length]], bank, names, not, len, inc, why, fig }` | force diagram |
| `{ barq, cols, at: [{ cap, want }], n, neg, given, c, say, total, why, fig }` | energy or momentum bars |
| `{ sketch, gx, gy, knots, want: { y, s }, bend, start, fix, say, sayS, why, fig }` | graph to draw. `knots`: times of the points, `s`: shape of each piece, `-` straight, `u` bends upward, `n` bends downward, `bend`: how far |
| `{ plot, data, gx, gy, sub, slope: { ask, f, unit, tol, traps, why }, why }` | points, best-fit line, slope |
| `{ sort: ['bin', 'bin'], q, items: [[text, bin number, why]], why }`, `{ pairs: [[left, right]], q }`, `{ order: [lines], q, words: 1 }` | sorting, matching, putting in order |
| `{ sim, q, set, show, guess, goal, end }` | experiment, see the top of `js/sim.js` |

## Multiple choice

* `o[0]` is the right answer. Options are shuffled when shown, numbers in ascending order.
* Four options. The right one is not clearly the longest. Explanations never say “the first option”.
* `no` has one line for every wrong option: why somebody picks it and what is wrong with it.
* `sk` is the exam skill (`2.A` … `3.C`), `t` the topic in sets and exams.
* `v` proves the key: a function that computes the number of the right answer (the others must differ), with `as` = the values of the options if they are words or formulas; `{ f: 'sqrt(2*g*h)' }` for options that are formulas; `'man'` marks questions about ideas that cannot be computed. Every question is also answered blind by a second reader before it is published.
* The same option must be right for $g = 10$ and for $g = 9.8$ m/s². “Most nearly” if the numbers differ. Constants that are not on the reference sheet are given, such as the density of water.
* `cols: ['Time', 'Speed']` heads the columns of options like `'equal | greater for B'`. An option may also be a figure. `table`, `fig` and `after` (text below them) belong to the question.
* `pair`: two neighbors in an exam with the same text form a question set (“Questions 17 and 18 refer to the following …”).

A set: `A.set('1a', { mix, unit, title, about, qs: [questions] })`. `kind: 'check'` with two questions per topic decides which lessons may be skipped, `kind: 'test'` is timed.
A mock exam: `A.exam('1', { mix, title, mcq: [42 questions], frq: ['x1q1', …] })`. The check counts units and skills against the official percentages.
`mix` changes the order of the options of the whole set, see `scripts/physics-mix.cjs`.

## Free response

```js
A.frq('f2', { type: 2, title, about: 'line for the list', topics: ['2.2'], b: [text and figures], parts: [ { p: 'A', q: 'task', paper: figure, on: 1, r: ['one line per point'], s: ['solution'], x } ], slips: ['typical mistake'] });
```

* The form and the points are the ones of the exam since May 2025: type 1 Mathematical routines 10, type 2 Translation between representations 12, type 3 Experimental design and analysis 10, type 4 Qualitative/quantitative translation 8. `exam: 1` instead of `about`: only in a mock exam.
* Type 3 has two experiments, as on the exam: parts A and B plan the first one. Parts C and D are about a different one: the data and the relation are given, one axis is already chosen, and the unit belongs to the point of C (i).
* The student writes on paper. `paper` is what is printed in the booklet to complete: axes, dots, bars. `on: 1`: the answer goes on the figure of the part before.
* `r` has one line per point, `s` is shown next to it, and the student gives the points.
* `x` compares a result that looks different: `{ a: 'g*(sin(t)+mu*cos(t))', vars, show, keys }` for an expression, `{ lo, hi, unit, v }` for a value from a graph; `v` computes it from the data of the table.

## The plan

`plan.js` has one entry per week and one list per session. An item is a lesson (`'u3-4'`), the first part of one (`'u3-2/1'`, the lesson says where to stop: `half`), a set (`'set-3a'`), a free-response question (`'frq-f1'`), a speed drill (`'drill-ramp'`), a section of a mock exam (`'exam-1/2'`) or a task of its own (`{ do: 'id', s: 'short name', t: 'text', m: minutes, url, has: [codes that this item covers] }`).
`d` gives the days of the sessions, Monday = 0. `flex` names the weeks that may be dropped, in this order, when a week off is entered on the schedule page. The weeks are the same as in the CSA plan ([content/plan.js](../../content/plan.js)). The home page puts both plans together.
The check goes through every combination of weeks off: nothing that must be learned may get lost, and no session may be longer than 95 minutes.
