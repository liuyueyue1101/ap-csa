(function () {
const BEACH = `class Beach {
    public static void paint(String sky, String sand) {
        String p = "ssssssssssss,ssWWWssssRss,sWWWWWssRRRs,sssssssRRRRR,dddddddddNdd,dddddddddNdd,dddddddddddd,";
        while (p.length() > 0) {
            String row = p.substring(0, 12); p = p.substring(13); String out = "";
            for (int i = 0; i < 12; i++) { String c = row.substring(i, i + 1); if (c.equals("s")) { c = sky; } if (c.equals("d")) { c = sand; } out += c; }
            System.out.println(out);
        }
    }
}`;
const BLUE = 'BBBBBBBBBBBB\nBBWWWBBBBRBB\nBWWWWWBBRRRB\nBBBBBBBRRRRR\nYYYYYYYYYNYY\nYYYYYYYYYNYY\nYYYYYYYYYYYY';
APCSA.lesson('u1-4', {
  topic: '1.4', title: 'Right side first', full: 'Assignment Statements and Input', mins: 50,
  goal: 'Trace **assignment statements** without mistakes, and know when a variable is ready to be used.',
  art: { code: 'int x = 5;\nx = x + 1;', cap: 'Nonsense in math. Everyday life in Java.' },
  recap: ['Which side of `=` does Java work out first?', '`total = 3 * price;` Then the price changes. What happens to `total`?', 'Why do `a = b;` and `b = a;` not swap two values? How does a third variable help?', 'What does `null` mean, and which variables can hold it?'],
  home: 'Three people want to swap seats in a circle: `a` gets the value of `b`, `b` gets the value of `c`, and `c` gets the value that `a` had at the start. Write the statements on paper, then check them in the playground.',
  sum: ['`=` is a command, not an equation: work out the **right side**, then store the value in the variable on the **left**.', 'The old value of the variable is gone. Other variables do not notice the change.', 'A variable needs a value before you use it. The first assignment **initializes** it. The value must fit the type.', '`null` means “no object”. Only variables of a reference type can hold it.', 'To swap two values, save one of them in a third variable first. With `a = b;` and `b = a;` alone, one of the values is lost.', 'Input can come from a keyboard, a touch, a sound or a picture. A `Scanner` reads text from the keyboard.'],
  scenes: [
    { b: ['In math, `x = x + 1` is nonsense. No number is one larger than itself.\n\nIn Java it is one of the most common lines there is.'],
      n: 'Warm-up from 1.3: “What is 7 / 2 * 2 in Java, and why?” (6, because 7 / 2 is 3.) Then ask what your student thinks the line on this page does.' },

    { h: 'The = sign is a command', ek: ['1.4.A.2', '1.4.A.3'], b: [
      { step: 'int coins = 5;\ncoins = coins + 1;\ncoins = coins * 2;\nint half = coins / 2;\nSystem.out.println(coins + " " + half);', q: 'Predict each new value before you go to the next step.', quiz: [{ line: 2, v: 'coins', q: 'What will `coins` be after this line?' }, { line: 3, v: 'coins', q: 'And what will `coins` be after this one?' }, { line: 5, out: 1, q: 'What does this line print?' }] },
      'Read `=` as “**becomes**”, never as “equals”. Java works out the **right side** first. That expression has exactly one value. Then the value goes into the variable on the **left**, and the old value is gone. Such a line is called an **assignment**.',
      { sort: ['Compiles', 'Does not compile'], eval: 'compiles', pre: 'int x = 1; int y = 2;', q: '`x` and `y` are `int` variables that already have values. Which assignments does Java accept?', items: [['`x = 5;`', 0], ['`5 = x;`', 1, '5 is a value, not a box. Nothing can be stored in it.'], ['`y = x + 1;`', 0], ['`x + 1 = y;`', 1, 'The left side is an expression, not a variable.'], ['`x = x;`', 0, 'Useless, but correct.']], why: 'The variable on the left receives the value. On the right, anything with a fitting value is allowed.' }],
      n: 'Insist on the word “becomes”. Students who read the sign as “equals” get lost in every loop later.' },

    { h: 'Java is not a spreadsheet', b: [
      { predict: 'int price = 10;\nint total = 3 * price;\nprice = 20;\nSystem.out.println(total);', q: 'Three tickets, then the price goes up. What is printed?', why: 'In a spreadsheet the total would now show 60. In Java, `total` got the value 30 when line 2 ran, and it does not remember where that number came from.' },
      { think: 'The program should print 60. Which line do you have to add, and where?', a: '`total = 3 * price;` after line 3. You have to calculate again after the price has changed. An assignment happens once, at the moment when it runs.' }] },

    { h: 'A box needs a first value', ek: ['1.4.A.1'], b: [
      'You can declare a variable without a value, as in `double size;`. But before you use it, it needs a first value. Giving it one is called **initializing** the variable. The value has to fit the type, but an `int` value also fits into a `double` variable: 3 becomes 3.0.\n\nThere is also a special value, `null`. It means “no object”.',
      { sort: ['Compiles', 'Does not compile'], eval: 'compiles', q: 'Judge each item on its own.', items: [
        ['`double d = 12;`', 0, 'The `int` 12 becomes 12.0.'], ['`int n = 3.0;`', 1, 'A `double` does not fit into an `int`, not even 3.0.'], ['`String s = null;`', 0, '`String` is a reference type, so the variable may refer to no object at all.'], ['`int n = null;`', 1, '`null` is for reference types. An `int` always holds a number.'], ['`boolean b = "true";`', 1, 'With quotation marks it is a text, not a truth value.'], ['`int n; n = 4; int m = n + 1;`', 0, 'Declared first, initialized later, then used. That is fine.'], ['`int n; int m = n + 1;`', 1, '`n` has no value yet: “variable n might not have been initialized”.']],
        why: 'Two questions decide: does the variable have a value **before** it is used, and does the value fit the type?' }] },

    { h: 'Swap two glasses', b: [
      { predict: 'String left = "tea";\nString right = "milk";\nleft = right;\nright = left;\nSystem.out.println(left + " and " + right);', q: 'Someone wants to swap the drinks. What is printed?', why: 'Line 3 poured the tea away. When line 4 asks for the value of `left`, both glasses already hold milk.' },
      { run: 'String sky = "Y";\nString sand = "B";\n\nBeach.paint(sky, sand);', pre: BEACH, pixels: 1, nostep: 1, goal: BLUE, out: BLUE, q: 'Now you. Somebody put the blue paint into the sand and the yellow paint into the sky. Swap the values of the two variables. Leave the three given lines as they are, and do not type a color letter.', sol: 'String sky = "Y";\nString sand = "B";\nString spare = sky;\nsky = sand;\nsand = spare;\nBeach.paint(sky, sand);',
        must: [['sky\\s*=\\s*"Y"[^]*sand\\s*=\\s*"B"[^]*paint\\(\\s*sky\\s*,\\s*sand\\s*\\)', 'The beach is right, but the two variables still hold the wrong colors. Leave the given lines as they are, and swap the values in the gap.']],
        mustnot: [['(?:"\\w"[^]*){3}', 'The beach is right. But do it without typing a color letter again: let the variables do the work.']], hint: ['With real buckets you would need a third, empty bucket.', 'First line: `String spare = sky;`. What may you overwrite now?'], win: 'The third variable saves one value before it is overwritten. You will use these three lines again and again.' }],
      n: 'Do it with real cups: two filled, one empty. The order of the pouring is the order of the lines.' },

    { h: 'Programs that listen', ek: ['1.4.B.1'], b: [
      { run: 'Scanner keyboard = new Scanner(System.in);\nString name = keyboard.nextLine();\nint age = keyboard.nextInt();\nSystem.out.println("Hi " + name + ", next year you will be " + (age + 1) + ".");', stdin: 'Kira\n15', q: 'The small box plays the part of the keyboard. Run the program. Then type your own name and age, and run it again.', nostep: 1 },
      'Line 1 makes a `Scanner` that reads from the keyboard. `nextLine()` reads a whole line of text, `nextInt()` reads the next whole number. Each value goes straight into a variable.',
      { think: 'A game console, a smart speaker, a phone camera, a fitness watch. What input do their programs get?', a: 'Button presses and movements, sound, pictures and touch, heartbeats and steps. Input comes in many forms: tactile, audio, visual, or text. A `Scanner` reads text.' },
      { exam: 'How to read input from the keyboard is not on the exam. In 4.6 the same `Scanner` reads files, and that **is** tested.' }] },

    { h: 'Three mysterious lines', b: [
      { viz: 'filltable', q: 'Here `a` starts with 3 and `b` with 8. Work out both values after each line.', head: ['after this line', 'a', 'b'], rows: [['`a = a + b;`', '«11»', '«8»'], ['`b = a - b;`', '«11»', '«3»'], ['`a = a - b;`', '«8»', '«3»']], ck: 'int a = 3; int b = 8;\na = a + b; System.out.println(a); System.out.println(b);\nb = a - b; System.out.println(a); System.out.println(b);\na = a - b; System.out.println(a); System.out.println(b);', why: 'Follow the rule every time: right side with the **current** values, then store.' },
      { think: 'What did the three lines do?', a: 'They swapped the two values without a third variable. A nice trick for a puzzle, and a bad idea for a program: nobody sees at a glance what it does.' }] },

    { h: 'How the exam asks it', rest: ['Swap two glasses'], b: [
      { ask: 'What is printed when the following code segment is executed?', code: 'int x = 4;\nint y = 2 * x;\nx = y + 1;\ny = x - y;\nSystem.out.println(x + " " + y);', t: '1.4', sk: '3.A', look: ['Three mysterious lines', 'Java is not a spreadsheet'], o: ['9 1', '9 8', '9 -4', '9 -9'], why: '`y` is 8, then `x` becomes 9, then `y` becomes 9 - 8.', no: ['Line 4 gives `y` a new value.', 'Line 4 uses the new value of `x`, which is 9, not 4.', 'That lets `y` follow `x`: 2 * 9 is 18, and 9 - 18 is -9. But `y` is still 8 when line 4 starts.'], v: 'out' },
      { ask: 'The following code segment should print 30.0. Which statement can replace `/* missing statement */` so that the code segment works as intended?', code: 'double price = 40.0;\ndouble sale = price / 2;\nprice = 60.0;\n/* missing statement */\nSystem.out.println(sale);', t: '1.4', sk: '2.A', look: ['Java is not a spreadsheet'], o: ['`sale = price / 2;`', '`price = sale * 2;`', '`sale = sale / 2;`', '`price = price / 2;`'], why: '`sale` still holds 20.0 from the old price. It must be calculated again with the new one.', no: ['That changes `price` to 40.0. `sale` stays 20.0.', 'That halves the old sale price and gives 10.0.', 'That changes only `price`. `sale` does not follow it.'], v: { x: '30.0' } },
      { ask: 'Which of the following code segments does **not** compile?', t: '1.4', sk: '4.A', look: ['A box needs a first value'], o: ['```\nint score;\nscore = score + 10;', '```\nint score;\nscore = 10;', '```\nString name = null;\nname = "Kai";', '```\ndouble size = 4;\nsize = size / 3;'], why: 'The right side needs the value of `score`, but `score` has never been given one.', no: ['The first assignment gives `score` a value. Nothing is read before that.', '`null` is allowed for a `String` variable, and it can be replaced later.', 'The 4 is converted to 4.0. After that everything is `double`.'], v: { s: 'ce' } }] }
  ]
});
})();
