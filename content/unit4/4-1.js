APCSA.lesson('u4-1', {
  topic: '4.1', title: 'What your data gives away', mins: 35,
  goal: 'Recognize **privacy** risks, **algorithmic bias** and bad data before a program is built on them.',
  art: { viz: 'privacy', mini: 1 },
  recap: ['What should a programmer do to protect a user’s privacy?', 'What makes a repeated error an *algorithmic bias*?', 'Why does it matter how a data set was collected?', 'A data set is correct. When can it still be the wrong one to use?'],
  home: 'Find one app that knows your location. Check in its settings how much it stores and whether you can switch it off.',
  scenes: [
    { b: ['Unit 4 is about **collections of data**: hundreds or millions of values handled by a few lines of code.\n\nBefore the code, one short lesson about what data does to people.'], n: 'A short, talkative lesson. Pair it with 4.2 in one session.' },

    { h: 'Seven days of dots', ek: ['4.1.A.1'], b: [
      { viz: 'privacy' },
      { sort: ['Protects the user', 'Adds risk'], q: 'You write the app that collected these dots. Which decisions protect the person?', items: [
        ['Store the city, not the exact position', 0], ['Keep every position forever, in case it is useful later', 1], ['Ask before collecting, and explain why', 0], ['Share the raw data with advertisers', 1], ['Delete positions when they are no longer needed', 0], ['Put real names in the data sent to testers', 1]], why: 'Collect less, ask first, keep it safe, delete it early. The course says it like this: programmers should attempt to **safeguard the personal privacy of the user**.' }],
      n: 'Let the student guess the home first with one day of data, then with seven. Nobody typed in an address. The pattern gave it away.' },

    { h: 'Unfair, again and again', ek: ['4.1.B.1'], b: [
      '**Algorithmic bias**: systemic, repeated errors in a program that create unfair outcomes for a specific group of users.',
      { sort: ['Algorithmic bias', 'Just a bug'], q: 'Both are errors. Which ones are bias?', items: [
        ['A face unlock fails far more often for children, because it was trained on adults', 0], ['A game crashes on the last day of February', 1], ['A hiring tool always ranks applicants from one part of town lower', 0], ['A calculator app shows the wrong color at night', 1], ['Speech recognition keeps misunderstanding people with one accent', 0]], why: 'Three signs: it repeats, it is built into the system, and one **group** pays for it.' }] },

    { h: 'Ask how the data was collected', ek: ['4.1.B.2'], b: [
      { viz: 'sample' },
      { think: 'The data in the app view is real. Nobody lied. Why would a repair plan based on it still be unfair?', a: 'The collection method listens only to people who own a phone and use the app. The street with fewer reports may have just as many potholes. The data shows **reports**, not **potholes**.' }],
      n: 'Key habit: before drawing a conclusion, ask who is missing from the data.' },

    { h: 'Bad data in, bad answers out', ek: ['4.1.B.3'], b: [
      { side: [[{ table: [['Runner', 'Age', '5 km time (min)'], ['A17', '16', '24.5'], ['B02', '-1', '26.0'], ['C31', '15', '0.0'], ['D08', '17', ''], ['E44', '171', '25.1']] }], ['Data sets can be **incomplete** or **inaccurate**. Look at the table. Four of five rows have a problem.', { ask: 'A program computes the average 5 km time by adding all the times and dividing by the number of rows. It treats a missing time as 0. What is the most likely result?', t: '4.1', sk: '5.A', o: ['An average that is much too fast', 'An average that is much too slow', 'The correct average, because errors cancel out', 'A program that does not compile'], why: 'A time that counts as 0 adds nothing to the sum, but its row still counts. So the average is far too small, and a small time means fast.', no: ['Zeros lower the sum. They cannot make the average larger.', 'Every 0 pulls the average in the same direction: down. Nothing cancels out.', 'The compiler does not know what the numbers mean.'], v: 'man' }]] }] },

    { h: 'Right data, wrong question', ek: ['4.1.C.1'], b: [
      { sort: ['Can answer it', 'Cannot answer it'], q: 'The data set lists, for each day of last year, the date and the number of books borrowed from **one school library**.', items: [
        ['On which weekday are the most books borrowed?', 0], ['Which book was borrowed most often?', 1, 'The data has counts per day, not titles.'], ['Do students at this school read more than students elsewhere?', 1, 'There is nothing from other schools.'], ['Was more borrowed in spring than in fall?', 0], ['Why was borrowing low in March?', 1, 'It shows that it was low, not why.']], why: 'A data set about a topic does not answer every question about that topic. Check that the **pieces you need** are really in it.' }] },

    { h: 'How the exam asks it', b: [
      { ask: 'A company trains a program to predict which customers will repay a loan. The training data contains only customers from large cities. The program is then used for customers in small towns, and it wrongly rejects them far more often. Which statement best describes the situation?', t: '4.1', sk: '5.A', o: ['The program shows algorithmic bias, because its data left out a group.', 'The program has a compile-time error that affects only small towns.', 'The program is fair, because the same code runs for every customer.', 'The program has an intellectual property problem.'], why: 'The error is repeated, built in, and falls on one group. It comes from how the data was collected.', no: ['The program runs. Its results are unfair.', 'The same code can treat groups unfairly when the data left one of them out.', 'Nothing here is about who owns the code.'], v: 'man' },
      { ask: 'A fitness app stores heart rate, sleep times and exact location for each user, linked to the user’s full name. Which change would best safeguard privacy while still letting the app show weekly progress?', t: '4.1', sk: '5.A', o: ['Store only what the report needs, without the full name.', 'Make all instance variables in the program `public`.', 'Collect more data so that single values are harder to find.', 'Publish the source code of the app.'], why: 'Data that was never collected cannot leak, and data without a name is harder to connect to a person.', no: ['Access modifiers in the code do not protect stored personal data.', 'More data makes it easier to identify someone.', 'Publishing code is about ownership, not about user data.'], v: 'man' },
      { ask: 'A researcher wants to know whether students who eat breakfast get better grades. Data set 1 lists student ID and grade average. Data set 2 lists student ID and whether the student eats breakfast. Data set 3 lists the number of breakfasts sold at school each day. Which data sets are needed?', t: '4.1', sk: '1.B', a: 0, o: ['1 and 2', '1 and 3', '2 and 3', '1 only'], why: 'The student ID connects each grade average to one breakfast answer.', no: ['', 'Data set 3 has no student IDs, so sales cannot be linked to grades.', 'Neither of these contains grades.', 'Grades alone say nothing about breakfast.'], v: 'man' }] }
  ]
});
