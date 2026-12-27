# Content of Units 3 and 4, practice, mock exams and free-response questions

This folder holds the text, code and questions. The programs that show them are in [assets/js](../assets/js).
There is no build step: every file is a plain script that registers itself, for example `APCSA.lesson('u4-9', { ... })`.

| Folder or file | What it holds |
|---|---|
| `unit3/`, `unit4/` | one lesson per topic of the course description, `3-1.js` to `4-17.js` |
| `more/` | workshops for the exam: the four free-response questions, multiple choice, traps, the last days |
| `practice/` | 20 sets of multiple-choice questions: three each for Units 1, 2 and 3, six for Unit 4, a timed test for every unit (`1t` to `4t`) and a mixed checkpoint for Units 1 and 2 (`c12`) |
| `exams/` | four full mock exams with 42 multiple-choice questions each |
| `frq/` | 24 free-response questions: `m1q1` to `m4q4` belong to the mock exams, the other eight are the FRQ lab |
| `plan.js` | the schedule: one entry per week, one list per session |
| `catalog.js` | generated: titles, lengths and links. Do not edit it by hand |

Units 1 and 2 are older slides. They are in `data*.js`, `week6.js` to `week11.js` and `practice-banks.js` in the main folder.

## After every change

```
node scripts/build-catalog.cjs            write catalog.js again (titles, order, number of scenes, plan)
node scripts/content-check.cjs            run all code, prove the answer keys (seconds)
node scripts/content-check.cjs u4-9 3a    only these lessons, sets, exams or questions
node scripts/content-check.cjs --jdk      the same with a real JDK as a second opinion (needs java 17)
node scripts/java-differential.cjs        compare the Java engine of the site with a real JDK (needs java 17)
node scripts/browser-lesson-check.cjs     open every page in headless Chrome and solve every activity
node scripts/attempts-check.cjs           take practice sets of both courses and open the finished attempts again
node scripts/exam-check.cjs               take whole mock exams of both courses: clock, reload, break, scoring, result
```

The deployment runs the first two and the last three. A wrong key or a broken page stops it.

## Rules

- **Write original questions.** Questions, scoring guides and student answers of College Board are copyrighted, and this
  repository is public. Link to the official files ([assets/js/real.js](../assets/js/real.js)) and never copy their text.
- Stay inside the AP Java subset. Not on the exam: inheritance, `switch`, `do`, `?:`, lambdas, streams, writing recursive methods,
  2D arrays with rows of different lengths, `%` with negative numbers.
- Sets, exams and free-response questions are shown with braces on their own lines, like in the exam, and without line numbers.
  A question that talks about a line needs a comment like `// line 3` in the code.
- Options are shuffled. An explanation must never say "the first option".
- The site is public. Do not write the name, the place or other personal details of the student into these files. The name on the
  home page is stored only in the browser.

## A lesson

```js
APCSA.lesson('u4-9', {
  topic: '4.9', title: 'The list that skips', mins: 60, half: 5,      // half: scene where the second session begins (long lessons)
  goal: '...', art: { /* one block for the cover */ },
  recap: ['question', ...], home: 'homework',
  scenes: [
    { b: [ /* cover text */ ], n: 'note for the person who teaches' },
    { h: 'Heading', ek: ['4.9.A.2'], b: [ block, block, ... ], n: '...' }
  ]
});
```

`ek` lists the essential knowledge statements of the official course description that the scene teaches. The check fails if one of the
113 statements of Units 3 and 4 is missing.

A block is a text or an object. Text understands `**bold**`, `` `code` ``, `[links](url)` and lists that begin with `- ` or `1. `.

| Block | What it does |
|---|---|
| `{ code, hl, cap, bad, frag, pre }` | shows code. `hl`: lines to highlight, `bad`: must not compile, `frag`: not a complete program, do not check it |
| `{ step, q, quiz, files }` | runs a program step by step and shows variables, objects and arrays. `quiz: [{ line: 8, v: 'a', q: '...' }]` stops there and asks for the value; `out: 1` asks for the printed text, `cond: 1` for true or false, `hit: 2` means the second time |
| `{ run, q, tests, sol, hint, must, see, win }` | the student writes code. `tests: [['label', 'statements that print']]`, see below. Without `sol` it is free play |
| `{ run, out, pixels }` | the student must reach this output. `pixels: 1` draws the printed characters as a picture |
| `{ predict, q }` | the student types the output |
| `{ fill: 'int x = «5\|five»;', q, why }` | gaps with their accepted answers. Spaces do not matter |
| `{ order: [lines], extra, alt, q, why }` | puts lines in order. `extra`: lines that do not belong, `alt`: other correct orders as lists of positions, `words: 1`: steps in words |
| `{ bug, line, q, why, clue, not, fix, ce }` | the student clicks the wrong line. `not: { 6: '...' }` answers a wrong click, `ce: 1`: the code must not compile |
| `{ sort: ['A', 'B'], items: [['text', 0, 'note']], q, why }` | puts each item into a group. `keep: 1` keeps the order of the items |
| `{ pairs: [['left', 'right']], q, why }` | matches partners |
| `{ ask, o, why, no, v }` | a multiple-choice question, see below |
| `{ think, a }` | a question to answer aloud, then compare |
| `{ trap }`, `{ exam }`, `{ key }`, `{ tip }` | a short note in a box |
| `{ cmp: [{ h, code, p, ok }] }`, `{ side: [[...], [...]] }`, `{ table }`, `{ viz }` | comparison, two columns, table, a visual from [viz.js](../assets/js/viz.js) |

