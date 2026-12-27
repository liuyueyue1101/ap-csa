/* Workshop: exam day */
(function (A) {
  'use strict';
  A.lesson('w-day', {
    topic: 'Exam day', title: 'What happens on exam day', mins: 35,
    goal: 'Know exactly what will happen on exam day, so that nothing but the questions needs your attention.',
    art: { table: [['Part', 'What', 'Time'], ['Section I', '42 multiple-choice questions', '85 min'], ['break', '', '10 min'], ['Section II', '4 free-response questions', '95 min']] },
    scenes: [
      { b: [
        'The exam is on **Wednesday, May 5, 2027, in the afternoon** (session 2, 12 p.m. local time). It is a hybrid exam: the questions are on the screen in the Bluebook app, and you write the free-response answers **by hand** into a paper booklet.\n\nThis is a short session. Most of it is a checklist.',
        { think: 'One week later, you take the AP Computer Science A exam. What is different there?', a: 'There **everything** is typed into Bluebook. In physics, you type nothing in Section II: pencil, ruler, paper.' }],
        n: 'The facts on this page are from the College Board pages for students, read in December 2026. The AP coordinator of the school has the last word on time and room.' },
      { h: 'In the bag', b: [
        { sort: ['Bring it', 'Leave it at home'], q: 'What goes into your bag?', items: [
          ['the charged computer with Bluebook installed, and its power cord', 0, 'Unless the school provides the device.'],
          ['two sharpened No. 2 pencils with erasers, or pens with black or dark blue ink', 0],
          ['a mechanical pencil', 1, 'Mechanical and colored pencils are on the list of things that are **not** allowed.'],
          ['a ruler', 0, 'Allowed in the AP Physics exams, and very useful for graphs.'],
          ['a protractor', 1, 'Not allowed. Nobody measures angles on this exam.'],
          ['one or two calculators: four-function, scientific, or graphing', 0, 'Allowed in both sections. Put in fresh batteries.'],
          ['your own equation sheet', 1, 'You get a printed one there, and it is also in Bluebook.'],
          ['your own scratch paper', 1, 'The proctor hands out scratch paper. What you write on it is not scored.'],
          ['your phone or a smartwatch', 1, 'If anyone sees or hears it in the exam room, you may be sent home without a score.'],
          ['a simple watch that does not beep', 0],
          ['a highlighter', 1, 'Not allowed on paper. In Bluebook, you can highlight on the screen.'],
          ['a snack for the exam room', 1, 'No food or drinks in the room. During the break, you may go out for water or a snack if the proctor agrees.']],
          why: 'If you take the exam at a school that is not your own, you also need a photo ID.' },
        { trap: 'Know your College Board **password** by heart. A password that is saved on your computer does not help in Bluebook.' }] },
      { h: 'What Bluebook can do for you', b: [
        { table: [['Tool', 'Use it for'], ['Mark for review', 'questions that you want to see again'], ['Cross out options', 'answers that cannot be right'], ['Calculator (Desmos)', 'a scientific and a graphing calculator are built in. Your own calculator is faster if you know it well.'], ['Reference', 'the equation sheet'], ['Hide the clock', 'if it makes you nervous. It comes back when 5 minutes are left.']] },
        { think: 'Your internet connection fails in the middle of the exam. What now?', a: 'Keep working. Your answers are saved on your computer. If submitting them fails at the end, Bluebook tells you what to do. Raise your hand, and do not close the computer.' }] },
      { h: 'Section I: the plan', b: [
        { table: [['Minute', 'Question'], ['26', '14'], ['52', '28'], ['78', '42'], ['85', 'the marked ones are done, nothing is empty']] },
        { order: ['Read the last sentence of the question.', 'Look at the axes or the figure.', 'Decide on a law, a ratio, or a test of the options.', 'Choose an answer, even if it is a guess.', 'Mark the question if you are not sure.', 'After three minutes at the latest: next question.'], words: 1, q: 'One question, from start to end. Put the steps in order.', alt: [[0, 1, 2, 4, 3, 5]] }] },
      { h: 'Section II: the plan', b: [
        { table: [['Question', 'Points', 'Minutes'], ['1 Mathematical routines', '10', '22'], ['2 Translation between representations', '12', '27'], ['3 Experimental design and analysis', '10', '27'], ['4 Qualitative/quantitative translation', '8', '19']] },
        { think: 'You may do them in any order. Which one do you start with?', a: 'Start with the one that is easiest for **you**. Look at your mock exams: where did you get the most points per minute? For many students, this is question 3, because its form never changes.' },
        { order: ['Write the label of the part, such as A (ii), next to your answer.', 'First line: the law or the claim.', 'Then the steps, one below the other.', 'Cross out mistakes with a single line. Do not erase half a page.'], words: 1, q: 'What should an answer in your booklet look like? Put the parts in order.' },
        { exam: 'Do **something** in every part: a law, a claim with one reason, a labeled axis. An empty part earns nothing. Only what you write in the booklet is scored.' }] },
      { h: 'The last ten days', b: [
        { table: [['When', 'What'], ['April 26 to May 2', 'the official questions of 2026 and the last mock exam'], ['May 3', 'this checklist, and the test preview in Bluebook without a saved password'], ['May 4', 'the trap list, your card, and the equation sheet once; pack the bag, go to bed early'], ['May 5', 'eat before noon, be there early, breathe'], ['May 6 to 11', 'computer science']] },
        { sort: ['Helps', 'Hurts'], q: 'The evening before. What helps?', items: [['reading your card with your three traps', 0], ['one more complete mock exam', 1, 'You will not learn anything new, and you will be tired.'], ['eight hours of sleep', 0], ['a topic that you have never understood', 1], ['checking the battery, the calculator, the pencils, and the password', 0]], why: 'The work is done. Now protect it.' }] },
      { h: 'One last thing', b: [
        'You started with a point that moves along a line. Now you can explain why satellites stay in orbit, how a skater spins faster, and why a steel ship floats.',
        { key: 'Nobody needs every point. A point for something that you know well counts exactly as much as a point for the most difficult question. **Take the easy ones first.**' }] }
    ],
    sum: ['Wednesday, May 5, 12 p.m. Section I: 42 questions in 85 minutes. Section II: 4 questions in 95 minutes, by hand.', 'Bag: computer, power cord, No. 2 pencils or black pens, ruler, calculator, simple watch.', 'Section I: question 14 after 26 minutes, 28 after 52, 42 after 78.', 'Section II: 22, 27, 27, and 19 minutes. Start with the one that is easiest for you.', 'Something in every part. No empty answer.'],
    recap: ['What do you bring, and what stays at home?', 'In which order will you do the four free-response questions?', 'What do you do if you are stuck for three minutes?'],
    home: 'Open Bluebook, sign in **without** a saved password, and run the test preview for AP Physics 1.'
  });
})(window.APCSA);
