(function () {
/* paints a tower at night or by day. Hidden from the student, who only gets the description of the four variables */
const CITY = `class City {
    public static void draw(String color, int floors, double moon, boolean night) {
        String sky = "T"; String light = "W"; int at = (int) (moon * 11);
        if (night) { sky = "K"; light = "Y"; }
        for (int y = 0; y < 13; y++) {
            String row = "";
            for (int x = 0; x < 13; x++) {
                if (y == 12) { row += "G"; }
                else if (y > 10 - 2 * floors && x > 3 && x < 9) { if (x % 2 == 1 && y % 2 == 0) { row += light; } else { row += color; } }
                else if (y < 2 && (x == at || x == at + 1)) { row += "Y"; }
                else { row += sky; }
            }
            System.out.println(row);
        }
    }
}`;
const NIGHT = 'KKKKKKKKKYYKK\nKKKKKKKKKYYKK\nKKKKKKKKKKKKK\nKKKKRRRRRKKKK\nKKKKRYRYRKKKK\nKKKKRRRRRKKKK\nKKKKRYRYRKKKK\nKKKKRRRRRKKKK\nKKKKRYRYRKKKK\nKKKKRRRRRKKKK\nKKKKRYRYRKKKK\nKKKKRRRRRKKKK\nGGGGGGGGGGGGG';
APCSA.lesson('u1-2', {
  topic: '1.2', title: 'A box with a name', full: 'Variables and Data Types', mins: 50,
  goal: 'Choose the right **type** for every piece of information, and keep it in a **variable**.',
  art: { code: 'int laps = 12;\ndouble temperature = 36.6;\nboolean muted = false;\nString phone = "604-555-0142";', hl: [4], cap: 'Why is a phone number not a number?' },
  recap: ['What are the two parts of the definition of a data type?', 'Which type for a count, which for a measurement, which for a yes-or-no question?', 'What can change in a variable, and what stays the same?', 'What lies in the box of an `int` variable, and what in the box of a `String` variable?'],
  home: 'Look at the profile page of any app. Write down six pieces of information on it, and a type for each one.',
  sum: ['A **data type** is a set of values together with the operations on them.', 'Count: `int`. Measure: `double`. Yes or no: `boolean`. Text, and digits you never calculate with: `String`.', 'A **variable** is a storage location with a name and a type. Its value can change. Its type cannot.', '`int lives = 3;` **declares** a variable: type, name, first value. After that you write only the name: `lives = 4;`.', '**Primitive types** (`int`, `double`, `boolean`): the value lies in the box. **Reference types** (`String` and all other classes): the box holds a reference to an object.'],
  scenes: [
    { b: ['A phone number is made of digits. So is it a number?\n\nBefore you answer: would you ever add 1 to it?\n\nPrograms remember things in boxes. Today you decide what kind of box each thing needs.'],
      n: 'Warm-up from 1.1: “A program runs to its end and prints the wrong total. Syntax error, run-time error or logic error?” (Logic error.) Let your student defend an answer to the phone question now. Scene 3 comes back to it.' },

    { h: 'The type decides what + means', ek: ['1.2.A.1'], b: [
      { predict: 'System.out.println(42 + 1);\nSystem.out.println("42" + 1);', q: 'Two lines that look almost the same. Predict both.', why: 'The first 42 is a number, so `+` adds. The second one is text, so `+` glues the 1 to it. Same digits, same operator, different **type**.' },
      { table: [['Type', 'Values', 'What you do with them'], ['`int`', '**integers**, whole numbers with or without a minus: `-7`, `0`, `42`', 'calculate, compare'], ['`double`', 'numbers with a decimal point: `36.6`, `2.0`', 'calculate, compare'], ['`boolean`', 'only `true` and `false`', 'decide'], ['`String`', 'text in quotation marks: `"42"`, `"hi"`', 'glue together, search, cut']] },
      { key: 'A **data type** is a set of values **and** the operations on those values. You need both halves of the definition.' }] },

    { h: 'Would you calculate with it?', ek: ['1.2.B.1'], b: [
      { sort: ['`int`', '`double`', '`boolean`', '`String`'], q: 'Which type fits best?', items: [
        ['how many laps you swam today', 0, 'You count laps, so the number is whole.'], ['a body temperature, such as 36.6', 1, 'A measurement with a decimal point.'], ['whether the sound is muted', 2, 'Only two answers are possible.'], ['a phone number', 3, 'Nobody adds phone numbers. As a number it would also lose its dashes, and a zero at the front.'],
        ['the price of a sandwich, such as 7.25', 1, 'Dollars and cents need a decimal point.'], ['how many followers a channel has', 0, 'You cannot have 3.7 followers.'], ['the name of a street', 3, 'Text.'], ['whether a ticket has been paid for', 2, 'Paid or not paid. There is no third answer.']],
        why: 'Do you count it? `int`. Do you measure it? `double`. Is it a yes-or-no question? `boolean`. Do you only read it or look it up? `String`, even if it is made of digits.' },
      'The wrong type does real damage. Scientists typed the name of the gene MARCH1 into a spreadsheet, and the program turned it into a date: 1-Mar. By August 2020, about 27 human genes had been renamed for this reason. MARCH1 is now called MARCHF1.'],
      n: 'For every item ask “Would you calculate with it?” Postal codes, student numbers and phone numbers are text for the same reason.' },

    { h: 'A box with a name', ek: ['1.2.B.2'], b: [
      { step: 'int followers = 120;\ndouble rating = 4.5;\nboolean online = true;\nfollowers = 121;\nonline = false;\nSystem.out.println(followers);', q: 'Step through it. Which lines make a new box, and which lines only change what is inside?', quiz: [{ line: 4, v: 'followers', q: 'What will be in the box `followers` after this line?' }, { line: 5, v: 'rating', q: 'Line 5 changes `online`. What will be in the box `rating` after this line?' }] },
      'A **variable** is a storage location with a **name** and a **type**. Lines 1 to 3 **declare** the variables: the type comes first, then the name. From then on you write only the name. The value can change as often as you like. The type never does.',
      { think: 'Where is the 120 now?', a: 'Gone. A box holds one value, and the new value replaced the old one. If you need both numbers, you need two variables.' },
      { think: 'What happens if line 4 says `int followers = 121;`?', a: 'It does not compile: “variable followers is already defined”. The type is written only once, where the box is made.' }] },

    { h: 'The value itself, or an arrow to it', ek: ['1.2.A.2', '1.2.A.3'], b: [
      { step: 'int lives = 3;\nboolean alive = true;\nString player = "Kira";\nplayer = "Tom";', strings: 1, q: 'Watch where each value ends up. One of these variables behaves differently.' },
      'The types `int`, `double` and `boolean` are **primitive**: the value itself lies in the box. Every other type in this course is a **reference type**. Its box holds only an arrow, called a **reference**, to an **object** somewhere else in memory. `String` is a reference type.\n\n(Java has five more primitive types, such as `char` and `long`. They are not on the exam.)',
      { sort: ['Primitive type', 'Reference type'], q: 'Decide by the name alone.', items: [['`int`', 0], ['`String`', 1, 'Text lives in an object.'], ['`boolean`', 0], ['`Scanner`', 1, 'A class that reads input. Every class is a reference type.'], ['`double`', 0], ['`Robot`', 1, 'You have never seen this class, but the capital letter tells you that it is one.']], why: 'This course uses exactly three primitive types, all written in small letters. The names of classes begin with a capital letter, and every class defines a reference type.' }],
      n: 'In the stepper, a primitive value is inside the box. A reference is a colored number with an arrow to its object. This picture explains half of Unit 1, so take a minute for it.' },

    { h: 'Names Java accepts, names people understand', b: [
      'You choose the name of a variable yourself. Java has only a few rules: letters, digits and `_`, no spaces, no digit at the beginning, and none of Java’s **reserved words**. Those are words that Java keeps for itself, such as `int` or `public`.',
      { sort: ['A good name', 'Compiles, but says nothing', 'Does not compile'], q: 'Judge these variable names.', items: [
        ['`topScore`', 0, 'Clear, and written the way Java programmers do it.'], ['`x7`', 1, 'Java does not care. The next reader does.'], ['`top score`', 2, 'A name cannot contain a space.'], ['`2ndPlace`', 2, 'A name cannot start with a digit. `place2` would work.'], ['`isMuted`', 0, 'It reads like the yes-or-no question that it answers.'], ['`data`', 1, 'Everything is data.'], ['`class`', 2, 'One of the reserved words.']],
        why: 'Variables start with a small letter, and each new word inside the name gets a capital: `topScore`. That is a habit of programmers, not a rule of the compiler. The compiler only insists that `topScore` and `topscore` are two different names.' },
      { bug: 'int enrgy = 3;\nenergy = 7;\nenergy = 14;\nSystem.out.println(energy);', line: 1, ce: 2, q: 'The compiler complains about lines 2, 3 and 4. All three messages come from **one** typing mistake. In which line is it?', why: 'Line 1 makes a box with a typing mistake in its name: `enrgy`. So for Java there is no `energy` in the other lines. The compiler names the place where it got lost. That is not always the place where you made the mistake.', clue: 'Read every name letter by letter.', fix: 'int energy = 3;\nenergy = 7;\nenergy = 14;\nSystem.out.println(energy);' }] },

    { h: 'Four variables make a city', ek: ['1.2.B.1', '1.2.B.2'], b: [
      { run: '// declare the four variables here\n\n\nCity.draw(color, floors, moon, night);', pre: CITY, pixels: 1, nostep: 1, goal: NIGHT, out: NIGHT, q: 'The last line paints a city from four variables. But nobody has declared them. Declare each one with a fitting type and value, so that you get this picture. Write your lines below the first one. That one is a **comment**, a note for people: Java ignores everything from `//` to the end of the line.\n\n- `color` is the letter for the color of the tower: `"R"` red, `"B"` blue, `"G"` green, `"P"` purple.\n- `floors` is the number of floors, from 1 to 5.\n- `moon` says where the moon is, from 0.0 (far left) to 1.0 (far right). Here it is at 0.9.\n- `night` says whether it is night.',
        sol: 'String color = "R";\nint floors = 4;\ndouble moon = 0.9;\nboolean night = true;\nCity.draw(color, floors, moon, night);',
        hint: ['A declaration: type, name, `=`, value, semicolon. For example `int laps = 12;`.', 'Count the rows of windows.', 'Text needs quotation marks. `true` and `false` do not.'], win: 'A word, a count, a measurement, and a yes or no. Four facts, four types. Now change the values and design your own city.' }],
      n: 'Leave time to play afterwards. Useful question: “What happens if you write the type a second time?” `int floors = 5;` below `int floors = 4;` does not compile. The type is written only where the box is made.' },

    { h: 'How the exam asks it', rest: ['The type decides what + means', 'A box with a name'], b: [
      { ask: 'A school stores four pieces of information about each student. Which one is best stored in a variable of type `String`?', t: '1.2', sk: '1.A', look: ['Would you calculate with it?'], o: ['the student number, such as 0042317', 'the number of days missed this year', 'the average grade, such as 87.4', 'whether the student takes the school bus'], why: 'Nobody calculates with a student number. As an `int` it would also lose the two zeros at the front.', no: ['You count days, so `int` fits.', 'An average needs a decimal point, so `double` fits.', 'Only two answers are possible, so `boolean` fits.'], v: 'man' },
      { ask: 'A weather station stores the number of rainy days in a month, the average temperature of that month, and whether any measurement is missing. Which types are most appropriate, in this order?', t: '1.2', sk: '1.A', look: ['Would you calculate with it?'], o: ['`int`, `double`, `boolean`', '`double`, `int`, `boolean`', '`int`, `int`, `String`', '`int`, `double`, `String`'], why: 'Days are counted. An average usually has decimal places. “Missing or not” is a yes-or-no value.', no: ['This order gives the count the decimal point and takes it away from the average.', 'An `int` average would lose its decimal places, and yes or no is not text.', 'The first two fit. For a yes-or-no value there is a type of its own.'], v: 'man' },
      { ask: 'Which of the following statements declares a variable that holds a **reference** to an object?', t: '1.2', sk: '2.A', look: ['The value itself, or an arrow to it'], o: ['`String city = "Oslo";`', '`int size = 12;`', '`double speed = 3.0;`', '`boolean open = true;`'], why: '`String` is a class, so the variable refers to a `String` object. The other three types are primitive.', no: ['`int` is a primitive type. The 12 itself lies in the variable.', '`double` is a primitive type. The 3.0 itself lies in the variable.', '`boolean` is a primitive type. The value `true` itself lies in the variable.'], v: 'man' }] }
  ]
});
})();
