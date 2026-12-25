(function () {
const ROBOT = `class Field {
    private int[] need = {0, 3, 0, 5, 2, 0, 4, 1};
    private int calls = 0;
    public Field() { }
    public Field(int[] n) { need = n; }
    public boolean isDry(int spot) { return need[spot] > 0; }
    public int water(int spot) { calls++; int n = need[spot]; need[spot] = 0; return n; }
    public int getCalls() { return calls; }
}`;
const API = `public class Field {
    /** Returns true if the plant at spot is dry */
    public boolean isDry(int spot) { /* not shown */ }

    /** Waters the plant at spot. Returns the liters it took. */
    public int water(int spot) { /* not shown */ }
}`;
APCSA.lesson('w-frq1', {
  topic: 'FRQ 1', title: 'Question 1: two parts, 7 points', mins: 80,
  goal: 'Know what question 1 looks like, where its 7 points are, and write part A and part B in 22 minutes.',
  art: { code: `// Part A: 4 points
// loop, if, call a given method

// Part B: 3 points
// work on a String`, frag: 1, cap: 'part A works with a given class, part B with a String' },
  recap: ['What are the first two things to look for in part A?', 'Why is it dangerous to call a given method twice?', 'Which three String methods do nearly all of the work in part B?', 'What do you write if you get stuck in part A?'],
  home: 'Do the FRQ "Ticket codes" in the FRQ lab with the clock running. The FRQ "Night bus" is there for a second round.',
  scenes: [
    { b: ['Question 1 gives you a class that is almost finished. Two pieces are missing, and you write them: two methods, or one constructor and one method. The rest is **given**, and the exam wants to see you use it.'], n: 'All scenes in one session. The student should type the answers without looking back.' },

    { h: 'Where the points are', b: [
      'The people who score the exam are called **readers**. They look for seven things.',
      { table: [['Point', 'What readers look for', 'Lost by'], ['A1', 'the given method is called on the right object with the right argument', 'leaving out `field.`'], ['A2', 'a loop over all values that are asked for', 'starting or stopping one too early'], ['A3', 'a correct condition', '`9 <= x <= 17` is not Java'], ['A4', 'everything together returns the right value', '`return` inside the loop'], ['B1', 'a String method is called correctly', 'mixing up index and length'], ['B2', 'the right part of the String', '`substring` with an end that is one off'], ['B3', 'everything together returns the right String', 'forgetting the special case']] },
      { exam: 'Points are given one by one. A wrong loop costs one or two points, not seven. **Never leave a part empty.** In 2025, calling methods on the right object earned only 27 percent of the possible points, and it is one of the easiest points of all.' }] },

    { h: 'Read with a pencil', b: [
      { code: API, frag: 1 },
      'The class `WaterRobot` has the instance variables `private Field field;` and `private int tank;`, the liters it carries.\n\n**Part A.** Write the method `waterRow`. It visits the spots 1 to `last` in order. Every dry plant is watered, and the water comes out of the tank. No plant needs more than 5 liters. The robot stops when the tank has fewer than 5 liters. The method returns the number of plants that were watered.',
      { sort: ['Loop header', '`if` in the loop', 'After the loop'], q: 'Every phrase of the task becomes code. Where does each one go in the **shortest** solution?', items: [['"the spots 1 to `last` in order"', 0], ['"every **dry** plant"', 1], ['"stops when the tank has fewer than 5 liters"', 0, 'It is a condition, and its best place is the loop header. An `if` with a `return` inside the loop is longer, but it works, too.'], ['"returns the number of plants"', 2]], why: 'Keep going **while** there are spots left **and** the tank holds at least 5.' }] },

    { h: 'The method that changes something', b: [
      { bug: `public int waterRow(int last) {
    int count = 0;
    for (int s = 1; s <= last && tank >= 5; s++) {
        if (field.isDry(s)) {
            field.water(s);
            tank -= field.water(s);
            count++;
        }
    }
    return count;
}`, frag: 1, line: 5, q: 'One line must go. Which one, and why?', why: 'Every call of `water` really waters the plant. The first call throws its result away, and the second one finds a plant that needs nothing. Call it **once** and use the result.', clue: 'How often is the plant watered in one pass?', not: { 6: 'This line is good. It waters the plant and takes the liters out of the tank. Which line does the same work before it?' } },
      { trap: 'If a given method **does** something and also returns something, call it once and store the result: `int liters = field.water(s);`' }] },

    { h: 'Write part A', b: [
      { run: `public class WaterRobot {
    private Field field;
    private int tank;

    public WaterRobot(Field f, int t) {
        field = f;
        tank = t;
    }

    /** Visits the spots 1 through last in order and waters every dry
     *  plant with water from the tank. Stops when the tank has fewer
     *  than 5 liters. No plant needs more than 5 liters.
     *  Returns the number of plants that were watered.
     *  Given: field.isDry(spot) and field.water(spot)
     */
    public int waterRow(int last) {

    }

    public int getTank() {
        return tank;
    }
}`, pre: ROBOT, q: 'Your turn, without looking back.', tests: [['a full tank', 'WaterRobot r = new WaterRobot(new Field(), 50); System.out.println(r.waterRow(7) + " " + r.getTank());'], ['the row starts at spot 1', 'WaterRobot r = new WaterRobot(new Field(new int[] {5, 3, 0, 4}), 50); System.out.println(r.waterRow(3) + " " + r.getTank());'], ['the tank gets empty', 'WaterRobot r = new WaterRobot(new Field(), 12); System.out.println(r.waterRow(7) + " " + r.getTank());'], ['the tank ends at exactly 0', 'WaterRobot r = new WaterRobot(new Field(), 8); System.out.println(r.waterRow(7) + " " + r.getTank());'], ['only the first 3 spots', 'WaterRobot r = new WaterRobot(new Field(), 50); System.out.println(r.waterRow(3) + " " + r.getTank());'], ['each plant is watered once', 'Field f = new Field(); WaterRobot r = new WaterRobot(f, 50); r.waterRow(7); System.out.println(f.getCalls());']], hint: ['Two conditions in the loop header: `s <= last && tank >= 5`.', 'Inside the `if`: take the liters out of the tank and count.'],
        sol: `public class WaterRobot {
    private Field field;
    private int tank;

    public WaterRobot(Field f, int t) {
        field = f;
        tank = t;
    }

    public int waterRow(int last) {
        int count = 0;
        for (int s = 1; s <= last && tank >= 5; s++) {
            if (field.isDry(s)) {
                tank -= field.water(s);
                count++;
            }
        }
        return count;
    }

    public int getTank() {
        return tank;
    }
}`, win: 'That is all of part A: 4 points.' }] },

    { h: 'Part A can be a constructor', b: [
      'In 2026, part A was a **constructor**. The work is the same: a loop, a condition, a call of a given method. Only the end is different. A constructor returns nothing. It stores its results in the instance variables.',
      { run: `public class DryReport {
    private Field field;
    private int dry;      // how many plants are dry
    private int first;    // the first dry spot, or 0 if no plant is dry

    /** Checks the spots 1 through last and sets
     *  all three instance variables.
     *  Given: field.isDry(spot)
     */
    public DryReport(Field f, int last) {

    }

    public String show() {
        return dry + " dry, first at " + first;
    }

    /** Returns true if the first dry plant is still dry */
    public boolean stillDry() {
        return first > 0 && field.isDry(first);
    }
}`, pre: ROBOT, q: 'Write the constructor.', tests: [['the field from before', 'System.out.println(new DryReport(new Field(), 7).show());'], ['the first plants are fine', 'System.out.println(new DryReport(new Field(new int[] {9, 0, 0, 4, 2}), 4).show());'], ['no dry plant', 'System.out.println(new DryReport(new Field(new int[] {9, 0, 0, 4}), 2).show());'], ['the object remembers its field', 'Field f = new Field(); DryReport d = new DryReport(f, 7); System.out.print(d.stillDry() + " "); f.water(1); System.out.println(d.stillDry());']], hint: ['`field = f;` comes first. After that, `field.isDry(s)` works.', 'Count with `dry++;`. Write no type in front: `int dry = 0;` would create a local variable.', '`first` changes only once: test whether it is still 0.'],
        sol: `public class DryReport {
    private Field field;
    private int dry;      // how many plants are dry
    private int first;    // the first dry spot, or 0 if no plant is dry

    /** Checks the spots 1 through last and sets
     *  all three instance variables.
     *  Given: field.isDry(spot)
     */
    public DryReport(Field f, int last) {
        field = f;
        dry = 0;
        first = 0;
        for (int s = 1; s <= last; s++) {
            if (field.isDry(s)) {
                dry++;
                if (first == 0) {
                    first = s;
                }
            }
        }
    }

    public String show() {
        return dry + " dry, first at " + first;
    }

    /** Returns true if the first dry plant is still dry */
    public boolean stillDry() {
        return first > 0 && field.isDry(first);
    }
}`, win: 'Loop, condition, call, result: the same four points, in a constructor.' }] },

    { h: 'Part B is always about a String', b: [
      { table: [['Task', 'Tool'], ['find where something is', '`s.indexOf("-")`, and -1 means "not there"'], ['cut out a part', '`s.substring(from, to)`, and `to` is not included'], ['look at each character', '`s.substring(i, i + 1)` in a loop with `i < s.length()`'], ['compare', '`a.equals(b)`, never `==`']] },
      { fill: `// "tomato-07" becomes "07:tomato"
int i = label.«indexOf»("-");
String name = label.substring(«0», «i»);
String num = label.substring(«i + 1|i + 1, label.length()»);
return num + ":" + name;`, frag: 1, q: 'Fill in the four gaps.', why: 'The name ends **before** the hyphen, and the number starts **after** it. With one argument, `substring` goes to the end.' }] },

    { h: 'Write part B', b: [
      { run: `// Returns the number and the name in the order "07:tomato".
// A label without a hyphen is returned unchanged.
public static String turn(String label) {

}

// Returns label without its vowels (a, e, i, o, u).
public static String shorten(String label) {

}`, q: 'The first one is typical for the exam. The second one is the other typical form: a loop over all characters.', tests: [['turn', 'System.out.println(turn("tomato-07") + " " + turn("kale-3"));'], ['turn without a hyphen', 'System.out.println(turn("herbs"));'], ['shorten', 'System.out.println(shorten("tomato-07") + " " + shorten("kale"));'], ['shorten: only vowels', 'System.out.println("[" + shorten("aeiou") + "]");']], hint: ['Test for -1 **before** you use the index in `substring`.', 'For the vowels: `"aeiou".indexOf(c) == -1` is true for every other character.'],
        sol: `// Returns the number and the name in the order "07:tomato".
// A label without a hyphen is returned unchanged.
public static String turn(String label) {
    int i = label.indexOf("-");
    if (i == -1) {
        return label;
    }
    return label.substring(i + 1) + ":" + label.substring(0, i);
}

// Returns label without its vowels (a, e, i, o, u).
public static String shorten(String label) {
    String r = "";
    for (int i = 0; i < label.length(); i++) {
        String c = label.substring(i, i + 1);
        if ("aeiou".indexOf(c) == -1) {
            r += c;
        }
    }
    return r;
}` }] },

    { h: 'Be the reader', b: [
      { code: `public int waterRow(int last) {
    int count = 0;
    for (int s = 1; s <= last; s++) {
        if (isDry(s)) {
            tank = tank - field.water(s);
            count++;
        }
    }
    return count;
}`, frag: 1, cap: 'somebody’s answer to part A' },
      { sort: ['Earned', 'Lost'], keep: 1, q: 'Give the points for this answer.', items: [['A1: calls the given methods on the right object', 1, '`isDry(s)` has no object. It must be `field.isDry(s)`.'], ['A2: loops until the end of the row **or** until the tank has fewer than 5 liters', 1, 'The tank is never tested.'], ['A3: waters and counts only dry plants', 0, 'The idea is right. The missing `field.` was already punished in A1.'], ['A4: everything together works', 1, 'The robot goes on with an empty tank.']], why: 'The forgotten `field.` costs only A1. But the test of the tank is missing completely. A missing step costs its own point **and** the last point, because the last point needs all the steps.' }] },

    { h: 'Your 22 minutes', b: [
      { table: [['Minutes', 'What to do'], ['0 to 4', 'Read. Mark the given methods, the first and last value, and the special cases.'], ['4 to 12', 'Write part A.'], ['12 to 18', 'Write part B. It does not depend on part A.'], ['18 to 22', 'Trace the example from the text with your code.']] },
      { key: 'Stuck? Write the loop and the call anyway, then go to part B. A method with a good loop and a wrong condition still earns 2 of 4 points.' }] }
  ]
});
})();
