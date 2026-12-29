# AP CSA Foundations Course — Curriculum Map

This page is about the CSA course. The physics course is described in [physics/content/README.md](physics/content/README.md).

## Delivery cadence

- Four sessions per week, about an hour each and up to 90 minutes from the first mock exam on, plus five minutes of review every day. The first week of the plan has five sessions, because it begins with the tests for Units 1 and 2.
- Warm-up, Unit 1 and Unit 2 came before the plan: 3 teaching lessons + 1 practice session per week, with slides. Their topics have interactive lessons now, too, for review: the tests in the first week show which ones are worth another look.
- From Unit 3 on, the plan is in `content/plan.js` and on the schedule page: 20 weeks from December 28, 2026 to the exam on May 12, 2027. New topics end in the
  middle of March, two weeks before the latest good date (March 28). One week is free for catching up. If a week is taken off, the plan drops that free week first, then a week of repetition, then the light week before the physics exam, then the other week of repetition, then the week with the official questions of 2025.
- The weeks are the same as in the physics plan (`physics/content/plan.js`), because the same student takes AP Physics 1 on May 5. From April 26 to May 5 this course has only two short sessions. The official questions of 2026 and mock exam 3 follow from May 6 to May 9.
- Sessions are labeled by sequence, not fixed weekdays, so training/travel interruptions can shift the schedule without creating a missed-day problem. The schedule page compares the finished sessions with the plan.

## Phase 1 — Foundation warm-up

Two weeks establish the mental models needed to learn programming: computer/program/application, files and folders, source code and execution, a short Python on-ramp, input, debugging, and a small programming challenge.

The warm-up is deliberately short. Python is used only to reduce syntax load and establish the edit–run–debug loop; Java becomes the primary language for the AP-aligned core.

## Phase 2 — AP CSA core (Fall 2025 framework used for 2026–27)

The site covers every required topic in the four-unit College Board framework:

1. **Using Objects and Methods** — 15–25% of MCQ
2. **Selection and Iteration** — 25–35% of MCQ
3. **Class Creation** — 10–18% of MCQ
4. **Data Collections** — 30–40% of MCQ

All four units are interactive: one lesson for each of the 53 topics, in which the student predicts, repairs, orders and writes code that runs in the page. Together they teach all 223 essential knowledge statements of the course description; `scripts/content-check.cjs` compares them with the official list.

Every lesson ends with a short page to remember. `unit.html` puts these pages together, one unit at a time. For a topic that was learned before, the first page of the lesson offers the exam questions first.

The slides from the first weeks are still there, under “Older material” on `csa.html`. (`curriculum-coverage.json` belongs to them.)

Practice for every unit: 20 sets of multiple-choice questions with a timed test for each unit, 19 kinds of speed drills with new numbers every time, and 8 free-response questions with tests and a scoring guide.

Inheritance is retained only as optional enrichment because it is not a core unit in the current four-unit AP CSA framework.

## Phase 3 — Exam mode

Seven weeks, from March 22 on: three full mock exams with the size, the clock, the mix of units and skills and the points of the real one, each followed by a repair session (a fourth one is ready as a spare); workshops for multiple choice, typical traps and each free-response question; the official free-response questions of 2025 and 2026 under time; the test preview in Bluebook.

## Free resources embedded in lessons

- College Board AP CSA Course and Exam Description
- College Board AP CSA exam and released FRQs
- CSAwesome2 (current revised curriculum)
- Free AP CSA video tutorials aligned to the 2025 revision
- Selected older video playlists only when the concept still matches; these are identified as older-numbering resources in the course data.

## Design principles

- Student-facing materials are in English.
- A lesson has 5 to 12 short scenes. Each one shows one idea and asks the student to do something with it. Missed questions come back in the daily review after 1, 3, 7, 16 and 35 days.
- A lesson begins with something real: a bug that made the news, a game, a trick, a puzzle. It ends with questions as the exam asks them.
- Notes for the person who teaches can be shown in every lesson.
- The older slides follow retrieval → mental model → guided explanation → code/model → think question → hands-on activity → AP connection → resources → exit check → homework.
- All lessons support keyboard navigation and full screen.
