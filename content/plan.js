/* plan.js - the schedule. One entry per week, one list per session (40 to 90 minutes).
 * Items: lesson id, 'u3-5/1' (part of a lesson), 'set-3a', 'frq-study-group', 'drill-sort', 'exam-1/1' (Section I), 'exam-1/2' (Section II), or { do: id, t: text, m: minutes, url }.
 * d: days of the sessions, Monday = 0; without it they are spread over the week. flex: weeks that may be dropped when a week is taken off, in this order.
 * The weeks are the same as in the physics plan (physics/content/plan.js). The AP Physics 1 exam is on May 5, so week 17 is light here and week 18 starts on Thursday. Both sections of a mock exam are on Saturday. Mock 4 is a spare.
 */
(function (A) {
  'use strict';
  const FRQ = y => 'https://apcentral.collegeboard.org/media/pdf/ap' + y + '-frq-computer-science-a.pdf', SG = y => 'https://apcentral.collegeboard.org/media/pdf/ap' + y + '-sg-computer-science-a.pdf';
  /* the official sample exam in the course description: p = page of the file with the question, k = page with the key or the scoring guide */
  const CED = (id, t, m, p, k) => ({ do: 'ced-' + id, s: 'Official sample ' + t.replace(/,.*| \(.*/, ''), t: 'Official sample ' + t + (/^q/.test(id) ? ', scoring guide' : ', key') + ' on page ' + k, m, url: 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf#page=' + p });
  /* the page to remember of a unit, all topics on one screen */
  const GLANCE = u => ({ do: 'glance-' + u, s: 'Unit ' + u + ' at a glance', t: 'Unit ' + u + ' at a glance: say each topic in your own words, then read its lines', m: 10, url: 'unit.html?u=' + u });
  A.plan = {
    start: '2026-12-28', exam: '2027-05-12', learnBy: '2027-03-28', flex: [11, 14, 17, 13, 16],
    goals: [['set-2t', 'tests for Units 1 and 2', '70% in each', 'under 3:00 per question'], ['set-3t', 'Unit 3 test', '70%', 'under 2:45 per question'], ['set-4t', 'Unit 4 test', '75%', 'under 2:30 per question'], ['exam-1/1', 'mock 1', '60 of 100 points', 'all 42 questions and 4 answers finished'], ['exam-2/1', 'mock 2', '70 of 100 points', 'five minutes left to check in each section'], ['exam-3/1', 'mock 3', '76 of 100 points, about AP 5', 'ten minutes left to check in each section']],
    free: 'the free week in March', rhythm: 'Four sessions a week, five in the first week, fewer in the two weeks before the physics exam, and five right after it. A session takes about an hour, and up to 90 minutes from the first mock exam on.',
    dates: [['By March 12', 'Is the exam ordered? The regular deadline was November 13. Late orders through the school’s AP coordinator are possible until **March 12** and cost 40 dollars more.'], ['April', 'The AP test preview opens in the Bluebook app. Run it once on the computer that you will use for the exam.'], ['Wednesday, May\u00a012', 'The exam, in the afternoon session. Bring your charged computer, its power cord, and a pencil. Know your College Board password by heart.']],
    phases: { learn: 'Learn', catch: 'Catch up', mock: 'Mock exam', repair: 'Repair', real: 'Real questions', final: 'Final days' },
    weeks: [
      { p: 'learn', t: 'Tests for Units 1 and 2, then the first classes', s: [['set-1t'], ['set-2t'], ['u3-1'], ['u3-2', 'drill-string'], ['u3-3']] },
      { p: 'learn', t: 'Constructors and methods', s: [['u3-4'], ['u3-5/1'], ['u3-5', 'drill-assign'], ['u3-6', 'drill-alias']] },
      { p: 'learn', t: 'static, scope and this', s: [['u3-7', 'drill-static'], ['u3-8'], ['u3-9'], ['set-3a']] },
      { p: 'learn', t: 'Write whole classes', s: [['w-frq2'], ['frq-parking-meter'], ['set-3b', 'drill-branch'], ['set-3t']] },
      { p: 'learn', t: 'Data, then arrays', s: [['u4-1', 'u4-2'], ['u4-3'], ['u4-4', 'drill-array'], ['u4-5/1']] },
      { p: 'learn', t: 'Array algorithms and files', s: [['u4-5'], ['set-4a', 'set-1a'], ['u4-6'], ['u4-7', 'drill-digits', 'drill-nested']] },
      { p: 'learn', t: 'ArrayList', s: [['u4-8', 'drill-list'], ['u4-9', 'drill-remove'], ['set-4b'], ['u4-10/1']] },
      { p: 'learn', t: 'FRQ 3, then grids', s: [['u4-10'], ['w-frq3'], ['frq-study-group', 'drill-remove'], ['u4-11']] },
      { p: 'learn', t: '2D arrays', s: [['u4-12', 'drill-grid'], ['u4-13/1'], ['u4-13'], ['w-frq4']] },
      { p: 'learn', t: 'FRQ 4, search and sort', s: [['frq-garden-beds', 'drill-grid'], ['set-4c', 'set-2a'], ['u4-14', 'drill-strloop'], ['u4-15', 'drill-sort']] },
      { p: 'learn', t: 'Recursion: the last new topic', s: [['u4-16', 'drill-recur'], ['u4-17', 'drill-binary'], ['set-4f'], ['set-4t']] },
      { p: 'catch', t: 'Free week for everything that slipped', s: [[{ do: 'catch-1', s: 'Catch up', t: 'Finish open lessons, or repeat the unit test topics you missed', m: 60 }], ['w-traps'], ['set-4d'], ['set-c12']] },
      { p: 'mock', t: 'Mock exam 1', d: [1, 5, 5, 6], s: [['w-mcq'], ['exam-1/1'], ['exam-1/2'], [{ do: 'exam-1-r', s: 'Review of Mock 1', t: 'Go through every missed question of Mock 1 and write down why', m: 75 }]] },
      { p: 'repair', t: 'Units 1 and 2 again, faster', d: [0, 2, 3, 6], s: [['w-frq1'], [GLANCE(1), GLANCE(2), 'frq-ticket-codes', 'drill-cast', CED('mc12', 'questions 1 to 8 (Units 1 and 2), 16 minutes', 22, 156, 177)], ['set-1b', 'drill-logic', CED('q1', 'FRQ 1, MessageBuilder, 22 minutes', 30, 168, 181)], ['set-2b', 'frq-night-bus']] },
      { p: 'repair', t: 'Units 3 and 4 again, faster', s: [[GLANCE(3), 'set-3c', CED('mc3', 'questions 9 to 12 (Unit 3), 8 minutes', 12, 160, 177), CED('q2', 'FRQ 2, CupcakeMachine, 22 minutes', 30, 171, 183)], [GLANCE(4), 'frq-bike-lock', 'drill-static', CED('mc4', 'questions 13 to 20 (Unit 4), 16 minutes', 22, 163, 177)], ['set-4e', CED('q3', 'FRQ 3, ItemInventory, 20 minutes', 26, 173, 185)], ['frq-playlist-gaps', CED('q4', 'FRQ 4, Schedule, 24 minutes', 30, 175, 187)]] },
      { p: 'mock', t: 'Mock exam 2', d: [1, 5, 5, 6], s: [['set-2c', 'drill-nested', { do: 'preview', s: 'Bluebook preview', t: 'Run the AP test preview in the Bluebook app, on the computer that you will use for the exam', m: 20, url: 'https://bluebook.collegeboard.org/students' }], ['exam-2/1'], ['exam-2/2'], [{ do: 'exam-2-r', s: 'Review of Mock 2', t: 'Go through every missed question of Mock 2 and compare your mistakes with Mock 1', m: 75 }]] },
      { p: 'real', t: 'Real exam questions', d: [0, 2, 3], s: [[{ do: 'real-25', s: 'Official 2025 questions', t: 'Official 2025 questions 1 to 4, written in 90 minutes (older form, a little longer than yours)', m: 90, url: FRQ(25) }], [{ do: 'real-25-s', s: 'Score your 2025 answers', t: 'Score your 2025 answers with the official 2025 scoring guide, 36 points', m: 60, url: SG(25) }], ['set-1c', { do: 'gold', s: 'Speed drills', t: 'Speed drills: turn two more into gold', m: 20 }]] },
      { p: 'repair', t: 'A light week: physics first', d: [1, 3], s: [['frq-seat-map', 'drill-binary'], [{ do: 'weak', s: 'Two weakest topics', t: 'Repeat the two weakest topics of Mock 2, and read the card with your three traps', m: 45, url: 'practice.html#units' }]] },
      { p: 'mock', t: 'After the physics exam: the questions of 2026 and mock exam 3', d: [3, 4, 5, 5, 6], s: [[{ do: 'real-26', s: 'Official 2026 questions', t: 'Official 2026 questions 1 to 4, written in 90 minutes (exactly the form of your exam)', m: 90, url: FRQ(26) }], [{ do: 'real-26-s', s: 'Score your 2026 answers', t: 'Score your 2026 answers with the official 2026 scoring guide, 25 points', m: 50, url: SG(26) }, 'w-day'], ['exam-3/1'], ['exam-3/2'], [{ do: 'exam-3-r', s: 'Review of Mock 3', t: 'Go through every missed question of Mock 3', m: 60 }]] },
      { p: 'final', t: 'Rest, light review, exam', d: [0, 1], s: [[{ do: 'bluebook', s: 'Bluebook check', t: 'Open Bluebook once more: sign in without a saved password, look at the test preview, charge the computer', m: 30, url: 'https://bluebook.collegeboard.org/students' }], [{ do: 'last', s: 'Trap list', t: 'Read the trap list once. No new questions. Go to bed early.', m: 30, url: 'learn.html?lesson=w-traps' }]] }
    ]
  };
})(window.APCSA);
