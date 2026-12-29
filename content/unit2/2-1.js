(function () {
/* Langton's ant: right on a light square, left on a dark one; change the color; one step. JS paints the cover, Java the student's walks */
const ant = steps => {
  const g = Array.from({ length: 78 }, () => Array(78).fill(' ')); let x = 44, y = 36, dx = 0, dy = -1;
  for (let i = 0; i < steps; i++) { const t = dx, dark = g[y][x] === 'K'; if (dark) { dx = dy; dy = -t; } else { dx = -dy; dy = t; } g[y][x] = dark ? ' ' : 'K'; x += dx; y += dy; }
  g[y][x] = 'R'; return g.map(r => r.join('')).join('\n');
};
const ANT = `class Ant {
    public static void walk(int steps) {
        boolean[][] dark = new boolean[78][78]; int x = 44; int y = 36; int dx = 0; int dy = -1;
        for (int i = 0; i < steps && x >= 0; i++) {
            int t = dx;
            if (dark[y][x]) { dx = dy; dy = -t; } else { dx = -dy; dy = t; }
            dark[y][x] = !dark[y][x];
            x += dx; y += dy;
        }
        int top = 0; int left = 0; int size = 78; if (steps < 1000) { top = 24; left = 30; size = 30; }
        for (int r = top; r < top + size; r++) {
            String row = "";
            for (int c = left; c < left + size; c++) { if (r == y && c == x) { row += "R"; } else if (dark[r][c]) { row += "K"; } else { row += "."; } }
            System.out.println(row);
        }
    }
}`;
APCSA.lesson('u2-1', {
  topic: '2.1', title: 'One plan for every room', full: 'Algorithms with Selection and Repetition', mins: 60,
  goal: 'Build algorithms from three blocks, **sequencing**, **selection** and **repetition**, so that one plan fits many situations.',
  art: { pixels: ant(11000), cap: 'Eleven thousand steps of an ant that knows two rules' },
  recap: ['From which three building blocks can you build every algorithm?', 'What is the difference between “If the glass is empty, fill it” and “Fill it until it is full”?', '“Repeat until n is above 100.” Which condition do you write after `while`?', 'Why is one successful test not enough for a program with a decision?'],
  home: 'Write a plan for crossing a street, for a robot that has never seen one. You may use “if”, “repeat until” and single steps. Then let somebody follow it word by word, in your living room.',
  sum: ['An algorithm is built from three blocks. **Sequencing**: one step after the other. **Selection**: a decision, true or false. **Repetition**: the same steps again, until the goal is reached.', '`if` asks once and goes on. `while` asks again after every pass.', 'With selection and repetition one program can solve many cases, even cases that you do not know yet.', 'The order of the blocks matters. The same steps in a different order can give a different result.', '“Repeat **until** n is above 100” becomes `while (n <= 100)`. Java wants to know when to go **on**.'],
  scenes: [
    { b: ['An ant walks over white paper and follows two rules. On a white square it turns right, on a black one it turns left. Then it changes the color of its square and goes one step forward.\n\nFor ten thousand steps it makes a mess. Then, suddenly, it begins to build a straight road, and it never stops again.\n\nNobody told it to.'],
      n: 'Warm-up from 1.15: “What is `"tiger".substring(1, 3)`?” (`ig`.) The ant was invented by Chris Langton in 1986. It comes back near the end of the lesson.' },

    { h: 'One program, three rooms', ek: ['2.1.A.1', '2.1.A.2', '2.1.A.3', '2.1.A.4'], b: [
      'In `while (…) { … }` and in `if (…) { … }` the question in the parentheses is called the **condition**. `while` repeats the steps in its braces **as long as** the condition is true. `if` does them **once**, and only if the condition is true.\n\nThe robot from 1.1 still knows `bot.forward()`, `bot.turnLeft()` and `bot.turnRight()`. Now it can answer questions, too.',
      { table: [['You write', 'What it means'], ['`bot.atGoal()`', 'true if the robot is at the flag'], ['`bot.wallAhead()`', 'true if there is a wall directly in front of the robot'], ['`!`', 'not. So `!bot.atGoal()` is true if the robot is **not** at the flag.']] },
      { viz: 'robot', q: 'This program works in the first room. Look at maps 2 and 3, then add a **decision** so that the same program works in all three rooms.',
        maps: [['########', '#>....G#', '########'], ['######', '#>...#', '####.#', '####G#', '######'], ['########', '#>.....#', '######.#', '#..G##.#', '#.####.#', '#......#', '########']],
        run: 'while (!bot.atGoal()) {\n    bot.forward();\n}', sol: 'while (!bot.atGoal()) {\n    if (bot.wallAhead()) {\n        bot.turnRight();\n    }\n    bot.forward();\n}',
        hint: ['`!bot.atGoal()` means: not at the flag yet. That part is fine.', 'What should the robot do when there is a wall in front of it? Ask with `if (bot.wallAhead()) { ... }`, and turn with `bot.turnRight();`.', 'First look, then move: the `if` comes before `bot.forward();`.'], why: 'Five moves, five moves, eighteen moves, and always the same six lines. The program does not know the room. It **asks**.' }],
      n: 'Let your student first solve map 2 in their head, with single commands. Then ask: “And if you do not know the map?” That question is the reason for selection and repetition.' },

    { h: 'Three building blocks', ek: ['2.1.A.1', '2.1.A.2', '2.1.A.3', '2.1.A.4'], b: [
      { side: [[{ viz: 'flow', steps: [{ loop: 'Not at the flag?', body: [{ if: 'Wall ahead?', yes: ['Turn right'], no: [] }, 'Drive forward'] }, 'Done'], label: 'Diagram: while not at the flag, if there is a wall ahead turn right, then drive forward. At the flag: done' }, '- **Sequencing**: one step after the other.\n- **Selection**: a question with the answer true or false decides what happens.\n- **Repetition**: steps are done again and again, until the goal is reached.'],
        [{ sort: ['Selection', 'Repetition'], q: 'Decided once, or done again and again?', items: [['“If the tire is soft, pump it up.”', 0], ['“Pump until the tire is hard.”', 1], ['“Unless the light is green, stop.”', 0, 'One question, one answer.'], ['“Do 20 push-ups.”', 1, 'The same step, twenty times.'], ['“Knock. If nobody opens, knock one more time.”', 0, 'One extra knock at most. Nothing leads back to the question.'], ['“Knock until somebody opens.”', 1]], why: 'Repetition needs a way **back** to the question. Without it, it is only a decision.' }]] },
      'These blocks change lives. Until 2003 about 30,000 students a year in New York ended up at high schools that were not on their lists. Then a new algorithm took over, and the number fell by 90 percent. Its main idea: **repeat** these steps until nobody applies anymore. Every student without a place applies to the next school on the list. **If** a school has too many students, it keeps the best and sends the others away.'] },

    { h: 'Ask once, or ask again?', ek: ['2.1.A.3', '2.1.A.4'], b: [
      { viz: 'robot', q: 'This robot turns left at walls. It reaches the flag on map 1 and crashes on map 2. Run both. Then fix the program by changing **one single word**.', maps: [['######', '#...G#', '#....#', '#>...#', '######'], ['######', '#G...#', '#....#', '#...<#', '######']],
        run: 'while (!bot.atGoal()) {\n    if (bot.wallAhead()) {\n        bot.turnLeft();\n    }\n    bot.forward();\n}', sol: 'while (!bot.atGoal()) {\n    while (bot.wallAhead()) {\n        bot.turnLeft();\n    }\n    bot.forward();\n}', must: [['^\\s*while\\s*\\(\\s*!\\s*bot\\.atGoal\\(\\)\\s*\\)\\s*\\{\\s*while\\s*\\(\\s*bot\\.wallAhead\\(\\)\\s*\\)\\s*\\{\\s*bot\\.turnLeft\\(\\);\\s*\\}\\s*bot\\.forward\\(\\);\\s*\\}\\s*$', 'It works. But you can do it by changing one single word of the program.']],
        hint: ['Stand in the corner of map 2. You turn left once. What is in front of you now?', 'One turn is not enough in that corner. The robot has to ask **again** after turning.'], why: '`if` asks once and goes on, even if there is another wall. `while` comes back to the question after every turn.' }] },

    { h: 'Same steps, different order', ek: ['2.1.A.5'], b: [
      { viz: 'robot', q: 'This program first moves and then looks. On map 1 that works well. Before you run it on map 2: what will happen there? Then fix it without adding or removing a line.', maps: [['######', '#G...#', '#....#', '#...<#', '######'], ['######', '#...G#', '#.##.#', '#<...#', '######']],
        run: 'while (!bot.atGoal()) {\n    bot.forward();\n    while (bot.wallAhead()) {\n        bot.turnRight();\n    }\n}', sol: 'while (!bot.atGoal()) {\n    while (bot.wallAhead()) {\n        bot.turnRight();\n    }\n    bot.forward();\n}', hint: ['On map 2 the robot starts with its nose at the wall.', 'Look first, then move.'], why: 'Both orders use the same steps. The order decides what happens in the very first pass. And one successful test, on map 1, had proved very little.' },
      { think: 'A jacket costs 50 dollars. You have a coupon for 5 dollars, and today everything is 10% off. In which order would you like the shop to calculate?', a: 'First the 10%: 45 dollars, then the coupon: **40 dollars**. The other way around it is 45, and then 40.50. The same two steps, half a dollar apart.' }] },

    { h: 'When to go on, when to stop', ek: ['2.1.A.4'], b: [
      'Three signs that you need here: `<=` means “less than or equal to”, `>=` means “greater than or equal to”, and `!=` means “is not equal to”.',
      { pairs: [['Repeat **until** `n` is above 100', '`while (n <= 100)`'], ['Repeat **as long as** `n` is above 100', '`while (n > 100)`'], ['Repeat **until** `n` is 100', '`while (n != 100)`'], ['Repeat **until** `n` is below 100', '`while (n >= 100)`']], q: 'People like to say when to stop. Java wants to know when to go on. Match.', why: '“Until” names the end. The condition after `while` is the exact opposite of it: the loop goes on while the end is **not** reached.' },
      { trap: 'Do not copy what comes after “until” into the condition. Write its opposite. “Repeat until n is above 100” with `while (n > 100)` does the opposite of what you want.' }] },

    { h: 'Be the ant', ek: ['2.1.A.2', '2.1.A.5'], b: [
      { side: [['Take graph paper and a pencil. All squares are white. The ant starts in the middle and looks to the top of the page.\n\n1. White square? Turn right. Black square? Turn left.\n2. Change the color of this square.\n3. Go one step forward.\n4. Start again with 1.\n\nDo eight steps by hand.', { think: 'Which of the three building blocks do you find in these rules?', a: 'All three. The two rules in line 1 are a selection, lines 1 to 3 are a sequence, and line 4 makes it a repetition. If you only swapped lines 1 and 2, you would get a different ant.' }],
        [{ run: 'Ant.walk(8);', pre: ANT, pixels: 1, nostep: 1, q: 'Compare your eight steps with Java. The red square is the ant. Then try 100, 1000 and 10000 steps. The road from the first page is not there yet. How many steps do you need to see it?' }]] },
      { think: 'Which of the rules says “build a road”?', a: 'None of them. From about step 10,000 on, the ant repeats the same 104 steps again and again. Each time it ends up two rows lower and two columns further to the left. Nobody planned this road. It comes out of three building blocks.' }],
      n: 'After 4 steps there is a black block of 2 by 2 squares. After 8 steps six squares are black. Let your student guess how the picture goes on before every run. The road becomes visible at about 10,400 steps.' },

    { h: 'How the exam asks it', rest: ['Ask once, or ask again?'], b: [
      { ask: 'An algorithm starts with the number 50. It repeats the following step until the number is less than 10: if the number is even, it is divided by 2; otherwise 7 is subtracted from it. What is the final number?', t: '2.1', sk: '1.A', look: ['When to go on, when to stop', 'Be the ant'], o: ['9', '2', '4', '6'], why: '50 is even: 25. 25 is odd: 18. 18 is even: 9. Now the number is less than 10, and the repetition ends.', no: ['That does the step once more. But 9 is already less than 10.', 'That goes on subtracting 7 after 25: 18, 11, 4. But 18 is even, so it is divided by 2.', 'That halves every time: 25, 12, 6. But 25 is odd, so 7 is subtracted.'], v: { e: 'int n = 50; while (n >= 10) { if (n % 2 == 0) { n = n / 2; } else { n = n - 7; } } System.out.println(n);' } },
      { ask: 'Which of the following algorithms prints exactly the numbers 3, 6, 9 and 12, in this order?', t: '2.1', sk: '1.A', look: ['Same steps, different order', 'When to go on, when to stop'], o: ['Set `n` to 3. Repeat until `n` is greater than 12: print `n`, then add 3 to `n`.', 'Set `n` to 3. Repeat until `n` is greater than 12: add 3 to `n`, then print `n`.', 'Set `n` to 3. Repeat until `n` is equal to 12: print `n`, then add 3 to `n`.', 'Set `n` to 0. Repeat until `n` is greater than 12: print `n`, then add 3 to `n`.'], why: 'It prints 3, 6, 9 and 12. After printing 12 it adds 3, and 15 ends the repetition.', no: ['It adds before it prints, so it prints 6, 9, 12 and 15.', 'When `n` becomes 12, the repetition ends. The 12 is never printed.', 'It starts by printing 0.'], v: { each: '#', by: ['int n = 3; while (n <= 12) { System.out.print(n + " "); n += 3; }', 'int n = 3; while (n <= 12) { n += 3; System.out.print(n + " "); }', 'int n = 3; while (n != 12) { System.out.print(n + " "); n += 3; }', 'int n = 0; while (n <= 12) { System.out.print(n + " "); n += 3; }'], x: '3 6 9 12' } },
      { ask: 'A thermostat measures the temperature once a minute. Whenever the room is too cold, it turns the heat on. Which building blocks does this algorithm need besides sequencing?', t: '2.1', sk: '1.A', look: ['Three building blocks'], o: ['Selection and repetition', 'Only selection', 'Only repetition', 'Neither selection nor repetition'], why: '“Once a minute” is a repetition. “Whenever the room is too cold” is a decision with the answer true or false.', no: ['A single decision would check the temperature only once.', 'Repetition alone would turn the heat on every minute, warm or cold.', 'A plain list of steps can neither come back to the measurement nor decide.'], v: 'man' }] }
  ]
});
})();
