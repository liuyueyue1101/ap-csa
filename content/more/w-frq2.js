(function () {
/* the three variables and the three assignments may stand in any order */
const P3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const ANY = P3.flatMap(p => P3.map(q => [0, ...p.map(i => 1 + i), 4, ...q.map(i => 5 + i), 8, 9]));
const SOL = `public class Headphones {
    private int capacity;
    private int left;
    private int songs;

    public Headphones(int c) {
        capacity = c;
        left = c;
        songs = 0;
    }

    public boolean play(int minutes) {
        if (minutes > left) {
            return false;
        }
        left -= minutes;
        songs++;
        return true;
    }

    public void charge(int minutes) {
        left += 3 * minutes;
        if (left > capacity) {
            left = capacity;
        }
    }

    public String status() {
        if (left == 0) {
            return "empty";
        }
        return left + " min, " + songs + " songs";
    }
}`;
const TASK = 'The class `Headphones` represents wireless headphones. It is created with the number of minutes that a full battery lasts. New headphones are fully charged.\n\n- `play` gets the length of a song in minutes. If the battery lasts long enough, the song is played, and the method returns `true`. Otherwise nothing changes, and it returns `false`.\n- `charge` gets a number of minutes. Each minute of charging gives 3 minutes of battery time, but never more than a full battery.\n- `status` returns a text with the minutes left and the number of songs played, or `"empty"` if no minutes are left.';
const TABLE = { table: [['Statement', 'Value returned', 'Explanation'], ['`Headphones h = new Headphones(20);`', '', 'full: 20 minutes'], ['`h.play(12)`', '`true`', '8 minutes left'], ['`h.play(9)`', '`false`', 'too long, nothing changes'], ['`h.status()`', '`"8 min, 1 songs"`', ''], ['`h.play(8)`', '`true`', '0 minutes left'], ['`h.status()`', '`"empty"`', ''], ['`h.charge(10);`', '', '30 is too much, so 20']] };
APCSA.lesson('w-frq2', {
  topic: 'FRQ 2', title: 'Question 2: write a whole class', mins: 75,
  goal: 'Turn a description and a table of examples into a complete class, and collect all 7 points in 22 minutes.',
  art: { code: `public class ________
{
    // what it remembers
    // how it starts
    // what it can do
}`, frag: 1, cap: 'you write everything' },
  recap: ['Which three parts does every class need, and in which order do you write them?', 'How do you find the instance variables in the text?', 'What does a call in the table tell you about the header of the method?', 'Name two slips that cost a point although the idea was right.'],
  home: 'Do the FRQ "Parking meter" in the FRQ lab. It is in your plan for the next session. Start the clock.',
  scenes: [
    { b: ['Question 2 is the one you can prepare for best. You always write **one complete class**, and you already know how, because you built your creature this way.'], n: 'This workshop needs only Unit 3. No arrays or lists.' },

    { h: 'Where the points are', b: [
      { table: [['Point', 'What readers look for'], ['1', 'the class header: `public class Headphones`'], ['2', 'all the instance variables that are needed, `private` and with the right types'], ['3', 'the constructor header: the name of the class, the right parameters, no return type'], ['4', 'the constructor gives the instance variables their start values'], ['5', 'the method header: `public`, the right return type, name and parameters'], ['6', 'the method calculates and updates correctly in **every** case'], ['7', 'the method returns its result']] },
      'In May 2026 the class had a constructor and **one** method. In 2024 and 2025 it had two methods. Today’s class has three, so it is a little more work than the real question.',
      { sort: ['Costs a point', 'Readers forgive it'], q: 'Some slips are expensive and some are free. What do you think?', items: [['an instance variable without `private`', 0], ['one missing semicolon', 1], ['`public class Headphones()` with parentheses', 0, 'A class header has no parentheses.'], ['`class Headphones` without `public`', 1, 'In the headers of the class and the constructor, a missing `public` is forgiven.'], ['`boolean play(int minutes)` without `public`', 0, 'In a method header, `public` is part of the point.'], ['`int left = c;` in the constructor', 0, 'This creates a new local variable. The instance variable stays 0.'], ['`public void Headphones(int c)`', 0, 'A constructor has no return type, not even `void`.'], ['printing the result instead of returning it', 0]], why: 'Readers skip small typing slips when the meaning is clear. They do not skip anything that changes the meaning. Write every `public` anyway: then you never have to think about it.' }] },

    { h: 'The task', b: [TASK, TABLE] },

    { h: 'The table is a list of headers', b: [
      { pairs: [['`new Headphones(20)`', '`public Headphones(int c)`'], ['`h.play(12)` gives `true`', '`public boolean play(int minutes)`'], ['`h.charge(10);` gives nothing', '`public void charge(int minutes)`'], ['`h.status()` gives a text', '`public String status()`']], q: 'Look at each call. What must the header be?', why: 'The value returned tells you the return type. The arguments tell you the parameters.' },
      { key: 'Copy every name exactly as it stands in the table. `getStatus` is not `status`.' }] },

    { h: 'What must the object remember?', b: [
      { sort: ['Instance variable', 'Not needed as one'], q: 'Read the description again. What has to survive between two calls?', items: [['the minutes of a full battery', 0, '`charge` needs it as the limit.'], ['the minutes left', 0], ['the number of songs played', 0], ['the length of the current song', 1, 'It is a parameter of `play` and is not needed afterwards.'], ['whether the last song was played', 1, 'It is returned at once.']], why: 'Ask for every number in the text: will a **later** call need it? Then it is an instance variable.' },
      { trap: 'Most people forget `capacity`. It comes in through the constructor, and only `charge` shows that it is needed again.' }] },

    { h: 'Build it in this order', b: [
      { order: ['public class Headphones {', 'private int capacity;', 'private int left;', 'private int songs;', 'public Headphones(int c) {', 'capacity = c;', 'left = c;', 'songs = 0;', '}', '}'], extra: ['int left = c;', 'public void Headphones(int c) {'], alt: ANY, frag: 1, q: 'Header, variables, constructor. Two lines are traps.', why: 'These lines are 4 of the 7 points, and they need no clever idea. Write them in the first eight minutes.' }] },

    { h: 'Three cases, in the right order', b: [
      { bug: `public class Headphones {
    private int capacity;
    private int left;

    public Headphones(int c) {
        capacity = c;
        left = c;
    }

    public void charge(int minutes) {
        if (left < capacity) {
            left += 3 * minutes;
        }
    }

    public int getLeft() {
        return left;
    }
}`, line: 11, q: 'With 15 of 20 minutes left, charging for 10 minutes gives 45. Which line makes the wrong decision?', why: 'It asks whether the battery is full **before** charging. The question must be asked **after** adding: `if (left > capacity) { left = capacity; }`.', clue: 'When do you know whether it is too much?', not: { 12: 'The calculation is right. But when is it checked?' } },
      { exam: 'Telling apart the cases of a method was one of the most expensive points in 2025: only 34 percent of it was earned. Write down the cases before you write the `if`.' }] },

    { h: 'Now the whole class', b: [
      { side: [[TASK, TABLE], [{ run: `// Write the complete class Headphones.
`, rows: 20, q: 'Start with an empty page, like on the exam.', see: [['class'], ['fields'], ['ctor'], ['method', 'play', 'charge', 'status']], tests: [['the examples from the table', 'Headphones h = new Headphones(20); System.out.println(h.play(12) + " " + h.play(9) + " " + h.status()); System.out.println(h.play(8) + " " + h.status());'], ['charge stops at full', 'Headphones h = new Headphones(20); h.play(15); h.charge(2); System.out.println(h.status()); h.charge(10); System.out.println(h.status());'], ['two objects do not disturb each other', 'Headphones a = new Headphones(10); Headphones b = new Headphones(30); a.play(10); b.play(10); a.charge(9); System.out.println(a.status() + " / " + b.status());'], ['two songs in a row', 'Headphones h = new Headphones(20); h.play(5); h.play(5); System.out.println(h.status());'], ['a song that fits exactly', 'Headphones h = new Headphones(5); System.out.println(h.play(5) + " " + h.play(1) + " " + h.status());']], hint: ['Three private instance variables: `capacity`, `left`, `songs`.', '`play`: test first, change afterwards.', '`charge`: add first, then cut off at `capacity`.'], sol: SOL, win: '7 of 7 points.' }]] }] },

    { h: 'Be the reader', b: [
      { side: [[{ code: `class Headphones {
    private int capacity;
    private int left;
    private int songs;

    public Headphones(int c) {
        int capacity = c;
        int left = c;
    }

    boolean play(int minutes) {
        if (minutes > left) {
            return false;
        }
        left -= minutes;
        songs++;
        return true;
    }
}`, cap: 'somebody’s answer. The task asked for the constructor and for `play` only.' }], [{ sort: ['Earned', 'Lost'], keep: 1, q: 'Score it. Go point by point.', items: [['1: class header', 0, 'A missing `public` is forgiven here.'], ['2: instance variables', 0, 'All three are there, `private` and with the right type.'], ['3: constructor header', 0], ['4: start values', 1, '`int capacity = c;` creates a new local variable. The instance variables stay 0.'], ['5: method header', 1, 'In a method header, `public` must be there.'], ['6: calculates and updates in every case', 0, 'Both cases are right. The slip in the constructor was already punished in point 4.'], ['7: returns the result', 0]], why: '5 of 7 points. The hard part was perfect. Two extra words and one missing word cost two points.' }]] }] },

    { h: 'Your 22 minutes', b: [
      { table: [['Minutes', 'What to do'], ['0 to 5', 'Read the text and the table. Write down the headers and the instance variables.'], ['5 to 8', 'Class header, variables, constructor.'], ['8 to 18', 'One method after the other. For each one, list the cases first.'], ['18 to 22', 'Go through the table from top to bottom with your code.']] },
      { exam: 'The editor in the exam does not compile and does not run your code. The table of examples is your test program.' }] }
  ]
});
})();
