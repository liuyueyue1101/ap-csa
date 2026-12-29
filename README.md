# AP course site

A static site for one student with two exams in May 2027: **AP Physics 1 on May 5** and **AP Computer Science A on May 12**.
No framework, no build step. Open `index.html`, also directly from the disk.

## What is on it

| Page | What it is for |
|---|---|
| `index.html` | today: the next session in both courses, the week, and the way to both exams on one line |
| `parents.html` | how to teach with this site, for the adult next to the student |

**AP Physics 1** (`physics/`)

| Page | What it is for |
|---|---|
| `physics/index.html` | home of the course: the marble machine, what comes next, all lessons |
| `physics/unit.html?u=3` | one unit: a check that shows which lessons can be skipped, the whole unit in short, its practice |
| `physics/learn.html` | 43 interactive lessons, one per topic, with experiments to run, and 7 workshops for the exam |
| `physics/practice.html` | daily review of missed questions, a check, practice sets and a timed test for every unit, speed drills, accuracy by unit and topic |
| `physics/frq.html` | free-response lab: questions on screen, answers on paper, a scoring guide with one line per point, and links to the official questions |
| `physics/exam.html` | three full mock exams: 42 questions in 85 minutes, a break, 4 free-response questions in 95 minutes |
| `physics/sheet.html`, `physics/booklet.html` | the equation sheet of the course, and answer booklets to print |
| `physics/schedule.html` | the plan until the exam, and whether the student is on track |

**AP Computer Science A**

| Page | What it is for |
|---|---|
| `csa.html` | home of the course: what comes next, all lessons |
| `unit.html?u=2` | one unit in short: what to remember from every lesson, and its practice. Good for review, also on paper |
| `learn.html` | 53 interactive lessons, one per topic of Units 1 to 4, and 7 workshops for the exam. Java runs in the browser and can be watched step by step |
| `lesson.html` | older slides: the warm-up, and an earlier version of Units 1 and 2 |
| `practice.html` | daily review of missed questions, practice sets for every unit, speed drills, accuracy by topic |
| `frq.html` | free-response lab with a clock, tests and the scoring guide, and links to the official questions |
| `exam.html` | four full mock exams: 42 questions in 90 minutes, a break, 4 free-response questions in 90 minutes |
| `playground.html` | write, run and step through any program |
| `schedule.html` | the plan until the exam, and whether the student is on track |

Progress, answers and the name of the creature are stored only in the browser (`localStorage`). The schedule pages can export and import them, for both courses together.

## Curriculum

Percentages: share of the multiple-choice section.

| AP Physics 1 | | AP Computer Science A | |
|---|---|---|---|
| 1 Kinematics | 10–15% | 1 Using Objects and Methods | 15–25% |
| 2 Force and Translational Dynamics | 18–23% | 2 Selection and Iteration | 25–35% |
| 3 Work, Energy, and Power | 18–23% | 3 Class Creation | 10–18% |
| 4 Linear Momentum | 10–15% | 4 Data Collections | 30–40% |
| 5 Torque and Rotational Dynamics | 10–15% | | |
| 6 Energy and Momentum of Rotating Systems | 5–8% | | |
| 7 Oscillations | 5–8% | | |
| 8 Fluids | 10–15% | | |

Source of truth are the course descriptions of College Board:
[AP Physics 1](https://apcentral.collegeboard.org/media/pdf/ap-physics-1-course-and-exam-description.pdf) (effective fall 2024, with the changes of fall 2026)
and [AP Computer Science A](https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf) (effective fall 2025).
All questions on this site are original. Official questions are linked, not copied.

## Working on it

- Look at the site on your own computer: open `index.html`, or run `python3 -m http.server` in this folder.
- Both courses share the programs in [assets/js](assets/js). What belongs to one course only is in `content/` (CSA) or `physics/` (physics).
- The format of lessons, questions and plans, and the checks: [physics/content/README.md](physics/content/README.md) and [content/README.md](content/README.md).
- Every push to `main` runs [.github/workflows/pages.yml](.github/workflows/pages.yml). It checks all lessons, proves the answer keys, solves every
  activity in a real browser and then publishes the site with GitHub Pages.
