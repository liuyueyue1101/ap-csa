(function () {
APCSA.lesson('w-day', {
  topic: 'Exam day', title: 'What happens on exam day', mins: 40,
  goal: 'Know exactly what will happen on exam day, so that nothing but the questions needs your attention.',
  art: { table: [['Part', 'What', 'Time'], ['Section I', '42 multiple-choice questions', '90 min'], ['break', '', ''], ['Section II', '4 free-response questions', '90 min']] },
  recap: ['What do you bring, and what stays at home?', 'In which order will you do the four free-response questions?', 'What do you do in the last five minutes of each section?'],
  home: 'Open Bluebook, sign in with your College Board account **without** a saved password, and run the test preview for AP Computer Science A.',
  scenes: [
    { b: ['The exam is on **Wednesday, May 12, 2027, in the afternoon** (session 2). It is fully digital: everything is typed into the Bluebook app.\n\nThis is a short session. Most of it is a checklist.'], n: 'The facts on this page are from the College Board pages for students, read in December 2026. The AP coordinator of the school has the last word on time and room.' },

    { h: 'In the bag', b: [
      { sort: ['Bring it', 'Leave it at home'], q: 'What do you think?', items: [['the charged computer with Bluebook installed', 0, 'Unless the school provides one.'], ['the power cord', 0, 'There may be no outlet near you, so charge the battery fully anyway.'], ['a pencil or pen for notes', 0], ['your own scratch paper', 1, 'The proctor hands out paper.'], ['your phone or a smartwatch', 1, 'Seen in the exam room, it can end your exam.'], ['a printed Java Quick Reference', 1, 'You get one there, and it is also in Bluebook.'], ['a simple watch without an alarm', 0], ['a snack for the exam room', 1, 'No food or drinks in the room. In the 10-minute break between the two sections you may leave it for water or a snack, if the proctor agrees.']], why: 'If you take the exam at a school that is not your own, you also need a photo ID.' },
      { trap: 'Know your College Board **password** by heart. A password that is saved on your computer does not help in Bluebook.' }] },

    { h: 'What Bluebook can do for you', b: [
      { table: [['Tool', 'Use it for'], ['Mark for review', 'questions you want to see again'], ['Cross out options', 'answers that cannot be right'], ['Hide the clock', 'if it makes you nervous. It comes back near the end.'], ['Question menu', 'jumping to any question of the section'], ['Reference', 'the Java Quick Reference: exact names of the methods']] },
      'The code editor for the free-response questions does **not** compile and does **not** run anything. You know this from the mock exams.',
      { think: 'Your internet connection fails in the middle of the exam. What now?', a: 'Go on working. The answers are saved on your computer. If sending them fails at the end, Bluebook tells you what to do. Raise your hand and do not close the computer.' }] },

    { h: 'Section I: the plan', b: [
      { order: ['Read the last line of the question first', 'Trace on paper or test a small example', 'Choose an answer, even if it is a guess', 'Mark the question if you are not sure', 'Go on after three minutes at the latest', 'In the last minutes, go back to the marked questions'], extra: ['Leave difficult questions empty'], alt: [[0, 1, 3, 2, 4, 5]], words: 1, q: 'Put your plan in order. One line does not belong to it.', why: 'Wrong answers cost nothing. An empty question is a lost chance.' }] },

    { h: 'Section II: the plan', b: [
      { table: [['Question', 'Points', 'Minutes'], ['1 Methods and control structures', '7', '22'], ['2 Class design', '7', '22'], ['3 ArrayList', '5', '20'], ['4 2D array', '6', '24'], ['last look', '', '2']] },
      { think: 'You may do them in any order. Which one do you start with?', a: 'Start with the question that is easiest for **you**. For many students it is question 2, because it has no surprise. Look at your mock exams: where did you get the most points per minute?' },
      { exam: 'Write the header, the variables, the loops and the calls of **every** question, even of the one that you cannot finish. Points are given for parts.' }] },

    { h: 'The last ten days', b: [
      { table: [['When', 'What'], ['May 3 to 5', 'only physics, that exam is on Wednesday'], ['May 6 and 7', 'the official questions of 2026 with their scoring guide'], ['May 8 and 9', 'mock exam 3 on Saturday, the missed questions on Sunday'], ['May 10', 'Bluebook check, bag, way to school'], ['May 11', 'read the trap list once, go outside, sleep early'], ['May 12', 'eat before noon, be there early, breathe']] },
      { sort: ['Helps', 'Hurts'], q: 'The evening before. What helps?', items: [['reading your card with your own three traps', 0], ['doing another complete mock exam', 1, 'You will not learn anything new, and you will be tired.'], ['eight hours of sleep', 0], ['starting a topic you have never understood', 1], ['checking the battery and the password', 0]], why: 'The work is done. Now protect it.' }] },

    { h: 'One last thing', b: [
      { run: `int days = 0;
// add your own line here

System.out.println("Ready.");`, q: 'You started with objects that did not know their own names. Now you can write classes, lists, grids and searches. Print something nice to yourself.', open: 1 },
      { key: 'Nobody needs 100 points. Every point you already know how to get is worth the same as the hard ones. **Take the easy ones first.**' }] }
  ]
});
})();
