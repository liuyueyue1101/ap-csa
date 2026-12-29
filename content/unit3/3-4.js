(function () {
const SPOT = `class Spot {
    private int x;
    public Spot(int start) { x = start; }
    public int getX() { return x; }
    public void move(int d) { x += d; }
}`;
APCSA.lesson('u3-4', {
  topic: '3.4', title: 'A good start in life', full: 'Constructors', mins: 60,
  goal: 'Write **constructors** that give every new object a complete, correct starting state.',
  art: { viz: 'creature', label: 'A new creature is about to be constructed' },
  recap: ['What three things happen when `new` runs?', 'What are the default values of `int`, `double`, `boolean` and `String` instance variables?', 'When does Java stop giving you the free no-parameter constructor?', 'Why is `int hunger = h;` inside a constructor a disaster?', 'When should a constructor copy its parameter?'],
  home: 'Write two constructors for your own creature on paper: one with all values as parameters, one with only the name. Trace `new` for each.',
  sum: ['`new` sets aside memory, the **constructor** gives the instance variables their first values, and a **reference** to the object comes back.', 'Instance variables start with a default: `0`, `0.0`, `false` or `null`. Local variables start with nothing.', 'A class without a constructor gets one for free, with no parameters: the **default constructor**. Write your own, and the free one is gone.', '`int hunger = h;` inside a constructor makes a new local variable. Write `hunger = h;` to set the attribute.', 'If a parameter is an object that can change (**mutable**), store a copy of it. Otherwise anyone who holds the original can change your object from outside.', 'A `String` can never change, so `name = n;` is always safe.', 'The **state** of an object is its attributes and their values right now. The object **has a** name and **has a** hunger: that is a has-a relationship.'],
  scenes: [
    { b: ['An object’s **state** is its attributes and their values right now. A **constructor** sets the first state. If it forgets one attribute, the object starts life broken.'], n: 'Warm-up: "Name the parts of a class." Then ask what value hunger has before anyone assigns it. Collect guesses, the answer comes in scene 3.' },

    { h: 'What `new` really does', ek: ['3.4.A.1', '3.4.A.2'], b: [
      { step: `public class Creature {
    private String name;
    private int hunger;
    private boolean asleep;

    public Creature(String n, int h) {
        name = n;
        hunger = h;
        asleep = false;
    }

    public String getName() {
        return name;
    }
}

Creature momo = new Creature("Momo", 6);
System.out.println(momo.getName());`, q: 'Step slowly. Watch the object **before** line 7 runs, and watch when `momo` finally gets its arrow.', quiz: [{ line: 8, v: 'this.hunger', q: 'What will this creature’s hunger be after line 8?' }] },
      '1. Memory is set aside for the object, and every variable gets a default value.\n2. The constructor body runs, using the **parameters** to fill the variables.\n3. A **reference** to the object comes back and is stored in `momo`.\n\nThe object **has a** name and **has a** hunger. That is called a *has-a* relationship.'],
      n: 'Pause at the first step inside the constructor: name is null and hunger is 0. The object exists before the constructor body has done anything.' },

    { h: 'What you get for free', ek: ['3.4.A.4', '3.4.A.5'], b: [
      { predict: `public class Egg {
    private int days;
    private double warmth;
    private boolean hatched;
    private String owner;

    public void show() {
        System.out.println(days);
        System.out.println(warmth);
        System.out.println(hatched);
        System.out.println(owner);
    }
}

Egg e = new Egg();
e.show();`, q: 'This class has **no constructor at all**. Four lines of output. What are they?', why: 'With no constructor written, Java supplies the **default constructor**, which takes no parameters. Each variable keeps the default for its type: `0`, `0.0`, `false`, and `null` for every reference type.' },
      { trap: 'Defaults are for **instance variables**. A local variable gets nothing, and using it before giving it a value does not compile.' }] },

    { h: 'Write one, lose the free one', ek: ['3.4.A.4'], b: [
      { bug: `Creature a = new Creature("Momo", 6);
Creature b = new Creature("Pixel", 0);
Creature c = new Creature();
System.out.println("three creatures");`, pre: 'class Creature { private String name; private int hunger; public Creature(String n, int h) { name = n; hunger = h; } }', line: 3, ce: 1, q: '`Creature` has one constructor: `public Creature(String n, int h)`. Which line does not compile?', why: 'Java gives the default constructor **only** when you write none. This class has one, so every `new Creature(...)` must match it: a `String`, then an `int`.', clue: 'It passes a String and an int.' },
      { run: `public class Creature {
    private String name;
    private int hunger;

    public Creature(String n, int h) {
        name = n;
        hunger = h;
    }

    // add a second constructor here

    public String status() {
        return name + " " + hunger;
    }
}`, q: 'Add a second constructor that takes only a name. A creature made that way starts with hunger 5.', tests: [['Two parameters', 'System.out.println(new Creature("Momo", 6).status());'], ['One parameter', 'System.out.println(new Creature("Pixel").status());']], hint: ['Same name, different parameter list: `public Creature(String n)`.', 'It must set **both** variables.'],
        sol: `public class Creature {
    private String name;
    private int hunger;

    public Creature(String n, int h) {
        name = n;
        hunger = h;
    }

    public Creature(String n) {
        name = n;
        hunger = 5;
    }

    public String status() {
        return name + " " + hunger;
    }
}`, win: 'Two constructors with different parameter lists: the constructor is **overloaded**. Java picks by the arguments.' }] },

    { h: 'Three constructors that do nothing', b: [
      'Each one compiles. Each one leaves the object unset. Find out why.',
      { predict: `public class Tag {
    private int size;

    public Tag(int s) {
        int size = s;
    }

    public int getSize() {
        return size;
    }
}

System.out.println(new Tag(9).getSize());`, hl: [5], q: 'Look at line 5. What is printed?', why: '`int size = s;` declares a **new local variable** called `size`. It vanishes when the constructor ends. The instance variable still holds its default, `0`. Drop the word `int`.' },
      { bug: `public class Tag {
    private int size;

    public Tag(int s) {
        s = size;
    }

    public int getSize() {
        return size;
    }
}`, line: 5, q: 'Now this one. Click the guilty line.', why: 'The assignment runs from right to left. This copies the default `0` into the parameter. It must be `size = s;`.' },
      { bug: `public class Tag {
    private int size;

    public void Tag(int s) {
        size = s;
    }
}`, line: 4, q: 'And this one.', why: 'With `void` it is an ordinary method that happens to be called `Tag`. No constructor is written, so Java supplies only `Tag()`. `new Tag(9)` does not compile, and `new Tag()` leaves `size` at 0.' },
      { exam: 'In the published scoring notes, declaring the instance variable again inside the constructor is one of the most repeated errors on the class-design question.' }],
      n: 'Use "Step through it" on the first one. Seeing a local size box appear next to the object’s size box settles it for good.' },

    { h: 'When the parameter is an object', ek: ['3.4.A.3'], b: [
      { step: SPOT + `
class Creature {
    private Spot home;
    public Creature(Spot s) {
        home = s;
    }
    public int homeX() { return home.getX(); }
}

Spot tree = new Spot(10);
Creature momo = new Creature(tree);
tree.move(50);
System.out.println(momo.homeX());`, q: 'Momo’s home is at 10. Then someone moves the `tree` object. Where is Momo’s home now?', quiz: [{ line: 18, out: 1, q: 'What will this print?' }] },
      'Line 10 copied the **reference**, so Momo and the outside world share one `Spot`. Anyone holding `tree` can move Momo’s home.'],
      n: 'Count the arrows that end at the Spot object: two. That is the whole problem.' },

    { h: 'Make your own copy', ek: ['3.4.A.3'], b: [
      { run: `public class Creature {
    private Spot home;

    public Creature(Spot s) {
        home = s;
    }

    public int homeX() {
        return home.getX();
    }
}`, pre: SPOT, q: '`Spot` has a constructor `Spot(int start)` and a method `getX()`. Change the constructor so that Momo keeps a private **copy**.', tests: [['The home starts in the right place', 'Creature c = new Creature(new Spot(10)); System.out.println(c.homeX());'], ['Moving the original does not move the home', 'Spot tree = new Spot(10); Creature c = new Creature(tree); tree.move(50); System.out.println(c.homeX());']], hint: ['Build a new object from the values of the old one.', '`home = new Spot(s.getX());`'],
        sol: `public class Creature {
    private Spot home;

    public Creature(Spot s) {
        home = new Spot(s.getX());
    }

    public int homeX() {
        return home.getX();
    }
}`, win: 'The instance variable now refers to an object nobody else can reach.' },
      { key: 'Copy a parameter object when it is **mutable** (its state can change). A `String` can never change, so `name = n;` is always safe.' }] },

    { h: 'Read a specification, write the constructor', b: [
      { run: `public class GymPass {
    private String member;
    private int visitsLeft;
    private boolean premium;

    // write the constructor

    public String info() {
        return member + " " + visitsLeft + " " + premium;
    }
}`, q: 'A `GymPass` is made from a member name and a number of visits, for example `new GymPass("Ana", 12)`. A pass with **more than 10** visits is premium.', tests: [['12 visits', 'GymPass g = new GymPass("Ana", 12); System.out.println(g.info());'], ['Exactly 10 visits', 'GymPass g = new GymPass("Bo", 10); System.out.println(g.info());'], ['11 visits', 'GymPass g = new GymPass("Cy", 11); System.out.println(g.info());']], hint: ['All three variables need a value, even though there are only two parameters.', 'The third value comes from a condition: `premium = v > 10;`'],
        sol: `public class GymPass {
    private String member;
    private int visitsLeft;
    private boolean premium;

    public GymPass(String m, int v) {
        member = m;
        visitsLeft = v;
        premium = v > 10;
    }

    public String info() {
        return member + " " + visitsLeft + " " + premium;
    }
}`, win: 'Two parameters, three variables, all set. That is the constructor point on the exam.' }] },

    { h: 'How the exam asks it', rest: ['Three constructors that do nothing', 'Read a specification, write the constructor'], b: [
      { ask: 'Consider the following class. What is printed by `new Lamp(3).show();`?', code: `public class Lamp {
    private int level;
    private boolean on;
    private String color;

    public Lamp(int n) {
        level = n * 2;
    }

    public void show() {
        System.out.println(level + " " + on + " " + color);
    }
}`, t: '3.4', sk: '3.B', look: ['What you get for free', 'What `new` really does'], o: ['`6 false null`', '`6 true null`', '`3 false null`', '`6 false `'], why: '`level` is set to 6. The other two keep their defaults, `false` and `null`, and `null` prints as the word null.', no: ['The default for `boolean` is `false`.', 'The constructor stores `n * 2`, not `n`.', 'A `String` variable defaults to `null`, not to an empty string.'], v: { e: 'new Lamp(3).show();' } },
      { ask: 'Consider the following class declaration. Which code segment, in another class, creates a `Ticket` object without an error?', code: `public class Ticket {
    private String row;
    private int seat;

    public Ticket(String r, int s) {
        row = r;
        seat = s;
    }

    public Ticket(int s) {
        row = "GA";
        seat = s;
    }
}`, t: '3.4', sk: '3.D', look: ['Write one, lose the free one', 'u1-13/4 Does it fit?'], o: ['`Ticket t = new Ticket(14);`', '`Ticket t = new Ticket();`', '`Ticket t = new Ticket(14, "C");`', '`Ticket t = Ticket("C", 14);`'], why: 'It matches the constructor with one `int` parameter.', no: ['Because constructors were written, there is no no-parameter constructor.', 'The order must be `String` first, then `int`.', 'The keyword `new` is missing.'], v: { p: 1 } },
      { ask: 'The class `Clock` is mutable. Which constructor stores the start time so that code outside the class `Timer` cannot change it later through the argument?', pre: 'class Clock { private int m; public Clock(int m) { this.m = m; } public int getMinutes() { return m; } public void add(int k) { m += k; } }', code: `public class Timer {
    private Clock start;

    /* missing constructor */

    public int begin() {
        return start.getMinutes();
    }
}`, t: '3.4', sk: '2.B', look: ['Make your own copy', 'When the parameter is an object'], o: ['```\npublic Timer(Clock c) {\n    start = new Clock(c.getMinutes());\n}', '```\npublic Timer(Clock c) {\n    start = c;\n}', '```\npublic Timer(Clock c) {\n    Clock copy = c;\n    start = copy;\n}', '```\npublic Timer(Clock c) {\n    c = new Clock(c.getMinutes());\n}'], why: '`new Clock(...)` makes a separate object with the same minutes. Later changes to the argument cannot reach it.', no: ['Both names now refer to the same `Clock`.', '`copy` is another reference to the same object, not a new object.', 'The new object is stored in the parameter, and `start` stays `null`.'], v: { x: '30', w: 'Clock k = new Clock(30); Timer t = new Timer(k); k.add(5); System.out.println(t.begin());' } }] }
  ]
});
})();
