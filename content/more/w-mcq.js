(function () {
APCSA.lesson('w-mcq', {
  topic: 'Section I', title: 'How to do 42 questions in 90 minutes', mins: 60,
  goal: 'Have a plan for every type of multiple-choice question, and a plan for the clock.',
  art: { table: [['Question', 'Minutes used'], ['14', '28'], ['28', '56'], ['42', '84'], ['marked ones', '90']] },
  recap: ['Where should you be after 28 minutes and after 56 minutes?', 'What do you read first: the code or the question?', 'How do you count the passes of a loop without writing all of them down?', 'Which test values do you use for "Which of the following is equivalent"?', 'Why do you never leave a question empty?'],
  home: 'Write the checkpoints on a card: question 14 after 28 minutes, 28 after 56, 42 after 84. The next session is Section I of a complete mock exam. Put the card next to the screen.',
  scenes: [
    { b: ['You know the topics. Now it is about **working**: reading fast, checking cheaply, and not getting stuck.\n\nSection I is 55 percent of your score.'], n: 'Do this before mock exam 1. The scenes can be done alone.' },

    { h: 'Three times fourteen', b: [
      { table: [['Checkpoint', 'You should be at'], ['28 minutes', 'question 14'], ['56 minutes', 'question 28'], ['84 minutes', 'question 42'], ['last 6 minutes', 'the questions you marked']] },
      'That is 2 minutes for each question. Short ones take 45 seconds, and they pay for the long traces.',
      { think: 'You are at question 9 after 28 minutes. What do you do?', a: 'Do not hurry through everything. Mark long traces, guess, and move on. The easy questions behind them are worth exactly as much, and you have not seen them yet.' },
      { key: 'Three minutes on one question and no answer in sight: choose the best guess, mark it, go on. Bluebook has a button for that, and so do the mock exams here.' }] },

    { h: 'Read the last line first', b: [
      { pairs: [['"What is printed …"', 'trace on paper, exactly'], ['"How many times …"', 'count passes, ignore the values'], ['"Which can replace /* missing code */ …"', 'try one small example on every option'], ['"Which best describes …"', 'run it with two small inputs'], ['"does not work as intended"', 'test the first, the last, the empty and the equal case']], q: 'The question at the end tells you how to read the code. Match them.', why: 'Reading 20 lines of code without knowing why costs a minute. Read the question first, then the code.' }] },

    { h: 'Trace on paper', b: [
      { side: [[{ code: `int a = 12;
int b = 0;
while (a > 0) {
    if (a % 3 == 0) {
        a -= 5;
    } else {
        a -= 2;
        b += a;
    }
}
System.out.println(a + " " + b);`, plain: 1 }], [{ viz: 'filltable', q: 'One row for each pass. Write the values at the **end** of the pass.', head: ['pass', 'a', 'b'], rows: [['1', '«7»', '«0»'], ['2', '«5»', '«5»'], ['3', '«3»', '«8»'], ['4', '«-2»', '«8»']], ck: `int a = 12;
int b = 0;
while (a > 0) {
    if (a % 3 == 0) {
        a -= 5;
    } else {
        a -= 2;
        b += a;
    }
    System.out.println(a);
    System.out.println(b);
}` }]] },
      { trap: 'Tracing in your head works until the third variable. You get scratch paper in the exam. Use it from question 1 on.' }] },

    { h: 'Count the passes', b: [
      'For `for (int i = first; i <= last; i += step)` the number of passes is `(last - first) / step + 1`, with integer division. If `first` is already greater than `last`, there are 0 passes.',
      { fill: `for (int i = 4; i <= 25; i += 3)     // «8» passes
for (int i = 0; i < 12; i++)         // «12» passes
for (int i = 10; i > 0; i -= 4)      // «3» passes`, frag: 1, q: 'How many passes?', why: '(25 - 4) / 3 + 1 is 8. From 0 to 11 there are 12. 10, 6 and 2 are 3.' },
      { ask: 'Consider the following code segment. How many times is `*` printed?', t: '2.12', sk: '4.A', code: `for (int i = 0; i < 6; i++) {
    for (int j = i; j < 6; j += 2) {
        System.out.print("*");
    }
}`, o: ['12', '21', '18', '9'], why: 'For `i` from 0 to 5 the inner loop has 3, 3, 2, 2, 1 and 1 passes.', no: ['`j` grows by 2, not by 1.', 'The inner loop starts at `i`, so it gets shorter.', 'Check `i` equal to 1: `j` is 1, 3 and 5.'], v: { count: '*' } }] },

    { h: 'One small example', b: [
      'For missing code, choose the **smallest** example that is not special, and run every option on it. Two options usually die at once.',
      { ask: 'The method should return the index of the smallest element. Which of the following can be used to replace /* missing code */ so that the method works as intended?', t: '4.5', sk: '2.B', code: `public static int smallestAt(int[] a) {
    int k = 0;
    for (int i = 1; i < a.length; i++) {
        /* missing code */
    }
    return k;
}`, o: ['```\nif (a[i] < a[k]) {\n    k = i;\n}', '```\nif (a[i] < k) {\n    k = i;\n}', '```\nif (a[i] < a[k]) {\n    k = a[i];\n}', '```\nif (i < a[k]) {\n    k = i;\n}'], why: 'Try `{5, 2, 9}`. The answer must be 1. `k` holds an **index**, so compare `a[i]` with `a[k]` and store `i`.', no: ['This compares an element with an index. For `{5, 2, 9}` it returns 0.', 'This stores the value 2 instead of the index 1.', 'This compares an index with an element. For `{5, 2, 9}` it still happens to return 1, so test a second example such as `{1, 5, 0}`.'], v: { x: '1 2', w: 'System.out.print(smallestAt(new int[] {5, 2, 9}) + " " + smallestAt(new int[] {1, 5, 0}));' } },
      { key: 'If two options survive, look at how they differ, and build an example for exactly this difference.' }] },

    { h: 'Test the edges', b: [
      { ask: 'Assume that `x` is an `int` variable. Which of the following is equivalent to `!(x >= 5 && x != 8)`?', t: '2.6', sk: '2.A', o: ['`x < 5 || x == 8`', '`x < 5 && x == 8`', '`x <= 5 || x == 8`', '`x < 5 || x != 8`'], why: 'Test the values at the edges: 4, 5, 8 and 9. The original is true for 4 and 8 only.', no: ['No number is less than 5 and equal to 8.', 'For 5, the original expression is `false`.', 'For 9, the original expression is `false`.'], v: { eq: '!(x >= 5 && x != 8)', vars: ['x'], vals: ['3', '4', '5', '6', '7', '8', '9'], ty: 'int' } },
      'With numbers in a condition, test the number itself, one less, and one more. This is faster and safer than thinking about De Morgan under pressure.'] },

    { h: 'Two inputs tell the story', b: [
      { ask: 'Consider the following method. Which of the following best describes what it returns?', t: '2.10', sk: '4.A', code: `public static boolean mystery(String s) {
    for (int i = 0; i < s.length() - 1; i++) {
        String a = s.substring(i, i + 1);
        String b = s.substring(i + 1, i + 2);
        if (a.compareTo(b) > 0) {
            return false;
        }
    }
    return true;
}`, o: ['`true` if the letters of `s` are in alphabetical order', '`true` if `s` has no letter twice', '`true` if the first letter comes before the last one', '`true` if `s` reads the same in both directions'], why: 'Try "ace" (`true`) and "cab" (`false`). Then try "aab": it returns `true`, so equal neighbors are allowed.', no: ['"aab" has a letter twice, and the result is `true`.', '"acb" gives `false`, although a comes before b.', '"aba" gives `false`.'], v: { same: ['up(s)', 'num(s) == 0', 's.length() < 2 || s.substring(0, 1).compareTo(s.substring(s.length() - 1)) < 0', 'rev(s).equals(s)'], is: 'mystery(s)', in: 'String s: "abc" "acb" "aab" "cba" "aba" "bbb" "a" "abdc"', help: 'static boolean up(String s) { String z = "abcdefghijklmnopqrstuvwxyz"; int last = 0; for (int i = 0; i < s.length(); i++) { int k = z.indexOf(s.substring(i, i + 1)); if (k < last) { return false; } last = k; } return true; } static int num(String s) { int n = 0; for (int i = 0; i < s.length(); i++) { for (int j = i + 1; j < s.length(); j++) { if (s.substring(i, i + 1).equals(s.substring(j, j + 1))) { n++; } } } return n; } static String rev(String s) { return s.length() == 0 ? s : rev(s.substring(1)) + s.substring(0, 1); }' } },
      { exam: 'Do not choose the description that sounds best. Choose the only one that fits both of your inputs.' }] },

    { h: 'Cross out what cannot compile', b: [
      { sort: ['Possible', 'Cross it out'], q: '`list` is an `ArrayList<String>`, and `n` is an `int`. In a question about missing code, which options can you cross out at once?', items: [['`list.get(n).length()`', 0], ['`list[n].length()`', 1, 'Square brackets are for arrays.'], ['`list.length()`', 1, 'A list has `size()`.'], ['`list.set(n, "x")`', 0], ['`list.get(n) = "x"`', 1, 'A call cannot stand on the left side.'], ['`"x".equals(list.get(n))`', 0]], why: 'Two or three seconds for each option. What cannot compile cannot be the answer, unless the question asks for it.' }] },

    { h: 'Never leave a gap', b: [
      { table: [['', 'Points'], ['right answer', '1'], ['wrong answer', '0'], ['no answer', '0']] },
      'A wrong answer costs nothing. With one option crossed out, a guess is right in one of three cases. With two crossed out, it is every second time.',
      { key: 'When 5 minutes are left: stop calculating, and give every open question an answer. Then go back to the marked ones.' }] }
  ]
});
})();
