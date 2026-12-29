(function () {
/* the treasure lies at (8, 1). ping gives the distance, dig paints the island with the hole */
const ISLAND = `class Island {
    public static double ping(int x, int y) { return Math.sqrt(Math.pow(x - 8, 2) + Math.pow(y - 1, 2)); }
    public static void dig(int x, int y) {
        for (int r = 0; r < 10; r++) {
            String row = "";
            for (int c = 0; c < 10; c++) {
                if (c == x && r == y) { if (x == 8 && y == 1) { row += "Y"; } else { row += "K"; } }
                else if ((c - 5) * (c - 5) + (r - 4) * (r - 4) < 22) { row += "G"; }
                else { row += "B"; }
            }
            System.out.println(row);
        }
    }
}`;
APCSA.lesson('u1-11', {
  topic: '1.11', title: 'From 0 to 1 to anything', full: 'Math Class', mins: 70,
  goal: 'Use the methods of `Math`, and turn `Math.random()` into **any range** you need.',
  art: { code: '(int) (Math.random() * 6) + 1', frag: 1, nonum: 1, cap: 'a die, made from a number between 0 and 1' },
  recap: ['Which values can `Math.random()` return? Can it return 1?', 'Write the expression for a random whole number from 10 to 50. How do you find the factor?', 'Why is `(int) Math.random() * 6` always 0?', 'Which type do `Math.sqrt` and `Math.pow` return?', 'What does `Math.abs(x);` alone on a line do to `x`?'],
  half: 6,
  home: 'Invent a game with a special die, for example with the numbers 5 to 15. Write the expression for one roll, and test it with twenty rolls in the playground.',
  sum: ['`Math.abs(x)`, `Math.pow(base, exponent)`, `Math.sqrt(x)` and `Math.random()` are class methods. `Math` is in `java.lang`, so it needs no import.', '`pow` and `sqrt` always return a `double`. `abs` returns the type that it gets.', '`Math.abs(x);` alone does not change `x`. Store the result or use it: `x = Math.abs(x);`.', '`Math.random()` returns a `double` from 0.0 up to, but not including, 1.0.', 'Whole numbers from low to high: `(int) (Math.random() * (high - low + 1)) + low`. The factor is **how many** numbers there are, the addend is the **smallest** one.', 'A `double` from a up to, but not including, b: `Math.random() * (b - a) + a`.'],
  scenes: [
    { b: ['`Math.random()` gives you a random number. But only from 0 up to just below 1, for example 0.4173.\n\nYou want to roll a die. How do you get from 0.4173 to a number from 1 to 6?'],
      n: 'Warm-up from 1.10: “In `Math.sqrt(49)`, does a class or an object come before the dot?” (A class.) Put a real die on the table.' },

    { h: 'The toolbox', ek: ['1.11.A.1', '1.11.A.2'], b: [
      { table: [['Call', 'What you get'], ['`Math.abs(-7)`', 'the distance from 0: `7`'], ['`Math.pow(2, 3)`', '2 to the power of 3: `8.0`'], ['`Math.sqrt(49)`', 'the square root: `7.0`'], ['`Math.random()`', 'a random number, `0.0` or more and less than `1.0`. All numbers in this range are equally likely.']] }, '`Math` belongs to the package `java.lang`, so you do not import anything. All four are in the Java Quick Reference.',
      { viz: 'collapse', q: 'Which part is ready to be worked out? Click it.', list: [['Math.sqrt(Math.pow(3, 2) + Math.pow(4, 2))', 'From the inside out. By the way: 3, 4 and 5 are the sides of a right triangle.'], ['Math.abs(Math.abs(-2) - 9)', 'The inner `abs` gives 2, and the outer one gets -7.'], ['Math.sqrt(Math.abs(-16)) / 2', 'The root is the `double` 4.0, so this is not an `int` division.']] }] },

    { h: 'Fold a sheet of paper to the Moon', ek: ['1.11.A.2'], b: [
      { viz: 'live', vars: [['int folds', 15, 45, 20]], code: 'double km = Math.pow(2, folds) / 10000000;\nSystem.out.println(km + " km");\nif (km > 8.849) {\n    System.out.println("higher than Mount Everest");\n}\nif (km > 384400) {\n    System.out.println("past the Moon");\n}', q: 'A sheet of paper is 0.1 millimeters thick, so ten million sheets make a stack of 1 km. Every fold doubles the thickness. If you could go on folding, how high would the stack get? Guess first, then look. (The lines with `if` print a message when the stack is high enough. More about `if` in Unit 2.)', goals: [{ t: 'Find the **smallest** number of folds that makes the stack higher than Mount Everest.', at: [27] }, { t: 'And now the smallest number of folds that gets past the Moon, 384,400 km away.', at: [42] }], why: '42 folds. `Math.pow(2, 42)` is more than four trillion. The last fold alone adds more than all the folds before it together.' }],
      n: 'Let your student write down a guess before touching the control. Real paper can be folded only about a dozen times, and that takes a very long sheet.' },

    { h: 'What comes back, and who keeps it?', ek: ['1.11.A.2'], b: [
      { side: [[{ sort: ['`int`', '`double`'], eval: 'type', q: 'Which type does the result have?', items: [['`Math.abs(-5)`', 0, 'An `int` goes in, an `int` comes out.'], ['`Math.abs(-5.0)`', 1], ['`Math.pow(2, 3)`', 1, 'It is 8.0.'], ['`Math.sqrt(49)`', 1, 'It is 7.0, even though the root is whole.'], ['`(int) Math.pow(2, 3)`', 0, 'The cast turns 8.0 into 8.']], why: '`pow` and `sqrt` always return a `double`. So `int side = Math.sqrt(49);` does not compile.' }],
        [{ predict: 'int x = -5;\nMath.abs(x);\nSystem.out.println(x);\nx = Math.abs(x);\nSystem.out.println(x);', q: 'Two lines with the same call. Predict both numbers.', why: 'Line 2 works out 5, and nobody keeps it. A call cannot change the variable that you pass to it. Line 4 stores the result.' }]] }] },

    { h: 'Two pings, one hole', ek: ['1.11.A.2'], b: [
      { side: [[{ run: 'System.out.println(Island.ping(0, 0));', pre: ISLAND, nostep: 1, q: 'A treasure is hidden on an island of 10 by 10 squares. The columns `x` are numbered 0 to 9 from left to right, the rows `y` 0 to 9 from top to bottom. `Island.ping(x, y)` returns the straight-line distance from square (x, y) to the treasure. You may ping two squares.' }],
        [{ run: 'Island.dig(5, 5);', sol: 'Island.dig(8, 1);', pre: ISLAND, pixels: 1, nostep: 1, q: 'You may dig only once. Where is it?', hint: ['`ping` uses `Math.sqrt(Math.pow(a, 2) + Math.pow(b, 2))`: `a` squares across, `b` squares down. So square the number that you got.', 'From (0, 0) you get about 8.06, and squared that is 65. Which two square numbers add up to 65?', '65 = 64 + 1 = 49 + 16. So four squares are left: (8, 1), (1, 8), (7, 4) and (4, 7). Ping the top right corner, (9, 0). Why not (9, 9)?'], win: 'Yellow: you found it. Your phone finds its own place in a similar way, with distances to satellites.' }]] }],
      n: 'This is a puzzle for paper. The student needs the Pythagorean theorem. If it takes too long, give hint 2. A second ping from (9, 9) or (5, 5) does not help: (8, 1) and (1, 8) are equally far away from there. The corners (9, 0) and (0, 9) work.' },

    { h: 'Can it be 0? Can it be 1?', ek: ['1.11.A.2'], b: [
      { run: 'System.out.println(Math.random());\nSystem.out.println(Math.random());\nSystem.out.println(Math.random());', q: 'Run it five times and look at the numbers. What do they all have in common?', nostep: 1 },
      { think: 'So can `Math.random()` return 0? Can it return 1?', a: '0.0 is possible, although you will hardly ever see it. 1.0 is not possible: the number can come very close to 1, but it is always smaller. We write 0.0 ≤ r < 1.0.' },
      { think: 'Out of 100 calls to `Math.random()`, about how many return a number below 0.05?', a: 'About five, because the numbers are spread evenly from 0 to 1. So `Math.random() < 0.05` is `true` with a chance of 5%. On the 2024 exam a bear came to a bird feeder with exactly this chance. You need no cast for that. (More about comparisons in 2.2.)' },
      { trap: '`Math.random(6)` does not compile. `Math.random()` has no parameters. You stretch the number yourself, with `* 6`.' }] },

    { h: 'Stretch, cut, shift', ek: ['1.11.A.3'], b: [
      { viz: 'random', goals: [['A die: 1 to 6', 1, 6], ['Seconds to wait: 10 to 20', 10, 20], ['A temperature: -3 to 3', -3, 3]], q: 'Three steps turn the small range into any range. Move the controls until the picture fits the task.', why: 'You found the pattern: the **factor** is how many different numbers you need, and the **addend** is the smallest one.' },
      { think: 'Back to 0.4173 from the first page. Do the three steps on paper: times 6, cut, plus 1. Which number does the die show?', a: '`0.4173 * 6` is 2.5038. The cast cuts it to 2. Plus 1 is 3. The die shows a 3.' },
      { key: '`(int) (Math.random() * howMany) + smallest`. From low to high there are `high - low + 1` numbers. Count them on your fingers for 1 to 6, and you will never forget the + 1.' }],
      n: 'The middle task is the interesting one: from 10 to 20 there are eleven numbers, not ten. Ask “How many fence posts?” if your student says ten.' },

    { h: 'Read a range in five seconds', ek: ['1.11.A.3'], b: [
      { pairs: [['`(int) (Math.random() * 10)`', '0 to 9'], ['`(int) (Math.random() * 10) + 1`', '1 to 10'], ['`(int) (Math.random() * 5) + 10`', '10 to 14'], ['`(int) (Math.random() * 41) + 10`', '10 to 50'], ['`(int) Math.random() * 10`', 'always 0']], eval: 'range', q: 'Which values can each expression have?', why: 'Smallest value: the addend. Largest value: addend plus factor minus 1. In the last one the cast grabs only `Math.random()`, before anything is multiplied. So it cuts to 0 every time.' },
      'On the exam two words describe the ends of a range. **Inclusive**: the end itself belongs to it. **Exclusive**: it does not. “From 10, inclusive, to 20, exclusive” means 10 to 19. These are ten numbers: `(int) (Math.random() * 10) + 10`.',
      { think: 'In 1999 researchers read the published shuffling code of an online poker firm. In Java the line for choosing one of 52 cards would look like this: `(int) (Math.random() * 51) + 1`. What did they notice?', a: 'The numbers go from 1 to 51. The 52 never comes. The firm had published its code to prove that the game was fair.' },
      { exam: 'On the 2024 exam a free-response question needed a random whole number from 10 to 50. Only about a third of the answers had it right. Many used 40 or 50 as the factor instead of 41.' }] },

    { h: 'One die for everything', ek: ['1.11.A.3'], b: [
      { run: '// Returns a random whole number from low to high, both included.\n// Precondition: low <= high\npublic static int roll(int low, int high) {\n    return 0;\n}', q: 'Write the method once, and use it for every game. The tests roll 3000 times and look at the smallest and the largest number.',
        tests: [['roll(1, 6)', 'int a = 999; int b = -999; for (int i = 0; i < 3000; i++) { int r = roll(1, 6); if (r < a) { a = r; } if (r > b) { b = r; } } System.out.println(a + " to " + b);'], ['roll(10, 20)', 'int a = 999; int b = -999; for (int i = 0; i < 3000; i++) { int r = roll(10, 20); if (r < a) { a = r; } if (r > b) { b = r; } } System.out.println(a + " to " + b);'], ['roll(-3, 3)', 'int a = 999; int b = -999; for (int i = 0; i < 3000; i++) { int r = roll(-3, 3); if (r < a) { a = r; } if (r > b) { b = r; } } System.out.println(a + " to " + b);'], ['roll(7, 7)', 'int a = 999; int b = -999; for (int i = 0; i < 100; i++) { int r = roll(7, 7); if (r < a) { a = r; } if (r > b) { b = r; } } System.out.println(a + " to " + b);']],
        sol: '// Returns a random whole number from low to high, both included.\n// Precondition: low <= high\npublic static int roll(int low, int high) {\n    return (int) (Math.random() * (high - low + 1)) + low;\n}', hint: ['How many numbers are there from `low` to `high`? For 1 to 6 there are six.', 'The factor is `(high - low + 1)`. Mind the parentheses.', 'The cast needs parentheses around the whole product: `(int) (Math.random() * ...)`.', 'Does only the test from -3 to 3 fail? Then `low` is inside the cast. The cast cuts toward 0: -2.7 becomes -2, so -3 almost never comes. Add `low` after the cast.'], win: 'The free-response section of 2024 needed exactly this pattern, and so did the one of 2025. You may also see `(int) (Math.random() * 41 + 10)`. With the addend inside the cast it works, too, as long as no number is negative.' },
      { think: 'A board game uses two dice: `roll(1, 6) + roll(1, 6)`. Would `roll(2, 12)` be the same?', a: 'Both give numbers from 2 to 12. But with two dice there are six ways to get 7 and only one way to get 2. `roll(2, 12)` gives all eleven numbers equally often. The game would feel different.' }] },

    { h: 'Random numbers with a decimal point', ek: ['1.11.A.3'], b: [
      { fill: 'double temperature = Math.random() * «25|25.0» + «15|15.0»;', q: 'A game picks a temperature from 15.0 up to, but not including, 40.0 degrees. Fill in the numbers.', why: 'Without the cast there is nothing to count. The factor is the **width** of the range, 40 - 15, and the addend is again the smallest value.' },
      { cmp: [{ h: 'Whole numbers 5 to 20', code: '(int) (Math.random() * 16) + 5', frag: 1, p: '16 different values. 20 is possible.' }, { h: 'Any number from 5.0 up to 20.0', code: 'Math.random() * 15 + 5', frag: 1, p: 'A range that is 15 wide. 20.0 is not possible.' }] }] },

    { h: 'How the exam asks it', rest: ['Random numbers with a decimal point'], b: [
      { ask: 'Which of the following statements assigns to `n` a random integer from 20 to 30, inclusive?', t: '1.11', sk: '2.C', look: ['Stretch, cut, shift', 'Read a range in five seconds'], o: ['`int n = (int) (Math.random() * 11) + 20;`', '`int n = (int) (Math.random() * 10) + 20;`', '`int n = (int) (Math.random() * 30) + 20;`', '`int n = (int) (Math.random() * 20) + 11;`'], why: 'There are 30 - 20 + 1 = 11 numbers, and the smallest one is 20.', no: ['Ten numbers, 20 to 29. The 30 is missing.', '30 is the largest number, not how many there are. This gives 20 to 49.', 'Factor and addend have changed places. This gives 11 to 30.'], v: { rnd: '20 30 11' } },
      { ask: 'Which of the following describes all possible values of the expression `(int) (Math.random() * 4) * 5`?', t: '1.11', sk: '3.C', look: ['Read a range in five seconds', 'Can it be 0? Can it be 1?'], o: ['0, 5, 10 and 15', '0, 5, 10, 15 and 20', '5, 10, 15 and 20', 'every integer from 0 to 19'], why: 'The cast gives 0, 1, 2 or 3. After that comes the `* 5`.', no: ['For 20 the cast would have to give 4, but `Math.random() * 4` is always less than 4.', 'The smallest value of the cast is 0, and 0 times 5 is 0.', 'The multiplication by 5 comes after the cast, so only multiples of 5 are possible.'], v: { rnd: ['0 15 4', '0 20 5', '5 20 4', '0 19 20'], is: '(int) (Math.random() * 4) * 5' } },
      { ask: 'What is printed when the following statement is executed?', code: 'System.out.println(Math.pow(Math.sqrt(9), 2) + Math.abs(2 - 5));', t: '1.11', sk: '3.C', look: ['The toolbox', 'What comes back, and who keeps it?'], o: ['12.0', '12', '6.0', '9.0'], why: '`Math.sqrt(9)` is 3.0, squared 9.0. `Math.abs(-3)` is 3. The sum of a `double` and an `int` is the `double` 12.0.', no: ['`pow` and `sqrt` return a `double`, so the sum is a `double` as well.', '`abs` makes the -3 positive. It is added, not subtracted.', 'The 2 in `pow` is an exponent: 3.0 * 3.0, not 3.0 * 2.'], v: 'out' }] }
  ]
});
})();
