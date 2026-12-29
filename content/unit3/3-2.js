APCSA.lesson('u3-2', {
  topic: '3.2', title: 'When code meets people', full: 'Impact of Program Design', mins: 35,
  goal: 'Explain what makes a program **reliable**, what it does to **people** beyond its purpose, and who **owns** the code inside it.',
  art: { code: `// June 1996, a rocket reuses
// code from an older rocket
double sideways = readSensor();
short x = (short) sideways;`, frag: 1, hl: [4] },
  recap: ['What does system reliability mean, in one sentence?', 'Give one benefit and one unintended harm of an app you use.', 'Which code may you reuse freely, and which code needs permission?'],
  home: 'Pick one app on your phone. Write three sentences: whom it helps, whom it might hurt without meaning to, and one unusual input you would test.',
  sum: ['**System reliability**: a program does its job as expected, under stated conditions, without failing.', 'One good test proves little. Test a **variety** of conditions: usual values, values at the limits, and values nobody expects.', 'Programs change society, the economy and culture. Some effects help, others harm, and some reach people who never use the program.', 'Code published as **open source** is free to use. For any other code you need permission, and often you have to buy it.', '`public` in Java decides which classes may use something. It says nothing about who owns the code.'],
  scenes: [
    { b: ['The first Ariane 5 rocket was destroyed about 40 seconds after launch. One number was too big for the type it was converted to. The code had worked perfectly in the older Ariane 4, which flew a different path.\n\nNobody had tested it under the **new conditions**.'], n: 'The student knows casting and overflow from Unit 1, so this story is within reach. Ask: "What test would have found it?" The published inquiry named the reused, untested conversion as the cause.' },

    { h: 'Reliable means it works under the stated conditions', ek: ['3.2.A.1'], b: [
      '**System reliability**: the program does its job as expected, under stated conditions, without failing. The way to get there is to test with a **variety** of conditions, not to test once and hope.',
      { run: `public static int ticketPrice(int age) {
    if (age < 12) {
        return 8;
    }
    if (age > 65) {
        return 9;
    }
    return 14;
}

System.out.println(ticketPrice(5));
System.out.println(ticketPrice(30));
System.out.println(ticketPrice(80));`,
        q: 'Rule: ages **up to and including 12** pay 8. Ages **65 and over** pay 9. Everyone else pays 14. The three tests below look perfect. Add tests until one gives a wrong answer, then fix the method.',
        tests: [['First border, test 1', 'System.out.println(ticketPrice(11));'], ['First border, test 2', 'System.out.println(ticketPrice(12));'], ['First border, test 3', 'System.out.println(ticketPrice(13));'], ['Second border, test 1', 'System.out.println(ticketPrice(64));'], ['Second border, test 2', 'System.out.println(ticketPrice(65));']],
        hint: ['Bugs like to live on the border. Which ages sit exactly on a border in the rule?', 'Try 12 and 65.'], sol: `public static int ticketPrice(int age) {
    if (age <= 12) {
        return 8;
    }
    if (age >= 65) {
        return 9;
    }
    return 14;
}`, win: 'Two boundary bugs that three friendly tests never noticed.' }],
      n: 'The checks at the end look only at their own output, so the student may print as much as they like. The habit to build: test just below, on, and just above every border.' },

    { h: 'Choose tests that can fail', ek: ['3.2.A.1'], b: [
      { sort: ['Worth running', 'Adds little'], q: 'A method finds the average of the scores in a file. You have already tested it with 80, 90 and 100.', items: [
        ['a file with no scores at all', 0, 'It would divide by zero scores.'], ['a file with exactly one score', 0], ['70, 80 and 90', 1, 'It takes the same path as the test you already ran.'], ['scores whose average is not a whole number', 0, 'This catches integer division.'], ['a file with negative numbers, if they are allowed', 0], ['83, 90 and 100', 1, 'The average is 91, a whole number again. Nothing new is tested.']],
        why: 'A good test takes a **different path** or sits on an **edge**: empty, one item, the largest, the smallest, exactly equal.' }] },

    { h: 'Help and harm travel together', ek: ['3.2.A.2'], b: [
      'Programs change society, the economy and culture. Some effects are the goal. Others are side effects nobody planned.',
      { sort: ['Intended benefit', 'Unintended harm'], q: 'A navigation app sends each driver along the fastest route.', items: [
        ['Drivers reach work sooner', 0], ['Quiet streets near a school fill with traffic', 1], ['Delivery companies use less fuel', 0], ['Shops on the old main road lose customers', 1], ['The company can see where everyone goes', 1], ['An ambulance finds a way around a closed bridge', 0]],
        why: 'The same feature causes both columns. That is why "it does what it was built to do" is not the end of the question.' },
      { exam: 'These questions need no code. Look for the answer that names an effect **beyond** the intended use, on people who may not even use the program.' }],
      n: 'Good dinner-table topic. Let the student argue for an app they like, then switch sides.' },

    { h: 'Whose code is it?', ek: ['3.2.A.3'], b: [
      { sort: ['Free to use', 'Get permission first'], q: 'You want to put this code into the app you are going to sell.', items: [
        ['A sorting method published as open source', 0, 'Open source is published for reuse. You still follow its license, for example by giving credit.'], ['A method from a company’s private project', 1], ['Code on a web page that says nothing about reuse', 1, 'Saying nothing is not permission. The author still owns it.'], ['A class you wrote yourself last year', 0], ['A game engine that its owner sells', 1], ['`ArrayList` from the Java library', 0]],
        why: 'Code published as **open source** is free to reuse. Anything else needs the owner’s permission, and often a purchase, **before** you add it.' },
      { trap: '`public` in Java has nothing to do with ownership. It controls which **classes** may use something, not which **people** may.' }] },

    { h: 'How the exam asks it', b: [
      { ask: 'A programmer developed a method and wants other programmers to be able to use it in their own programs without intellectual property concerns. Which action best supports this goal?', t: '3.2', sk: '5.A', look: ['Whose code is it?'],
        o: ['Publishing the method as open source', 'Declaring the method `public`', 'Declaring the method `static`', 'Rewriting the method so that it uses fewer lines'], why: 'Open source is about who may legally reuse the code.', no: ['`public` controls access between classes, not legal permission.', '`static` decides whether an object is needed to call it.', 'Shorter code is still owned by its author.'], v: 'man' },
      { ask: 'A hospital scheduling program works correctly in every test. In the tests, no two patients ever had the same name. In use, two patients named Kim Lee arrive on the same day and one appointment disappears. Which statement best describes the problem?', t: '3.2', sk: '5.A', look: ['Reliable means it works under the stated conditions', 'Choose tests that can fail'],
        o: ['Reliability was limited because the program was not tested with a sufficient variety of conditions.', 'The program has an intellectual property problem because names belong to people.', 'The program is reliable, because it passed all of its tests.', 'The problem can be avoided only by making the variables `private`.'], why: 'Reliable means working under all the conditions it is meant to handle. Repeated names are an ordinary condition that nobody tested.', no: ['Nothing here is about who owns the code.', 'Passing the chosen tests does not prove reliability when the tests leave out common cases.', 'Access modifiers do not decide how two patients are told apart.'], v: 'man' },
      { ask: 'A city releases a free app that lets residents photograph and report potholes. Which of the following is most likely to be an unintended harmful effect?', t: '3.2', sk: '5.A', look: ['Help and harm travel together'],
        o: ['Neighborhoods with fewer smartphones get fewer repairs.', 'Repair crews learn where potholes are more quickly.', 'Residents spend less time on the phone with the city.', 'The city keeps a record of where repairs were made.'], why: 'The app was meant to help everyone, but it hears more from people with phones and so can shift repairs away from the others.', no: ['That is the intended benefit.', 'That is a benefit too.', 'Keeping a repair record is an expected, useful result.'], v: 'man' }] }
  ]
});
