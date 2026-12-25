/* plan.js - the schedule. One entry per week, one list per session (40 to 90 minutes).
 * Items: lesson id, 'u3-5/1' (part of a lesson), 'set-3a', 'frq-study-group', 'drill-sort', 'exam-1/1' (Section I), 'exam-1/2' (Section II), or { do: id, t: text, m: minutes, url }.
 * flex: weeks that may be dropped when a week is taken off, in this order.
 */
(function (A) {
  'use strict';
  const FRQ = y => 'https://apcentral.collegeboard.org/media/pdf/ap' + y + '-frq-computer-science-a.pdf', SG = y => 'https://apcentral.collegeboard.org/media/pdf/ap' + y + '-sg-computer-science-a.pdf';
  /* the official sample exam in the course description: p = page of the file with the question, k = page with the key or the scoring guide */
  const CED = (id, t, m, p, k) => ({ do: 'ced-' + id, t: 'Official sample ' + t + (/^q/.test(id) ? ', scoring guide' : ', key') + ' on page ' + k, m, url: 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf#page=' + p });
  A.plan = {
    start: '2026-12-28', exam: '2027-05-12', learnBy: '2027-03-28', flex: [11, 14, 17, 13, 18],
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
      { p: 'catch', t: 'Free week for everything that slipped', s: [[{ do: 'catch-1', t: 'Finish open lessons, or repeat the unit test topics you missed', m: 60 }], ['w-traps'], ['set-4d'], ['set-c12']] },
      { p: 'mock', t: 'Mock exam 1', s: [['w-mcq'], ['exam-1/1'], ['exam-1/2'], [{ do: 'exam-1-r', t: 'Go through every missed question of Mock 1 and write down why', m: 75 }]] },
      { p: 'repair', t: 'Units 1 and 2 again, faster', s: [['w-frq1'], ['frq-ticket-codes', 'drill-cast', CED('mc12', 'questions 1 to 8 (Units 1 and 2), 16 minutes', 22, 156, 177)], ['set-1b', 'drill-logic', CED('q1', 'FRQ 1, MessageBuilder, 22 minutes', 30, 168, 181)], ['set-2b', 'frq-night-bus']] },
      { p: 'repair', t: 'Units 3 and 4 again, faster', s: [['set-3c', CED('mc3', 'questions 9 to 12 (Unit 3), 8 minutes', 12, 160, 177), CED('q2', 'FRQ 2, CupcakeMachine, 22 minutes', 30, 171, 183)], ['frq-bike-lock', 'drill-static', CED('mc4', 'questions 13 to 20 (Unit 4), 16 minutes', 22, 163, 177)], ['set-4e', CED('q3', 'FRQ 3, ItemInventory, 20 minutes', 26, 173, 185)], ['frq-playlist-gaps', CED('q4', 'FRQ 4, Schedule, 24 minutes', 30, 175, 187)]] },
      { p: 'mock', t: 'Mock exam 2', s: [['exam-2/1'], ['exam-2/2'], [{ do: 'exam-2-r', t: 'Go through every missed question of Mock 2 and compare your mistakes with Mock 1', m: 75 }], ['set-2c', 'drill-nested', { do: 'preview', t: 'Run the AP test preview in the Bluebook app, on the device for the exam', m: 20, url: 'https://bluebook.collegeboard.org/students' }]] },
      { p: 'real', t: 'Real exam questions', s: [[{ do: 'real-25', t: 'Official 2025 questions 1 to 4, written in 90 minutes (older form, a little longer than yours)', m: 90, url: FRQ(25) }], [{ do: 'real-25-s', t: 'Score them with the official 2025 scoring guide, 36 points', m: 60, url: SG(25) }], [{ do: 'real-26', t: 'Official 2026 questions 1 to 4, written in 90 minutes (exactly the form of your exam)', m: 90, url: FRQ(26) }], [{ do: 'real-26-s', t: 'Score them with the official 2026 scoring guide, 25 points', m: 50, url: SG(26) }, 'set-1c']] },
      { p: 'mock', t: 'Mock exam 3', s: [['exam-3/1'], ['exam-3/2'], [{ do: 'exam-3-r', t: 'Go through every missed question of Mock 3', m: 60 }], ['frq-seat-map', 'drill-binary']] },
      { p: 'mock', t: 'Mock exam 4, then slow down', s: [['exam-4/1'], ['exam-4/2'], [{ do: 'exam-4-r', t: 'Go through every missed question of Mock 4', m: 60 }], ['w-day', { do: 'gold', t: 'Speed drills: turn two more into gold', m: 20 }]] },
      { p: 'final', t: 'Rest, light review, exam', s: [[{ do: 'bluebook', t: 'Open Bluebook once more: sign in without a saved password, look at the test preview, charge the device', m: 30, url: 'https://bluebook.collegeboard.org/students' }], [{ do: 'last', t: 'Read the trap list once. No new questions. Sleep early.', m: 30, url: 'learn.html?lesson=w-traps' }]] }
    ]
  };
})(window.APCSA);
