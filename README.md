# AP CSA course site

A static site for one student on the way to the AP Computer Science A exam on **May 12, 2027**. No framework, no build step.
Open `index.html`, also directly from the disk.

## What is on it

| Page | What it is for |
|---|---|
| `index.html` | home: what to do today, and all lessons |
| `lesson.html` | warm-up, Unit 1 and Unit 2: slides with reveals |
| `learn.html` | Units 3 and 4 and the exam workshops: interactive lessons. Java runs in the browser and can be watched step by step |
| `practice.html` | daily review of missed questions, practice sets for every unit, speed drills, accuracy by topic |
| `frq.html` | free-response lab with a clock, tests and the scoring guide, and links to the official questions |
| `exam.html` | four full mock exams: 42 questions in 90 minutes, a break, 4 free-response questions in 90 minutes |
| `playground.html` | write, run and step through any program |
| `schedule.html` | the plan until the exam, and whether the student is on track |
| `parents.html` | how to teach with this site, for the adult next to the student |

Progress, answers and the name of the creature are stored only in the browser (`localStorage`). The schedule page can export and import them.

## Curriculum

- AP Unit 1: Using Objects and Methods (15 to 25% of the multiple-choice section)
- AP Unit 2: Selection and Iteration (25 to 35%)
- AP Unit 3: Class Creation (10 to 18%)
- AP Unit 4: Data Collections (30 to 40%)

Source of truth: the [Course and Exam Description of College Board](https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf),
effective fall 2025. All questions on this site are original. Official questions are linked, not copied.

## Working on it

- Look at the site on your own computer: open `index.html`, or run `python3 -m http.server` in this folder.
- Units 3 and 4, practice, exams and the plan: [content/README.md](content/README.md) explains the format and the checks.
- Every push to `main` runs [.github/workflows/pages.yml](.github/workflows/pages.yml). It checks all lessons, proves the answer keys, solves every
  activity in a real browser and then publishes the site with GitHub Pages.
