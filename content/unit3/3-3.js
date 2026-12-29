(function () {
const C = `public class Creature {
    private String name;
    private int hunger;

    public Creature(String n, int h) {
        name = n;
        hunger = h;
    }

    public void eat(int amount) {
        hunger = hunger - amount;
        if (hunger < 0) {
            hunger = 0;
        }
    }

    public int getHunger() {
        return hunger;
    }
}`;
APCSA.lesson('u3-3', {
  topic: '3.3', title: 'Anatomy of a class', full: 'Anatomy of a Class', mins: 60,
  goal: 'Read and write the parts of a class, and decide what is `public` and what is `private`.',
  art: { viz: 'creature' },
  recap: ['Name the parts of a class in the order they usually appear.', 'Who can use a `private` instance variable?', 'Two `Creature` objects: how many `hunger` variables exist?', 'What is wrong with `public class Creature()`?'],
  home: 'Take your paper design from 3.1. Write the class header and the private instance variables for it, with types. Leave the constructor for next time.',
  sum: ['A **class** is the blueprint. An **object** is one thing built from it, with its **own copy** of every instance variable.', 'Usual order inside a class: instance variables, constructors, methods. The class header has no parentheses: `public class Snack`.', '`private`: only code inside this class. `public`: code from anywhere.', '**Encapsulation**: the details stay inside the class. Instance variables are `private`. Constructors, and the methods that others need, are `public`.', 'A `private` method is a helper. Only code in the same class can call it.', 'A constructor has the name of the class and no return type. With `void` in front it is an ordinary method, and the object is never set up.'],
  scenes: [
    { b: ['Last time you drew a blueprint. Today it becomes Java.\n\nA **class** is the blueprint. An **object** is one creature built from it.'], n: 'Have the paper design on the table. Warm-up question: "What did + and - mean in your drawing?"' },

    { h: 'Every class has the same skeleton', ek: ['3.3.A.2', '3.3.A.3'], b: [
      { side: [[{ code: C, file: 'Creature.java' }], [{ pairs: [['line 1', 'class header'], ['lines 2 and 3', 'instance variables'], ['lines 5 to 8', 'constructor'], ['lines 10 to 15', 'method that changes the object'], ['lines 17 to 19', 'method that reports a value']], q: 'Match the lines with the part they belong to.', why: 'Header, data, constructor, methods. In this course the class and its constructors are always `public`.' }]] }],
      n: 'Ask what makes the constructor different from the methods: no return type, and the same name as the class. Details come in 3.4.' },

    { h: 'Why hide the data?', ek: ['3.3.A.1', '3.3.A.5'], b: [
      { cmp: [{ h: 'Public data', ok: false, pre: 'class Creature { public int hunger = 5; }\nCreature momo = new Creature();', code: 'momo.hunger = -500;', p: 'It compiles. Now the creature has a hunger of -500, and no one can say which class did it.' }, { h: 'Private data, public method', ok: true, pre: C + '\nCreature momo = new Creature("Momo", 5);', code: 'momo.eat(500);', p: 'The object protects itself. `eat` stops at 0, whatever anyone asks for.' }] },
      'This is **encapsulation**: the details stay inside the class, and other classes go through its methods. `private` means "only inside this class". `public` means "from anywhere".',
      { key: 'Instance variables are `private`. Constructors and the methods others need are `public`. On the free-response section, a `public` instance variable costs you a point.' }] },

    { h: 'The compiler is the guard', ek: ['3.3.A.1', '3.3.A.6'], b: [
      { bug: 'Creature momo = new Creature("Momo", 6);\nmomo.eat(2);\nmomo.hunger = 0;\nSystem.out.println(momo.getHunger());', line: 3, pre: C, ce: 1, q: 'This code is in **another class**. One line does not compile. Click it.', why: '`hunger has private access in Creature`. Code outside the class can use the constructor, `eat` and `getHunger`, but not `name` or `hunger`.', clue: 'That line uses only public members. Look for the line that touches a private variable.', fix: 'Creature momo = new Creature("Momo", 6);\nmomo.eat(6);\nSystem.out.println(momo.getHunger());' },
      { sort: ['Compiles', 'Does not compile'], q: 'Now sort these. Watch **where** each line is written.', items: [
        ['inside `Creature`: `hunger = 0;`', 0, 'A class may always use its own private data.'], ['inside `Zoo`: `momo.getHunger()`', 0], ['inside `Zoo`: `momo.name`', 1, '`name` is private to `Creature`.'], ['inside `Creature`: `eat(3);`', 0, 'Public methods also work from the inside.'], ['inside `Zoo`: `new Creature("Pixel", 2)`', 0, 'The constructor is public.']],
        why: '`private` is about the class the code is **written in**, not about which object it touches.' }] },

    { h: 'One blueprint, separate copies', ek: ['3.3.A.4'], b: [
      { step: C + `

Creature a = new Creature("Momo", 8);
Creature b = new Creature("Pixel", 3);
a.eat(5);
System.out.println(a.getHunger() + " " + b.getHunger());`, q: 'Step through and answer when it pauses. How many `hunger` variables are there?', quiz: [{ line: 24, v: 'a.hunger', q: 'What will `a`’s hunger be after this call?' }, { line: 25, out: 1 }] },
      'Each object gets **its own copy** of every instance variable. Feeding Momo does nothing to Pixel.'],
      n: 'Point at the two object boxes. The class has one definition of hunger, and the memory holds two variables called hunger.' },

    { h: 'Private methods: helpers nobody else sees', ek: ['3.3.A.6'], b: [
      { run: `public class Creature {
    private int hunger;
    private int energy;

    public Creature(int h, int e) {
        hunger = h;
        energy = e;
    }

    // write the private helper isWeak here


    public String play() {
        if (hunger > 7 || energy < 3) {
            return "too weak to play";
        }
        return "plays";
    }

    public String train() {
        if (hunger > 7 || energy < 3) {
            return "too weak to train";
        }
        return "trains";
    }
}`, q: 'The same condition appears twice. Move it into a **private** method `isWeak` that returns a `boolean`, and use it in `play` and `train`.',
        tests: [['Hungry creature', 'Creature c = new Creature(8, 9); System.out.println(c.play() + ", " + c.train());'], ['Tired creature', 'Creature c = new Creature(1, 2); System.out.println(c.play() + ", " + c.train());'], ['Exactly on the limits', 'Creature c = new Creature(7, 3); System.out.println(c.play() + ", " + c.train());']],
        must: [['private\\s+boolean\\s+isWeak\\s*\\(\\s*\\)', 'It works. Now add the helper: `private boolean isWeak()`.'], ['(?:isWeak\\s*\\(\\s*\\)[^]*){3}', 'It works. Call `isWeak()` in both methods.']],
        hint: ['The body can be a single return: the condition is already `true` or `false`.', '`return hunger > 7 || energy < 3;`'],
        sol: `public class Creature {
    private int hunger;
    private int energy;

    public Creature(int h, int e) {
        hunger = h;
        energy = e;
    }

    private boolean isWeak() {
        return hunger > 7 || energy < 3;
    }

    public String play() {
        if (isWeak()) {
            return "too weak to play";
        }
        return "plays";
    }

    public String train() {
        if (isWeak()) {
            return "too weak to train";
        }
        return "trains";
    }
}`, win: 'If the rule changes, you now edit one line. No other class can call `isWeak`, so you may even rename it.' }] },

    { h: 'Headers people get wrong', b: [
      { fill: `«public» «class» Snack {
    «private» String label;
    «private» int calories;

    «public» Snack(String s, int c) {
        label = s;
        calories = c;
    }

    «public» «int» getCalories() {
        «return» calories;
    }
}`, q: 'Fill in the missing words.', why: 'No parentheses after the class name, no return type on the constructor, and `private` on both variables.' },
      { trap: '`public class Snack()` and `public void Snack(String s, int c)` both appear in real exam answers every year. The first does not compile. The second is an ordinary method, so your object is never set up.' }] },

    { h: 'Write a class from its description', ek: ['3.3.A.4', '3.3.A.5'], b: [
      { run: `public class Backpack {
    // instance variables

    public Backpack(int maxItems) {
        max = maxItems;
        count = 0;
    }

    // method add

    // method isFull

    // method getCount
}`, q: 'A `Backpack` remembers the most items it can hold (`max`) and how many it holds now (`count`).\n\n- `add()` puts in one item. A full backpack ignores it.\n- `isFull()` returns whether the backpack is full.\n- `getCount()` returns how many items it holds now.',
        tests: [['A new backpack is not full', 'Backpack p = new Backpack(2); System.out.println(p.isFull());'], ['Two items fill a backpack of size 2', 'Backpack p = new Backpack(2); p.add(); System.out.print(p.isFull() + " "); p.add(); System.out.println(p.isFull());'], ['A full backpack ignores one more item', 'Backpack p = new Backpack(2); p.add(); p.add(); p.add(); System.out.println(p.getCount() + " " + p.isFull());'], ['Two backpacks do not share a count', 'Backpack p = new Backpack(1); Backpack q = new Backpack(1); p.add(); System.out.println(p.isFull() + " " + q.isFull());'], ['A backpack of size 0 is full at once', 'Backpack p = new Backpack(0); p.add(); System.out.println(p.isFull());']],
        must: [['private\\s+int\\s+(?:\\w+\\s*,\\s*)*max\\b', 'It passes the tests. Make the instance variables `private`.'], ['private\\s+int\\s+(?:\\w+\\s*,\\s*)*count\\b', 'It passes the tests. Make `count` private as well.']],
        hint: ['Two variables: `private int max;` and `private int count;`.', '`add` returns nothing, so it is `void`. Check `count < max` before adding.'],
        sol: `public class Backpack {
    private int max;
    private int count;

    public Backpack(int maxItems) {
        max = maxItems;
        count = 0;
    }

    public void add() {
        if (count < max) {
            count++;
        }
    }

    public boolean isFull() {
        return count == max;
    }

    public int getCount() {
        return count;
    }
}`, win: 'A complete class with private data. This is the skeleton of free-response question 2.' }] },

    { h: 'How the exam asks it', rest: ['Headers people get wrong', 'One blueprint, separate copies', 'Write a class from its description'], b: [
      { ask: 'Consider the following class. Which statement about access to `points` is true?', code: `public class Player {
    private int points;

    public Player() {
        points = 0;
    }

    public void score(int p) {
        points += p;
    }
}`, t: '3.3', sk: '2.B', look: ['The compiler is the guard'], o: ['Only code inside the `Player` class can use `points` directly.', 'Only the constructor can use `points` directly.', 'Any class that creates a `Player` object can use `points` directly.', 'No code can change `points` after the constructor runs.'], why: '`private` limits direct access to the declaring class. Every constructor and method of `Player` is inside that class.', no: ['`score` is also inside the class, and it changes `points`.', 'Creating the object does not open its private data.', '`score` changes it. Only `final` would prevent a change.'], v: 'man' },
      { ask: 'The following class is used by another class. Which code segment in that other class compiles?', t: '3.3', sk: '3.D', look: ['The compiler is the guard', 'u1-13/4 Does it fit?', 'u1-9/6 An answer, or only an action?'], code: `public class Player {
    private int points;

    public Player() {
        points = 0;
    }

    public void score(int p) {
        points += p;
    }
}`,
        o: ['```\nPlayer p = new Player();\np.score(10);', '```\nPlayer p = new Player();\np.points = 10;', '```\nPlayer p = new Player(10);', '```\nPlayer p = new Player();\nint n = p.score(10);'], why: '`score` is public and `void`, and it is called on an object with one `int`.', no: ['`points` is private to `Player`.', 'The only constructor takes no arguments.', '`score` is `void`, so it gives back nothing to store.'], v: { p: 1 } },
      { ask: 'A programmer changes the instance variables of a class from `public` to `private` and adds methods that check new values before storing them. What is the main benefit?', t: '3.3', sk: '1.A', look: ['Why hide the data?'],
        o: ['Other classes can no longer put an object into an invalid state.', 'The program uses less memory for each object.', 'Other classes can now change the variables directly.', 'The class no longer needs a constructor.'], why: 'All changes now go through code that belongs to the class, so the class can refuse bad values.', no: ['The same variables are stored either way.', 'This is the opposite of what `private` does.', 'The variables still need starting values.'], v: 'man' }] }
  ]
});
})();
