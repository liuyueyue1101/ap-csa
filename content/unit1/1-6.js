APCSA.lesson('u1-6', {
  topic: '1.6', title: 'Read, change, write back', full: 'Compound Assignment Operators', mins: 40,
  goal: 'Use the short forms `+=`, `-=`, `*=`, `/=`, `%=`, `++` and `--` without having to think about them.',
  art: { code: 'int score = 90;\nscore =+ 10;', cap: 'It compiles. The score is now 10.' },
  recap: ['Write `x *= y + 2;` in its long form.', 'What is `n` after `int n = 9; n /= 2;`?', 'What is the difference between `score += 10;` and `score =+ 10;`?', 'Name three ways to add 1 to `n`.'],
  home: 'A puzzle: start with `int n = 7;` and end with 100. Use only `+=`, `-=`, `*=`, `/=`, `%=`, `++` and `--`, and only the numbers 1 to 9. How few statements do you need? (Three are possible.)',
  sum: ['`x += 5;` means `x = x + 5;`. The same pattern works for `-=`, `*=`, `/=` and `%=`.', 'The whole right side is worked out first: `x *= y + 2;` means `x = x * (y + 2);`.', '`x++;` adds 1 (**increment**) and `x--;` subtracts 1 (**decrement**).', '`/=` with two `int` values is still an `int` division.', '`=+` is a typo that compiles. It throws the old value away.'],
  scenes: [
    { b: ['A player has 90 points and wins 10 more. The programmer types `score =+ 10;`.\n\nIt compiles. It runs. And now the player has 10 points.'],
      n: 'Warm-up from 1.4: “Which side of = comes first?” (The right side.) And from 1.5: “What is `(int) 9.99`?” (9. A cast cuts, it never rounds.) Let your student guess what is wrong on this page. The answer comes near the end of the lesson.' },

    { h: 'Five short forms', ek: ['1.6.A.1'], b: [
      { step: 'int score = 90;\nscore += 10;\nscore *= 2;\nscore -= 50;\nscore /= 4;\nscore %= 10;\nSystem.out.println(score);', q: 'Step through it. Stop and think at every line that asks you a question.', quiz: [{ line: 3, v: 'score' }, { line: 5, v: 'score', q: 'Careful: what will `score` be after this line?' }, { line: 6, v: 'score' }] },
      'Lines 2 to 6 all do the same thing: they **read** the old value, **change** it, and **write** the result back. `score += 10;` is short for `score = score + 10;`. The other four work the same way.'] },

    { h: 'Looking is not changing', ek: ['1.6.A.1'], b: [
      { predict: 'int gems = 4;\nSystem.out.println(gems + 10);\ngems += 10;\nSystem.out.println(gems - 1);\nSystem.out.println(gems);', q: 'Predict all three numbers.', why: 'Lines 2 and 4 only calculate and print. The box `gems` stays as it is. Only an assignment, a short form, `++` or `--` writes into a variable.' },
      { trap: '`gems + 10;` as a statement of its own does not even compile. Java asks: and what should I do with the result?' }] },

    { h: 'What comes first?', ek: ['1.6.A.1'], b: [
      { side: [[{ predict: 'int a = 3;\nint b = 4;\na *= b + 2;\nSystem.out.println(a);', q: '18 or 14? Decide before you check.', why: 'First the right side: `b + 2` is 6. Only then `a = a * 6`. The long form needs parentheses.' }],
        [{ fill: 'x = x * «(y + 2)|(2 + y)»;\ntotal = «total - 3»;\npart = «part / (2 * y)|part / (y * 2)»;', pre: 'int x = 1; int y = 2; int total = 3; int part = 4;', q: 'Write the long form of\n\n`x *= y + 2;`\n\n`total -= 3;`\n\n`part /= 2 * y;`', why: 'Everything on the right of the short form goes into parentheses in the long form.' }]] }] },

    { h: 'One more, one less', ek: ['1.6.A.2'], b: [
      { predict: 'int level = 1;\nint lives = 3;\nlevel++;\nlevel++;\nlives--;\nlevel += level;\nSystem.out.println(level + " " + lives);', q: '`++` adds 1 (**increment**), `--` subtracts 1 (**decrement**). What is printed?', why: '`level` goes from 1 to 2 to 3. Then `level += level` adds 3 to 3. One life is gone.' },
      { exam: 'In this course and on the exam, `x++` and `x--` are never part of a larger expression such as `y = x++ + 1`. Good programmers avoid that anyway.' }] },

    { h: 'Open the safe', ek: ['1.6.A.1'], b: [
      { order: ['int x = 7;', 'x /= 2;', 'x += 6;', 'x *= 5;', 'x -= 3;', 'System.out.println(x);'], q: 'A safe shows 7. It opens when it shows 42. It has four buttons, and you have to press each of them exactly once. Find the order.', why: '7, 3, 9, 45, 42. The trick is the first button: `7 / 2` loses a half, and here the lost half is the key. No other order opens the safe.' }],
      n: 'Paper helps. Let your student write down the value after every button. A useful start: which last step can lead to 42?' },

    { h: 'The mind reader', ek: ['1.6.A.1'], b: [
      { viz: 'live', vars: [['int secret', 1, 40, 8]], code: 'int n = secret;\nn += 5;\nn /= 2;\nn *= 2;\nn -= secret;\nSystem.out.println(n);', q: 'A magic trick: whatever number you think of, the program should always print 5. This version is broken.', goals: [{ t: 'Find a secret number for which the trick works.', out: '5' }], why: 'It works for odd numbers only. With an even number, `n + 5` is odd, and `/= 2` throws a half away. The `*= 2` cannot bring it back.' },
      { think: 'Swap two lines that are next to each other, and the trick works for every number. Which two?', a: 'Lines 3 and 4. If you double first and halve afterwards, nothing gets lost.' }] },

    { h: 'Where did the 90 points go?', b: [
      { bug: 'int score = 90;\nint bonus = 10;\nscore =+ bonus;\nscore++;\nSystem.out.println(score);', line: 3, q: 'This should print 101, but it prints 11. Click the guilty line.', why: 'Java reads `score = +bonus`. That is a normal assignment of “plus 10”, and the old value is gone. The operator is `+=`: first the plus, then the equal sign.', clue: 'Work out `score` after each line. Where does it get too small?', fix: 'int score = 90;\nint bonus = 10;\nscore += bonus;\nscore++;\nSystem.out.println(score);' },
      { trap: '`=+` and `=-` compile, so no message warns you. That makes this small typo a logic error.' },
      'If you mix up the two signs, you are in good company. In the early days of the language C, `+=` was really written `=+`. Dennis Ritchie, who made C, called that a mistake, and in 1976 it was corrected.'] },

    { h: 'How the exam asks it', rest: ['Looking is not changing', 'Where did the 90 points go?'], b: [
      { ask: 'What is printed when the following code segment is executed?', code: 'int k = 8;\nk += 4;\nk /= 5;\nk *= 3 + 1;\nSystem.out.println(k);', t: '1.6', sk: '3.A', look: ['What comes first?', 'Five short forms'], o: ['8', '7', '9', '4'], why: '`k` is 12, then `12 / 5` gives 2, then `2 * (3 + 1)` gives 8.', no: ['That reads the last step as `k * 3 + 1`. The right side is worked out first.', 'That keeps 2.4 from the division. `int` divided by `int` gives 2.', '`*=` multiplies the old value. It does not replace it with 3 + 1.'], v: 'out' },
      { ask: 'Which of the following statements has the same effect as `total -= a - b;`?', t: '1.6', sk: '3.A', look: ['What comes first?'], o: ['`total = total - (a - b);`', '`total = total - a - b;`', '`total = a - b - total;`', '`total = a - b;`'], why: 'The right side `a - b` is worked out first. Then the result is subtracted from `total`.', no: ['Without the parentheses `b` is subtracted, too. It has to be added back.', 'The order of a subtraction matters. The old value of `total` comes first.', 'The old value of `total` is missing.'], v: { same: ['t - (a - b)', 't - a - b', 'a - b - t', 'a - b'], is: 'f(t, a, b)', help: 'static int f(int total, int a, int b) { total -= a - b; return total; }', in: 'int t: 10 25; int a: 7 2; int b: 3 9' } },
      { ask: 'The following code segment prints 1. Which of the following can be the missing value?', code: 'int n = /* missing value */;\nn %= 4;\nn++;\nn /= 4;\nSystem.out.println(n);', t: '1.6', sk: '3.A', look: ['Five short forms', 'One more, one less', 'u1-3/5 What is left over?'], o: ['11', '4', '12', '14'], why: '`11 % 4` is 3, plus 1 is 4, and `4 / 4` is 1. With any other remainder the segment prints 0.', no: ['`4 % 4` is 0, plus 1 is 1, and `1 / 4` is 0.', '`12 % 4` is 0, plus 1 is 1, and `1 / 4` is 0.', '`14 % 4` is 2, plus 1 is 3, and `3 / 4` is 0.'], v: { x: '1' } }] }
  ]
});
