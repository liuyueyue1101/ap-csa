(function () {
const H = `private int hunger;
    private int energy;

    public Creature(int h, int e) {
        hunger = h;
        energy = e;
    }`;
APCSA.lesson('u3-5', {
  topic: '3.5', title: 'Methods that do one job', full: 'Methods: How to Write Them', mins: 90,
  goal: 'Write `void` and non-`void` methods from a description, and predict exactly what a call does.',
  art: { code: `public int feed(int amount) {
    hunger -= amount;
    return hunger;
}`, frag: 1, cap: 'access, return type, name, parameters' },
  recap: ['What does `return` do besides giving back a value?', 'Accessor and mutator: what is the difference, and which one is usually `void`?', 'Why does changing an `int` parameter never change the caller’s variable?', 'What must be true about every path through a non-`void` method?'],
  home: 'Write three methods for your creature class: one accessor, one mutator that respects a limit, one that returns a `boolean`.',
  sum: ['The header is a contract: who may call the method, what comes back, and what it needs. `void` gives nothing back.', '**Accessor**: reports a value and changes nothing. **Mutator**: changes the state of the object, and is often `void`.', '`return` hands back a value **and** ends the method at once, even in the middle of a loop.', 'In a non-`void` method, **every path** has to reach a `return` with a value of the right type.', 'True for all? `return false;` at the first bad example, `return true;` after the loop. At least one? The other way around.', 'A primitive argument is copied into the parameter. The caller’s variable never changes.', 'A **precondition** is the caller’s job. On the exam, do not write code that checks it.'],
  scenes: [
    { b: ['A constructor gives an object its first state. **Methods** are everything it does afterwards.\n\nThis is the most tested skill of the unit: two of the four free-response questions are built on it.'], n: 'Two sessions of 45 minutes work well. Split after scene 6. Warm-up: "What are the default values?" from 3.4.' },

    { h: 'Read the header like a contract', ek: ['3.5.A.1', '3.5.A.2'], b: [
      { table: [['Header', 'What it promises'], ['`public void rest()`', 'Does something. Gives nothing back. Needs nothing.'], ['`public int getEnergy()`', 'Gives back one `int`. Needs nothing.'], ['`public boolean isTired(int limit)`', 'Gives back `true` or `false`. Needs one `int`.'], ['`private String label(String s, int n)`', 'Gives back a `String` to code in the same class. Needs a `String` and an `int`, in that order.']] },
      { sort: ['Compiles', 'Does not compile'], q: '`c` is a `Creature` with exactly the methods in the table. Which statements compile in another class?', items: [
        ['`c.rest();`', 0], ['`int e = c.getEnergy();`', 0], ['`int r = c.rest();`', 1, 'A `void` method gives nothing back to store.'], ['`if (c.isTired(5)) { c.rest(); }`', 0], ['`c.isTired();`', 1, 'It needs an `int`.'], ['`c.getEnergy();`', 0, 'Legal, but the value is thrown away.'], ['`c.label("a", 2);`', 1, '`label` is private.']], why: 'Check three things: is it public, do the arguments fit, and is the result used in a way that fits the return type?' }] },

    { h: 'Accessors look, mutators change', ek: ['3.5.A.5', '3.5.A.6'], b: [
      { sort: ['Accessor', 'Mutator'], q: 'An **accessor** gives back a copy of a value and is never `void`. A **mutator** changes instance variables and is often `void`.', items: [
        ['`getHunger()` returns `hunger`', 0], ['`eat(int n)` lowers `hunger`', 1], ['`isHungry()` returns `hunger > 5`', 0], ['`rename(String s)` stores a new name', 1], ['`sleep()` raises `energy` and returns the new energy', 1, 'It returns a value, but it also changes the object. Changing is what makes it a mutator.']], why: 'Ask one question: is the object different after the call?' },
      { bug: `public class Creature {
    ${H}

    public void getEnergy() {
        return energy;
    }
}`, line: 10, ce: 11, q: 'The compiler points at line 11, but another line is the one to fix. Which?', why: '`void` promises to give nothing back, and `return energy;` gives something back. The header must say `public int getEnergy()`.', clue: 'Which line makes a promise that line 11 breaks?', not: { 11: 'This is where the compiler noticed the problem. The line itself is what you want. Which promise does it break?' } }] },

    { h: '`return` means: leave now', ek: ['3.5.A.3', '3.5.A.4'], b: [
      { step: `public class Creature {
    private int hunger;
    public Creature(int h) { hunger = h; }

    public String mood() {
        if (hunger > 7) {
            return "grumpy";
        }
        hunger++;
        return "happy";
    }
    public int getHunger() { return hunger; }
}

Creature a = new Creature(9);
Creature b = new Creature(4);
System.out.println(a.mood() + a.getHunger());
System.out.println(b.mood() + b.getHunger());`, q: 'Does line 9 run for both creatures?', quiz: [{ line: 17, out: 1 }, { line: 18, out: 1 }] },
      'A `return` hands back its value **and** ends the method on the spot, even from inside an `if` or a loop. Nothing after it runs. The caller receives the value itself, so the course calls this **return by value**.' ] },

    { h: 'Returning from inside a loop', ek: ['3.5.A.4'], b: [
      { side: [[{ predict: `public static int mystery(int n) {
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return i;
        }
    }
    return n;
}

System.out.println(mystery(15));
System.out.println(mystery(7));`, why: 'It returns the first divisor it meets: 3 for 15. No number from 2 to 6 divides 7, so the loop ends and the last `return` gives back 7.' }], [{ bug: `public static boolean isPrime(int n) {
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        } else {
            return true;
        }
    }
    return true;
}`, line: 6, q: 'This method is meant for numbers from 2 up. It says that 9 is prime. Which line answers too early?', why: 'After testing only `i = 2`, it already returns `true`. "No divisor so far" is not "no divisor". Only the line **after** the loop may say `true`.', fix: `public static boolean isPrime(int n) {
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}` }]] },
      { trap: 'A loop may return **as soon as it knows**. Is it true for **all**? One bad example is enough for `return false;` inside the loop, and `return true;` comes after it. Is there **at least one**? Then it is the other way around.' }] },

    { h: 'Every path must deliver', ek: ['3.5.A.3'], b: [
      { ask: 'Which version of this method compiles and returns the larger of the two values?', t: '3.5', sk: '3.D', o: ['```\npublic static int larger(int a, int b) {\n    if (a > b) {\n        return a;\n    }\n    return b;\n}', '```\npublic static int larger(int a, int b) {\n    if (a > b) {\n        return a;\n    }\n    if (b > a) {\n        return b;\n    }\n}', '```\npublic static int larger(int a, int b) {\n    if (a > b) {\n        System.out.println(a);\n    } else {\n        System.out.println(b);\n    }\n}', '```\npublic static int larger(int a, int b) {\n    return b;\n    if (a > b) {\n        return a;\n    }\n}'], why: 'If the first `return` does not run, the second always does.', no: ['When `a == b`, neither `return` runs. The compiler reports a missing return statement.', 'Printing is not returning. The method promises an `int` and never delivers one.', 'Code after an unconditional `return` can never run, and the compiler rejects it.'], v: { x: '8 5 3', w: 'System.out.println(larger(8, 2) + " " + larger(1, 5) + " " + larger(3, 3));' } },
      { key: '**Print** shows something to a person. **Return** hands a value to the code that called. Free-response questions almost always want `return`.' }],
      n: 'End of part one. Ask for the difference between print and return in the student’s own words.' },

    { h: 'Parameters get copies', ek: ['3.5.A.7', '3.5.A.8'], b: [
      { step: `public class Creature {
    private int hunger;
    public Creature(int h) { hunger = h; }

    public int eat(int bites) {
        while (bites > 0 && hunger > 0) {
            hunger--;
            bites--;
        }
        return bites;
    }
}

int bites = 5;
Creature momo = new Creature(3);
int left = momo.eat(bites);
System.out.println(bites + " " + left);`, q: 'There are two variables called `bites`. Watch both boxes.', quiz: [{ line: 17, out: 1, q: 'What will this print?' }] },
      'A primitive argument is **copied** into the parameter. The method can wreck its copy, and the caller’s variable never notices.'] },

    { h: 'Know what must be true first', b: [
      '`eat` above works only if `bites` is not negative. A rule like that is a **precondition**: the caller must make sure it is true, and the method may rely on it.',
      { code: `/** Returns the average number of steps per day.
 *  Precondition: days > 0
 */
public static double average(int steps, int days) {
    return (double) steps / days;
}` },
      { ask: 'Which call to `average` breaks its precondition?', t: '3.5', sk: '4.B', code: `/** Returns the average number of steps per day.
 *  Precondition: days > 0
 */
public static double average(int steps, int days) {
    return (double) steps / days;
}`, o: ['`average(5000, 0)`', '`average(0, 7)`', '`average(9000, 1)`', '`average(3, 8)`'], why: '`days` is 0, and the comment requires it to be greater than 0. The method has no duty to handle that.', no: ['Zero steps is allowed. The answer is 0.0.', 'One day is greater than 0.', 'Fewer steps than days is allowed. The answer is 0.375.'], v: { each: 'System.out.print(#);', code: 'static int average(int steps, int days) { return days > 0 ? 1 : 0; }', x: '0' } },
      { exam: 'Do not write code that checks a stated precondition. It earns nothing and costs time.' }] },

    { h: 'Climb: three methods', b: [
      { run: `public class Creature {
    ${H}

    public int getEnergy() {
        return energy;
    }

    // 1. isHungry: returns true when hunger is above 5

    // 2. play: takes a number of minutes. Each full 10 minutes costs
    //    1 energy. Energy never goes below 0. Returns nothing.

    // 3. daysAlone: hunger grows by 2 each day. Returns how many days
    //    pass until hunger reaches 10 or more. Does not change the creature.
}`, q: 'Write one method, run, then write the next.', tests: [['1. hunger 5 is not hungry, 6 is', 'System.out.println(new Creature(5, 0).isHungry() + " " + new Creature(6, 0).isHungry());'], ['2. 35, then 9, then 10 minutes', 'Creature c = new Creature(0, 8); c.play(35); System.out.print(c.getEnergy() + " "); c.play(9); System.out.print(c.getEnergy() + " "); c.play(10); System.out.println(c.getEnergy());'], ['2. energy stops at 0', 'Creature c = new Creature(0, 2); c.play(60); System.out.println(c.getEnergy());'], ['3. from hunger 3', 'System.out.println(new Creature(3, 0).daysAlone());'], ['3. already at 10', 'System.out.println(new Creature(10, 0).daysAlone());'], ['3. the creature is unchanged', 'Creature c = new Creature(4, 0); int a = c.daysAlone(); int b = c.daysAlone(); System.out.println(a == b);']], hint: ['For play: `minutes / 10` with integer division gives the full tens.', 'For daysAlone: copy `hunger` into a **local** variable and grow the copy in a `while` loop.'],
        sol: `public class Creature {
    ${H}

    public int getEnergy() {
        return energy;
    }

    public boolean isHungry() {
        return hunger > 5;
    }

    public void play(int minutes) {
        energy -= minutes / 10;
        if (energy < 0) {
            energy = 0;
        }
    }

    public int daysAlone() {
        int h = hunger;
        int days = 0;
        while (h < 10) {
            h += 2;
            days++;
        }
        return days;
    }
}`, win: 'An accessor, a mutator with a limit, and a loop that answers a question without touching the object.' }],
      n: 'The third one is the interesting one. If the student writes while (hunger < 10) hunger += 2, the last test fails. Ask what the caller expected.' },

    { h: 'Call a method once, keep the answer', b: [
      { predict: `public class Dice {
    private int next;
    public Dice() { next = 3; }
    public int roll() {
        next++;
        return next;
    }
}

Dice d = new Dice();
if (d.roll() > 3) {
    System.out.println("rolled " + d.roll());
}`, q: 'Careful: how many times is `roll` called?', why: 'Two calls, two different values: the test sees 4, the print shows 5. When a method changes something, call it **once** and store the result: `int r = d.roll();`' },
      { exam: 'Calling a changing method twice in one pass of the loop is a classic lost point on free-response question 1.' }] },

    { h: 'How the exam asks it', rest: ['Returning from inside a loop', 'Every path must deliver', 'Call a method once, keep the answer'], b: [
      { ask: 'Consider the following method. What value is returned by the call `trace(3, 10)`?', code: `public static int trace(int a, int b) {
    while (a < b) {
        a += 3;
        b--;
    }
    return a - b;
}`, t: '3.5', sk: '3.C', look: ['u2-7/2 An `if` that comes back'], o: ['1', '0', '2', '3'], why: '`(3, 10)` becomes `(6, 9)`, then `(9, 8)`. The loop stops and `9 - 8` is 1.', no: ['`a` and `b` are never equal here: they go from 6 and 9 to 9 and 8.', 'That would need one more change to `b`. It is 8 when the loop ends.', '`6 - 9` is negative. Check when the loop stops.'], v: { e: 'System.out.println(trace(3, 10));' } },
      { ask: 'Consider the following class. What is printed by the code segment `Counter c = new Counter(); int n = 4; c.add(n); c.add(n); System.out.println(n + " " + c.getTotal());`?', code: `public class Counter {
    private int total;

    public void add(int n) {
        total += n;
        n = 0;
    }

    public int getTotal() {
        return total;
    }
}`, t: '3.5', sk: '3.C', look: ['Parameters get copies', 'u1-14/3 Every object for itself'], o: ['`4 8`', '`0 4`', '`4 4`', '`0 8`'], why: 'Setting the parameter to 0 changes only the copy. The caller’s `n` stays 4, so 4 is added twice.', no: ['The caller’s `n` is never changed, so the second call also adds 4.', '`total` keeps its value between calls: 4, then 8.', '`n = 0` affects the parameter only.'], v: { e: 'Counter c = new Counter(); int n = 4; c.add(n); c.add(n); System.out.println(n + " " + c.getTotal());' } },
      { ask: 'The method below should return the number of digits in `num`. For which value does it return an incorrect result?', code: `/** Precondition: num >= 0 */
public static int digits(int num) {
    int count = 0;
    while (num > 0) {
        num /= 10;
        count++;
    }
    return count;
}`, t: '3.5', sk: '3.D', look: ['u2-9/2 Eat a number, digit by digit', 'Know what must be true first'], o: ['0', '7', '10', '999'], why: '0 has one digit, but the loop never runs, so the method returns 0.', no: ['One pass: returns 1, which is right.', 'Two passes: 10, 1, then 0. Returns 2.', 'Three passes. Returns 3.'], v: { each: 'System.out.print(digits(#) == ("" + #).length());', x: 'false' } }] }
  ]
});
})();
