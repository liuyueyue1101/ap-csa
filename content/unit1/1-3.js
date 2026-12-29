(function () {
/* a movie theater from above, five rows of eight seats, one of them is lit */
const HALL = `class Hall {
    public static void light(int row, int seat) {
        System.out.println(".WWWWWWWWWWWWW.");
        for (int r = 0; r < 5; r++) {
            String s = "";
            for (int c = 0; c < 8; c++) { if (r == row && c == seat) { s += "Y."; } else { s += "R."; } }
            System.out.println("...............");
            System.out.println(s.substring(0, 15));
        }
    }
}`;
const SEAT = '.WWWWWWWWWWWWW.\n' + '...............\nR.R.R.R.R.R.R.R\n'.repeat(3) + '...............\nR.R.R.R.R.Y.R.R\n...............\nR.R.R.R.R.R.R.R';
APCSA.lesson('u1-3', {
  topic: '1.3', title: 'The app says 0%', full: 'Expressions and Output', mins: 60,
  goal: 'Predict the value **and** the type of any expression with `+ - * / %`, and print exactly the text you want.',
  art: { viz: 'collapse', mini: 1, pre: 'int right = 9; int total = 10;', list: ['right / total * 100'] },
  recap: ['What is `7 / 2` in Java, and what is `7 / 2.0`?', 'What does `n % 10` tell you about a whole number?', 'Which operators go first, and what happens between two operators of the same rank?', 'Why does `right / total * 100` show 0 for 9 out of 10?', 'How do you print a quotation mark?'],
  home: 'Write five expressions with whole numbers and at least two operators each. Work them out on paper. Then open the playground, print each one with `System.out.println(...)`, and compare.',
  sum: ['`println` starts a new line after printing, `print` does not. Inside quotation marks nothing is calculated.', '`\\"` prints a quotation mark, `\\\\` prints one backslash, `\\n` starts a new line.', '`int` with `int` gives an `int`: `7 / 2` is 3. As soon as one of the two is a `double`, the result is a `double`: `7 / 2.0` is 3.5.', '`a % b` is what is left over after dividing. `n % 10` is the last digit.', '`*`, `/` and `%` come before `+` and `-`: they have a higher **precedence**. With equal precedence Java goes from left to right. Parentheses come first.', 'Dividing an `int` by the `int` 0 stops the program with an `ArithmeticException`.'],
  scenes: [
    { b: ['You build a quiz app. A player gets 9 out of 10 questions right. The app shows: **0%**.\n\nNo crash. No error message. The formula even looks right: `right / total * 100`.\n\nBy the end of this lesson, you will spot this mistake in two seconds.'],
      n: 'Warm-up from 1.2: name the best type for a phone number, a price, and “is the door locked?” (`String`, `double`, `boolean`). Then let your student guess where the 0 comes from. Do not solve it yet.' },

    { h: 'Print exactly what you mean', ek: ['1.3.A.1', '1.3.B.1', '1.3.B.2'], b: [
      { predict: 'System.out.print("Level ");\nSystem.out.println(4 + 1);\nSystem.out.print("Level ");\nSystem.out.print("4 + 1");', q: 'Four statements. `println` ends its line after printing, `print` does not. How many lines come out, and what is on them?', why: '`println` goes to a new line **after** printing. `print` stays where it is, so the 5 follows right after `Level `. And inside quotation marks nothing is calculated: `"4 + 1"` is text, printed letter by letter.' },
      'A value written directly into the code is a **literal**: `4`, `2.5`, `true`, `"Level "`. A **String literal** is written between double quotation marks.'] },

    { h: 'Draw a cat with one statement', ek: ['1.3.B.3'], b: [
      { side: [[{ table: [['You write', 'It prints'], ['`\\"`', 'a quotation mark'], ['`\\\\`', 'one backslash'], ['`\\n`', 'the start of a new line']] }, 'A plain `"` would end the text right there, so you need another way to print one. A backslash tells Java to read the next character in a different way. The two characters together are called an **escape sequence**.'],
        [{ run: 'System.out.println("cat");', q: 'With these three escape sequences you can print this cat with **one** `println`.', goal: ' /\\_/\\\n( o.o )\n > " <', sol: 'System.out.println(" /\\\\_/\\\\\\n( o.o )\\n > \\" <");', out: ' /\\_/\\\n( o.o )\n > " <', nostep: 1,
        mustnot: [['\\.\\s*print(ln|f)?\\s*\\([^]*\\.\\s*print(ln|f)?\\s*\\(', 'The cat is perfect. Now do it with a single `println`. Use `\\n` for a new line.']], hint: ['Start with the second row. It needs nothing special.', 'Every backslash in the picture is written as `\\\\`.', 'The first row is `" /\\\\_/\\\\"`. Put `\\n` where the next row begins.'], win: 'You used all three escape sequences of this course.' }]] }],
      n: 'The first attempts will not compile. That is part of the fun: ask where the compiler thinks the text ends.' },

    { h: 'Two whole numbers make a whole number', ek: ['1.3.C.1', '1.3.C.2', '1.3.C.3', '1.3.C.6'], b: [
      'An **expression** is a piece of code that has a value: `42`, `7 / 2` or `right * 100`. The value has a type, too, and in a division the type makes a big difference.',
      { viz: 'collapse', q: 'Say the result before you click. Only **one** of the first four agrees with a pocket calculator. The fifth is a surprise.', list: [['7 / 2', '3, not 3.5 and not 4. Both numbers are `int`, so the result is an `int`: the part after the decimal point is thrown away.'], ['7.0 / 2', 'One `double` is enough, and the whole division is done with `double`. This is the calculator’s answer.'], ['1 / 2 + 1 / 2', 'Half a pizza plus half a pizza is no pizza at all. Each division is finished before the `+` starts.'], ['7 / 2 * 2', 'The .5 was gone before the `*` came. It does not come back.'], ['10 / (5 - 5)', 'An `int` cannot be divided by the `int` 0. The program stops with an **`ArithmeticException`**. The compiler did not complain, because grammatically the line is fine.']] },
      { key: '`int` with `int` gives `int`. If at least one of the two is a `double`, the result is a `double`. This is true for `+`, `-`, `*`, `/` and `%`.\n\nAn `int` division (also called **integer division**) cuts off everything after the decimal point. It never rounds: `11 / 4` is 2. And Java prints a `double` with a decimal point, even if it is whole: `6 / 2.0` prints `3.0`.' }] },

    { h: 'What is left over?', ek: ['1.3.C.4'], b: [
      { pairs: [['`20 % 6`', '2'], ['`3 % 8`', '3'], ['`40 % 8`', '0'], ['`1234 % 10`', '4'], ['`1234 / 10`', '123']], eval: 1, q: 'In Java `%` has nothing to do with percent. It gives the **remainder**: 17 cookies for 5 people, 3 for each, 2 are left over. Match.', why: '`40 % 8` is 0, so 40 is divisible by 8. `3 % 8` is 3: nobody gets a whole cookie, all 3 are left. And with 10 you can take a number apart: `% 10` is the last digit, `/ 10` is everything else.' },
      { run: 'int ticket = 29;\nint row = 0;\nint seat = 0;\nHall.light(row, seat);', pre: HALL, pixels: 1, nostep: 1, goal: SEAT, out: SEAT, q: 'A movie theater has 8 seats in every row. Tickets, rows and seats are counted from 0: the first row has tickets 0 to 7, the next one 8 to 15. Which seat belongs to ticket 29? Replace the two zeros with expressions that use `ticket`, so that every ticket finds its seat.', sol: 'int ticket = 29;\nint row = ticket / 8;\nint seat = ticket % 8;\nHall.light(row, seat);',
        also: [39, 32, 5].map(t => [{ 'ticket = 29': 'ticket = ' + t }, 'Right for ticket 29. But for ticket ' + t + ' it must be row ' + Math.floor(t / 8) + ', seat ' + t % 8 + '. Calculate both numbers from `ticket`.']), hint: ['How many full rows of 8 fit into 29? Which operator throws the rest away?', 'And which operator gives you exactly the part that was thrown away?'], win: '`/` finds the row and `%` finds the seat. Try tickets 7, 8 and 39. And backwards: which ticket is the last seat of row 2?' }] },

    { h: 'Who goes first?', ek: ['1.3.C.5'], b: [
      { viz: 'collapse', q: 'Click an operator that is **ready**. Some of them have to wait for others.', list: [['20 - 8 - 3 * 2', 'The second minus had to wait for both of its sides: `20 - 8` on the left and `3 * 2` on the right.'], ['24 / 4 * 2', 'Equal rank, so from left to right. The `*` is not stronger than the `/`.'], ['24 / (4 * 2)', 'Same numbers, same operators. The parentheses change everything.'], ['5 + 17 % 5 * 2', '`%` has the same rank as `*` and `/`. So `17 % 5` first, then `* 2`, and the `+` has to wait for all of it.'], ['10 - 4 + 3', 'Not 3! Plus does not come before minus. They have equal rank, so left to right.']] },
      { key: 'Parentheses first. Then `*`, `/` and `%`. Then `+` and `-`. Between operators of equal rank: from left to right. The official word for this ranking is **precedence**.' },
      { trap: 'In math you may write 2x or 3(x + 1). Java needs the `*` every time: `2 * x` and `3 * (x + 1)`.' }],
      n: 'Ask “Why this one?” at every click. The last expression catches people who read PEMDAS or BEDMAS as a strict list: addition and subtraction have equal rank.' },

    { h: 'One double is enough, if it comes in time', ek: ['1.3.C.2'], b: [
      { side: [[{ predict: 'System.out.println(1 / 2 * 3.0);\nSystem.out.println(3.0 * 1 / 2);', q: 'In math these are the same. Predict both lines.', why: 'Java looks at one operator at a time. In the first line `1 / 2` is still between two `int` values, so it is 0, and the 3.0 comes too late. In the second line `3.0 * 1` is already a `double` when the division starts.' }],
        [{ sort: ['`int`', '`double`'], eval: 'type', q: 'Which type does the result have?', items: [['`9 % 4`', 0], ['`7 / 2.0`', 1], ['`4.0 * 2`', 1, 'It is 8.0. A `double` that happens to be whole is still a `double`.'], ['`1 + 2 / 3`', 0, '`2 / 3` is 0, and `1 + 0` is still an `int`.'], ['`6 / 3 + 0.5`', 1, 'The division gives the `int` 2. The `+` then makes a `double`.']], why: 'Go through the operators one by one. A `double` spreads from the moment it takes part.' }]] }] },

    { h: 'Fix the app', b: [
      { run: 'int right = 9;\nint total = 10;\nSystem.out.println(right / total * 100 + "%");', q: 'Now you can do it. The app should show `90%`. No decimal point, no new numbers: only change the **order** in the formula.', sol: 'int right = 9;\nint total = 10;\nSystem.out.println(right * 100 / total + "%");', out: '90%',
        also: [[{ 'right = 9': 'right = 1', 'total = 10': 'total = 3' }, 'It shows 90%. But for 1 right answer out of 3 it must show 33%. Calculate with `right` and `total`.'],
          [{ 'right = 9': 'right = 3', 'total = 10': 'total = 3' }, 'It shows 90%. But test your formula with 3 out of 3: `100 / 3` is 33, and times 3 that makes 99%. The division still comes too early.']], hint: ['Work out `right / total` by hand. What is left for the `* 100`?', 'Multiply first, divide last.'], win: 'Multiply first, then divide: `900 / 10`. The old formula calculated `0 * 100`.' },
      { think: 'What does the app show now for 2 out of 3?', a: '66%. `200 / 3` is an `int` division again, and the .666 is cut off. In 1.5 you will learn to round properly.' },
      { trap: '`right / total * 100` looks right, compiles and runs. Nobody warns you. So whenever you see a `/`, ask first: two `int` values?' }] },

    { h: 'How the exam asks it', rest: ['One double is enough, if it comes in time'], b: [
      { ask: 'What is printed when the following statement is executed?', code: 'System.out.println(8 / 3 * 3 + 8 % 3);', t: '1.3', sk: '3.A', look: ['Two whole numbers make a whole number', 'What is left over?', 'Who goes first?'], o: ['8', '10', '6', '2'], why: '`8 / 3` is 2, times 3 is 6. `8 % 3` is 2. Together 8.', no: ['That treats `8 / 3 * 3` as 8. The division has already thrown the rest away.', 'The remainder still has to be added.', 'That comes from going strictly from left to right. The `%` ranks above the `+`.'], v: 'out' },
      { ask: 'What is printed when the following code segment is executed?', code: 'System.out.print("A");\nSystem.out.println("B");\nSystem.out.print("C\\nD");', t: '1.3', sk: '3.A', look: ['Print exactly what you mean', 'Draw a cat with one statement'], o: ['```\nAB\nC\nD', '```\nAB\nCD', '```\nA\nB\nC\nD', '```\nABC\nD'], why: '`print` leaves the B on the same line as the A. `println` then starts a new line, and `\\n` starts another one after the C.', no: ['`\\n` is an escape sequence. It starts a new line between C and D.', '`print` does not start a new line after the A.', '`println` starts a new line after the B.'], v: 'out' },
      { ask: 'A kitchen has `n` eggs and fills boxes that hold 6 eggs each. Which expression gives the number of eggs that do not fill a complete box?', t: '1.3', sk: '2.A', look: ['What is left over?'], o: ['`n % 6`', '`n / 6`', '`6 % n`', '`n - 6`'], why: '`%` gives the remainder, here the eggs left after all full boxes.', no: ['That is the number of full boxes.', 'The number that is divided up belongs on the left of `%`.', 'That takes away only one box.'], v: { same: 1, is: 'n - n / 6 * 6', in: 'int n: 7 13 29 40' } }] }
  ]
});
})();
