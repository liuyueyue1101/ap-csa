/* course.js - what turns the shared pages into the physics course. Loaded after registry.js and before core.js */
(function (root) {
  'use strict';
  const A = root.APCSA;
  /* formulas between $ signs, and no line break between a number and its unit */
  A.tex = (t, display) => root.katex ? root.katex.renderToString(t, { displayMode: display, throwOnError: false, strict: false }) : t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  A.nbsp = s => s.replace(/(\d|\$) (?=(?:m|cm|mm|km|s|ms|kg|g|N|kN|J|kJ|MJ|W|kW|Pa|kPa|rad|Hz|min|h|atm|L|rev)(?:[\/²³·⋅\s.,;:?!)*]|$))/g, '$1\u00a0');
  A.course = {
    id: 'phys', name: 'AP Physics 1', pre: 'apphys-', home: 'index.html', hub: '../index.html', day: 'Wednesday, May 5', short: 'May 5',
    nav: [['../index.html', 'Today'], ['index.html', 'Physics 1'], ['practice.html', 'Practice'], ['exam.html', 'Mock exams'], ['frq.html', 'FRQ lab'], ['sheet.html', 'Equation sheet'], ['schedule.html', 'Schedule']],
    units: { 1: 'Kinematics', 2: 'Force and Translational Dynamics', 3: 'Work, Energy, and Power', 4: 'Linear Momentum', 5: 'Torque and Rotational Dynamics', 6: 'Energy and Momentum of Rotating Systems', 7: 'Oscillations', 8: 'Fluids', 0: 'Several units together' },
    weights: { 1: '10 to 15', 2: '18 to 23', 3: '18 to 23', 4: '10 to 15', 5: '10 to 15', 6: '5 to 8', 7: '5 to 8', 8: '10 to 15' },
    about: { 1: 'Describe any motion with words, graphs and equations: a sprint, a braking car, a thrown ball.', 2: 'Find every force on an object, add the forces, and say what the object will do.', 3: 'Follow the energy from one form to the next, and get speeds and heights without asking how long it took.', 4: 'Use the one quantity that survives every collision.', 5: 'Units 1 and 2 again, but now for things that turn.', 6: 'Energy and momentum of things that turn: skaters, rolling wheels, satellites.', 7: 'Why springs and pendulums keep time, and what their graphs look like.', 8: 'Pressure, things that float, and water that flows.' },
    order: [1, 2, 3, 4, 5, 6, 7, 8, 0], drillText: 'Ten questions with new numbers every time. This is how the small steps become automatic.',
    nq: 42, mcq: 85 * 60, frq: 95 * 60, wM: 50, wF: 50, maxF: 40, bands: [72, 57, 43, 32], ref: 'Equation sheet',
    setNote: 'Use scratch paper, a calculator and the equation sheet, as on the exam.',
    frqNote: 'Write on paper, as in the real exam: the questions are on the screen, the answers go into a paper booklet. Have a ruler and a calculator ready.',
    tags: [['concept', 'I did not know it'], ['read', 'I misread it or the figure'], ['calc', 'I slipped in the algebra or the numbers'], ['time', 'I ran out of time or guessed']],
    tips: { concept: 'Open the lesson again before the next set.', read: 'Say in your own words what is asked, and look at the axes of a graph first.', calc: 'Solve with letters first and put the numbers in last. Check the units.', time: 'Do the next set timed, and mark hard questions for later.' }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
