/* plan.js - the schedule of the physics course. One entry per week, one list per session. The weeks are the same as in the CSA plan (content/plan.js).
 * Items: lesson id, 'u3-4/1' (first half of a lesson that has a marked place to stop), 'set-3a', 'frq-f1', 'drill-ramp', 'exam-1/1' (Section I), 'exam-1/2' (Section II),
 * or { do: id, s: short name, t: text, m: minutes, url, has: [codes that this item covers] }.
 * d: days of the sessions, Monday = 0; without it they are spread over the week. flex: weeks that may be dropped when a week is taken off, in this order.
 */
(function (A) {
  'use strict';
  const B = 'https://apcentral.collegeboard.org/media/pdf/', FRQ = y => B + 'ap' + y + '-frq-physics-1.pdf', SG = y => B + 'ap' + y + '-sg-physics-1.pdf', CED = p => B + 'ap-physics-1-course-and-exam-description.pdf#page=' + p;
  const weak = (n, t, has) => ({ do: 'weak-' + n, s: n === 1 ? 'Weakest unit' : 'Second weakest unit', t, m: 37, url: 'practice.html#units', has });
  A.plan = {
    start: '2026-12-28', exam: '2027-05-05', learnBy: '2027-03-28', flex: [14, 15, 17],
    goals: [['set-2t', 'tests for Units 1 and 2', '65% in each', 'under 3:00 per question'], ['set-4t', 'tests for Units 3 and 4', '70% in each', 'under 2:45 per question'], ['set-6t', 'tests for Units 5 and 6', '70% in each', 'under 2:30 per question'], ['set-8t', 'tests for Units 7 and 8', '75% in each', 'under 2:15 per question'], ['exam-1/1', 'mock 1', '50 of 100 points', 'all 42 questions and 4 answers finished'], ['exam-2/1', 'mock 2', '62 of 100 points', 'five minutes left to check in Section I'], ['exam-3/1', 'mock 3', '72 of 100 points, about AP 5', 'five minutes left to check in both sections']],
    rhythm: 'Four sessions a week, and five in the first week, in the middle of March and in the last week of April. A session takes about 70 minutes, and up to 95 from the first mock exam on. The plan assumes that all of this is new to you. Every unit begins with a **check**: you may skip what you already know, and then you are ahead of the plan.',
    dates: [['By March 12', 'Is the exam ordered? The regular deadline was November 13. Late orders through the school’s AP coordinator are possible until **March 12** and cost 40 dollars more.'], ['April', 'The AP test preview opens in the Bluebook app. Run it once on the computer that you will use for the exam.'], ['Wednesday, May\u00a05', 'The exam, in the afternoon session. Bring your charged computer and its power cord, two No. 2 pencils or black pens, a ruler, and a calculator. Know your College Board password by heart.']],
    phases: { learn: 'Learn', mock: 'Mock exam', repair: 'Repair', real: 'Real questions', final: 'Final days' },
    weeks: [
      { p: 'learn', t: 'Find out what you know, then motion', s: [['set-1c', 'set-2c'], ['u1-1', 'u1-2'], ['u1-3'], ['u1-4', 'drill-slope', 'drill-units'], ['u1-5', 'drill-kin']] },
      { p: 'learn', t: 'Test Unit 1, then the first forces', s: [['set-1a', 'drill-fall', 'drill-comp'], ['set-1t'], ['u2-1', 'u2-2'], ['u2-3', 'u2-4']] },
      { p: 'learn', t: 'Newton’s second law, gravity, friction, springs', s: [['u2-5'], ['u2-6', 'drill-net', 'drill-factor'], ['u2-7'], ['u2-8', 'set-2a']] },
      { p: 'learn', t: 'Circles, then work', s: [['u2-9', 'drill-ramp'], ['set-2t'], ['set-3c', 'u3-1', 'u3-2/1'], ['u3-2', 'u3-3']] },
      { p: 'learn', t: 'Conservation of energy and the first long answer', s: [['u3-4'], ['u3-5', 'set-3a'], ['w-mr', 'drill-energy'], ['set-3t']] },
      { p: 'learn', t: 'Experiments, then momentum', s: [['frq-f3', 'set-4c'], ['w-lab'], ['frq-f1', 'u4-1'], ['u4-2']] },
      { p: 'learn', t: 'Collisions, and claims with reasons', s: [['u4-3'], ['u4-4', 'drill-mom'], ['set-4a', 'w-qqt'], ['frq-f4', 'set-4t']] },
      { p: 'learn', t: 'Things that turn', s: [['set-5c', 'u5-1'], ['u5-2', 'u5-3', 'drill-spin'], ['w-tbr'], ['frq-f2', 'set-5a']] },
      { p: 'learn', t: 'Torque', s: [['u5-4', 'u5-5/1'], ['u5-5', 'u5-6/1', 'drill-torque'], ['u5-6', 'frq-f5'], ['set-5t', 'set-6c']] },
      { p: 'learn', t: 'Energy and momentum of spin', s: [['u6-1', 'u6-2/1'], ['u6-2', 'u6-3/1'], ['u6-3', 'u6-4/1'], ['u6-4', 'u6-5/1', 'drill-rot']] },
      { p: 'learn', t: 'Rolling and orbits', s: [['u6-5', 'u6-6/1'], ['u6-6', 'set-6a'], ['set-6t', 'frq-f6'], ['set-7c', 'u7-1']] },
      { p: 'learn', t: 'Oscillations', s: [['u7-2'], ['u7-3', 'drill-osc'], ['u7-4'], ['set-7a', 'frq-f7'], ['set-7t', 'set-8c']] },
      { p: 'learn', t: 'Fluids: the last new topic', d: [0, 2, 3, 6], s: [['u8-1', 'u8-2/1'], ['u8-2', 'u8-3/1'], ['u8-3', 'u8-4/1'], ['u8-4', 'set-8t', 'drill-fluid']] },
      { p: 'mock', t: 'Mock exam 1', d: [1, 5, 5, 6], s: [['w-mcq'], ['exam-1/1'], ['exam-1/2'], [{ do: 'exam-1-r', s: 'Review of Mock 1', t: 'Go through every missed question of Mock 1 and write down why', m: 75 }]] },
      { p: 'repair', t: 'Repair, with the official sample questions', s: [
        [{ do: 'ced-mc', s: 'Official sample questions 1 to 15', t: 'Official sample questions for Section I: 15 questions in 30 minutes, then the key on page 201', m: 45, url: CED(183) }, weak(1, 'One more practice set from your weakest unit', ['set-1b', 'set-2b', 'set-3b', 'set-4b', 'set-5b', 'set-8b'])],
        [{ do: 'ced-q12', s: 'Official sample FRQ 1 and 2', t: 'Official sample questions 1 and 2, on paper in 50 minutes, then score them (pages 203 to 207)', m: 75, url: CED(193) }],
        [{ do: 'ced-q34', s: 'Official sample FRQ 3 and 4', t: 'Official sample questions 3 and 4, on paper in 45 minutes, then score them (pages 208 to 211)', m: 70, url: CED(197) }],
        ['frq-f8', weak(2, 'One practice set from your second-weakest unit', ['set-8a', 'set-2d'])]] },
      { p: 'real', t: 'Traps and the official questions of 2025', d: [0, 2, 3], s: [['w-traps', { do: 'preview', s: 'Bluebook preview', t: 'Run the AP test preview in the Bluebook app, on the computer that you will use for the exam', m: 15, url: 'https://bluebook.collegeboard.org/students' }],
        [{ do: 'real-25-a', s: 'Official 2025 questions 1 and 2', t: 'Official 2025 questions 1 and 2, on paper in 50 minutes', m: 50, url: FRQ(25) }, { do: 'real-25-as', s: 'Score your answers', t: 'Score your answers with the official 2025 scoring guide', m: 20, url: SG(25) }],
        [{ do: 'real-25-b', s: 'Official 2025 questions 3 and 4', t: 'Official 2025 questions 3 and 4, on paper in 45 minutes', m: 45, url: FRQ(25) }, { do: 'real-25-bs', s: 'Score your answers', t: 'Score your answers with the official 2025 scoring guide', m: 20, url: SG(25) }]] },
      { p: 'mock', t: 'Mock exam 2', d: [1, 5, 5, 6], s: [['set-m1', 'set-m2'], ['exam-2/1'], ['exam-2/2'], [{ do: 'exam-2-r', s: 'Review of Mock 2', t: 'Go through every missed question of Mock 2 and compare your mistakes with Mock 1', m: 75 }]] },
      { p: 'mock', t: 'The official questions of 2026 and mock exam 3', d: [0, 2, 5, 5, 6], s: [[{ do: 'real-26', s: 'Official 2026 questions', t: 'Official 2026 questions 1 to 4, on paper in 95 minutes (the file still says 100)', m: 95, url: FRQ(26) }], [{ do: 'real-26-s', s: 'Score your 2026 answers', t: 'Score your 2026 answers with the official 2026 scoring guide, 40 points', m: 45, url: SG(26) }], ['exam-3/1'], ['exam-3/2'], [{ do: 'exam-3-r', s: 'Review of Mock 3', t: 'Go through every missed question of Mock 3. No new topics from now on.', m: 60 }]] },
      { p: 'final', t: 'Rest, light review, exam', d: [0, 1], s: [['w-day'], [{ do: 'last', s: 'Trap list, equation sheet', t: 'Read the trap list and the equation sheet once. No new questions. Go to bed early.', m: 30, url: 'learn.html?lesson=w-traps' }]] }
    ]
  };
})(window.APCSA);