`pre` is code that runs in front and is not shown, for example a class that the task uses.

## A multiple-choice question

```js
{ t: '4.9', sk: '3.B',                       // topic and skill of the course description
  q: 'Consider the following code segment.', code: '...', after: 'What is printed ...?',
  o: ['right', 'wrong', 'wrong', 'wrong'],   // the right answer is always the first one
  why: 'why it is right', no: ['why the second is wrong', '...', '...'],
  v: 'out' }                                 // how the check proves the key
```

- Numbers are shown in ascending order, everything else is shuffled in the same way for everybody. `a: 2` keeps the order as written and
  names the position of the right answer; then `no` has four entries and an empty one for the key.
- The length must give no hint. The check fails if the right answer is clearly longer than all the others.
- An option that is code begins with ```` ``` ```` and a new line.
- `v` says how to prove the key by running code. The most common ones are `'out'` (the output is the key), `'ce'` (does not compile),
  `'rt'` (throws an exception) and `{ e: 'statements' }` (run these after the code). All forms are explained at the top of
  [content-check.cjs](../scripts/content-check.cjs). Use `'man'` only for questions about ideas, and check those twice by hand.
- A mock exam must have the official mix. Of 42 questions, 7 to 10 come from Unit 1, 11 to 14 from Unit 2, 5 to 7 from Unit 3 and 13 to 16
  from Unit 4. By practice: design 1 to 4, developing code 10 to 15, analyzing code 16 to 22, documentation 5 to 6, responsible computing 1 to 4. The check counts.

## A free-response question

```js
APCSA.frq('bike-lock', {
  type: 2, title: 'Bike lock', about: 'one line for the list',      // exam: 1 instead of about: only in a mock exam
  b: ['text', { code: 'given class' }, { table: [...], ck: '...' }],
  pre: 'hidden classes with /*CODE*/ where the answer goes',        // only types 1, 3 and 4
  start: 'text in the editor', sol: 'sample solution',
  tests: [['label', 'statements that print']],
  rubric: [{ t: '**1.** ...', by: ['label'] }, { t: '...', see: ['fields'] }],
  slips: ['where points get lost'], wrong: [['name', 'an answer that must lose points']]
});
```

- The form is the one used since May 2026: type 1 has 7 points (part A 4, part B 3), type 2 has 7, type 3 has 5, type 4 has 6.
  On the exam, question 1 asks for two methods or for a constructor and a method, and question 2 for a class with a constructor and one method.
- `rubric`: a line with `by` is given when these tests pass, a line without `by` when all tests pass. `see` looks at the code itself:
  `['class']`, `['fields']` (all private, none static), `['ctor']`, `['method', 'buy']` (public, right types), `['calls', 'getHeight']`.
  The student always has the last word and can change every point.
- The check runs the sample table of a class-design question line by line. For other tables, `ck` is a statement with `#` in place of the arguments.
- `wrong` holds typical mistakes. The check fails if the tests do not notice one of them.

## How code is graded

The answer and the sample solution run with the same test statements, and the printed texts are compared. So a test never names the
expected result.

- Statements that the student writes below the class or the methods, and a `main` method, run with the button **Run**, but not during a
  test. So trying things out never changes a result. They run first only if a test needs variables of the answer.
- The test runs in a method of its own. Its variable names cannot clash with the names in the student's code.
- A method that is still empty fails only the tests that call it. The page says "Not written yet". In the playground the program
  behaves like real Java and does not compile.
- `must: [['regex', 'message']]` and `mustnot` add conditions on the text of the code, for example "uses a loop".
- `see: [['fields'], ['method', 'play']]` works as in a rubric. If something is missing, the page says that the code works, but costs a
  point on the exam.

## The plan

`plan.js` has one entry per week and one list per session. An entry is a lesson (`'u4-9'`), the first half of one (`'u4-5/1'`), a set (`'set-4b'`),
a free-response question (`'frq-study-group'`), a speed drill (`'drill-sort'`), a section of a mock exam (`'exam-1/2'`) or a task of its
own (`{ do: 'id', s: 'short name', t: 'text', m: minutes }`). `d` gives the days of the sessions of a week, Monday = 0; without it they are
spread over the week. The weeks are the same as in `physics/content/plan.js`, and the home page puts both plans together.
`flex` names the weeks that may be dropped, in this order, when a week off is entered on the schedule page.
