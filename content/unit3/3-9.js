(function () {
const BASE = `    private String name;
    private int power;
    private int health;

    public Creature(String name, int power) {
        this.name = name;
        this.power = power;
        health = 20;
    }

    public String getName() {
        return name;
    }

    public int getHealth() {
        return health;
    }`;
APCSA.lesson('u3-9', {
  topic: '3.9', title: 'The object says “me”', full: 'this Keyword', mins: 60,
  goal: 'Use `this` to reach the current object, tell apart two variables with the same name, and pass the current object to another method.',
  art: { viz: 'creature', label: 'Ready for the arena' },
  recap: ['What does `this` refer to inside `momo.attack(pixel)`?', 'What is the difference between `power = power;` and `this.power = power;`?', 'What does `other.hitBy(this)` pass?', 'Which kind of method has no `this`?'],
  home: 'Finish the arena. Then do practice set 3A on the Practice page, without a timer.',
  sum: ['`this` refers to the **current object**: the one before the dot in the call. In a constructor it is the object that is being built.', '`this.name = name;` stores the parameter in the instance variable. `name = name;` compiles and changes nothing in the object.', '`other.hitBy(this);` hands the current object to another method.', 'A class method (`static`) has no current object, so it has no `this`.'],
  scenes: [
    { b: ['Inside a method, an object sometimes has to talk about **itself**. The keyword for that is `this`.\n\nAt the end of the lesson your creature fights.'], n: 'Warm-up: ask for the bug in nap(int energy) from 3.8. Today we fix it without renaming the parameter.' },

    { h: 'You have seen it already', ek: ['3.9.A.1'], b: [
      { step: `public class Creature {
    private int health;
    public Creature(int h) { health = h; }

    public void heal(int n) {
        health += n;
        this.health += n;
    }
    public int getHealth() { return health; }
}

Creature a = new Creature(5);
Creature b = new Creature(9);
a.heal(2);
b.heal(1);
System.out.println(a.getHealth() + " " + b.getHealth());`, q: 'Look at the box called `this` in the method. Whom does it point at in the first call? In the second?', quiz: [{ line: 7, v: 'a.health' }, { line: 16, out: 1 }] },
      '`this` refers to the **current object**: the one before the dot in the call. `health` and `this.health` mean the same variable here.'] },

    { h: 'Two names, one winner', ek: ['3.9.A.1'], b: [
      { cmp: [{ h: 'The parameter talks to itself', ok: false, code: `public Creature(String name, int power) {
    name = name;
    power = power;
}`, frag: 1, p: 'It compiles. Both sides mean the parameter. The object keeps `null` and `0`.' }, { h: 'The object gets the value', ok: true, code: `public Creature(String name, int power) {
    this.name = name;
    this.power = power;
}`, frag: 1, p: '`this.name` is the instance variable. `name` is the parameter, because the nearer name wins.' }] },
      { fill: `public class Song {
    private String title;
    private int plays;

    public Song(String title, int plays) {
        this.title = «title»;
        «this.plays» = «plays»;
    }

    public void play() {
        «plays++|this.plays++|plays += 1|this.plays += 1|plays = plays + 1|this.plays = plays + 1|plays = this.plays + 1|this.plays = this.plays + 1»;
    }
}`, q: 'Complete the class. In `play`, add one to the play count.', why: 'In `play` nothing hides the instance variable, so `plays++` is enough. `this.plays++` is also correct.' }] },

    { h: 'Pass yourself along', ek: ['3.9.A.2'], b: [
      { step: `public class Creature {
${BASE}

    public void attack(Creature other) {
        other.hitBy(this);
    }

    public void hitBy(Creature attacker) {
        health -= attacker.power;
    }
}

Creature momo = new Creature("Momo", 6);
Creature pixel = new Creature("Pixel", 3);
momo.attack(pixel);
System.out.println(pixel.getHealth());`, q: 'In `attack`, `this` is Momo. Follow the arrow into `hitBy`.', quiz: [{ line: 32, out: 1 }] },
      '`other.hitBy(this)` hands over a reference to the current object. In `hitBy`, `this` is Pixel and `attacker` is Momo.'],
      n: 'Have the student say aloud at each step who "this" is. The switch between the two frames is the point.' },

    { h: 'Class methods have no me', ek: ['3.9.A.3'], b: [
      { bug: `public class Counter {
    private static int made = 0;
    private int id;

    public Counter() {
        made++;
        this.id = made;
    }

    public static void reset() {
        made = 0;
        this.id = 0;
    }
}`, line: 12, ce: 1, q: 'One line does not compile.', why: '`reset` is `static`. It is called on the class, so there is no current object and no `this`.', clue: 'A constructor always has a `this`.' },
      { sort: ['Has `this`', 'Has no `this`'], q: 'Which of these can use the keyword?', items: [['a constructor', 0], ['a non-`static` method, called as `momo.eat(3)`', 0], ['a `static` method', 1], ['the `main` method', 1, '`main` is `static` too.'], ['a private helper that is not `static`', 0]], why: '`static` means there is no current object, so there is no `this`. Constructors and all methods without `static` have one, even when the call has no dot.' }] },

    { h: 'The arena', b: [
      { run: `public class Creature {
${BASE}

    // hitBy: this creature loses as much health as the attacker's power.
    //        Health never goes below 0.

    // battle: this creature and other hit each other in turn.
    //         This creature hits first. A creature with 0 health
    //         cannot hit back. The method returns the winner.
}`, q: 'Write `public void hitBy(Creature attacker)` and `public Creature battle(Creature other)`. When all tests pass, create your own creatures below the class, for example `Creature rex = new Creature("Rex", 7);`. Let them battle and print the name of the winner.', tests: [['One hit', 'Creature a = new Creature("Momo", 6); Creature b = new Creature("Pixel", 3); b.hitBy(a); System.out.println(b.getHealth() + " " + a.getHealth());'], ['Health stops at 0', 'Creature a = new Creature("Rex", 50); Creature b = new Creature("Pixel", 3); b.hitBy(a); System.out.println(b.getHealth());'], ['Momo 6 against Pixel 3', 'Creature a = new Creature("Momo", 6); Creature b = new Creature("Pixel", 3); System.out.println(a.battle(b).getName() + " " + a.getHealth());'], ['The weaker one can start and still lose', 'Creature a = new Creature("Momo", 2); Creature b = new Creature("Pixel", 9); System.out.println(a.battle(b).getName() + " " + b.getHealth());'], ['Down to the last health point', 'Creature a = new Creature("Momo", 19); Creature b = new Creature("Pixel", 10); System.out.println(a.battle(b).getName() + " " + a.getHealth() + " " + b.getHealth()); Creature c = new Creature("Rex", 10); Creature d = new Creature("Kiki", 19); System.out.println(c.battle(d).getName() + " " + c.getHealth() + " " + d.getHealth());'], ['Equal powers: the first one wins', 'Creature a = new Creature("Momo", 5); Creature b = new Creature("Pixel", 5); System.out.println(a.battle(b).getName() + " " + a.getHealth());']],
        hint: ['In `battle`, loop while both have health above 0.', 'Inside the loop: `other.hitBy(this);` then, only if `other.health > 0`, `hitBy(other);`', 'After the loop, return `this` or `other`.'],
        sol: `public class Creature {
${BASE}

    public void hitBy(Creature attacker) {
        health -= attacker.power;
        if (health < 0) {
            health = 0;
        }
    }

    public Creature battle(Creature other) {
        while (health > 0 && other.health > 0) {
            other.hitBy(this);
            if (other.health > 0) {
                hitBy(other);
            }
        }
        if (health > 0) {
            return this;
        }
        return other;
    }
}`, win: 'You built a complete class with a constructor, private data, methods on two objects, and `this`. That is most of Unit 3 in one file. Only `static` is missing.' }],
      n: 'Let the student play with it. Useful questions: Which power beats 6 when starting second? What would have to change to make speed matter?' },

    { h: 'How the exam asks it', b: [
      { ask: 'Consider the following class. What is printed by the code segment `Room r = new Room(4, 5); r.setWidth(6); System.out.println(r.area());`?', code: `public class Room {
    private int width;
    private int depth;

    public Room(int width, int d) {
        this.width = width;
        depth = d;
    }

    public void setWidth(int width) {
        width = width;
    }

    public int area() {
        return this.width * depth;
    }
}`, t: '3.9', sk: '3.B', look: ['Two names, one winner'], o: ['20', '30', '24', '0'], why: '`width = width;` assigns the parameter to itself, so the room keeps width 4. The area is 4 * 5.', no: ['30 would need `this.width = width;` in `setWidth`.', '24 is 4 * 6, but nothing stores the 6 and depth is 5.', 'The constructor uses `this.width`, so the width is set correctly at first.'], v: { e: 'Room r = new Room(4, 5); r.setWidth(6); System.out.println(r.area());' } },
      { ask: 'The class `Team` has the method `public void add(Player p)`. Which statement, written inside an instance method of the class `Player`, adds the current player to the team `t`?', t: '3.9', sk: '2.B', look: ['Pass yourself along'], pre: 'class Team { private Player last; public void add(Player p) { last = p; } public Player getLast() { return last; } }', code: `public class Player {
    public void join(Team t) {
        /* missing statement */
    }
}`, o: ['`t.add(this);`', '`this.add(t);`', '`t.add(Player);`', '`t.add(new Player());`'], why: '`this` is a reference to the current `Player`, which is what `add` needs.', no: ['`add` belongs to `Team`, not to `Player`.', '`Player` is the name of a class, not an object.', 'That adds a different, new player.'], v: { x: 'true', w: 'Team t = new Team(); Player p = new Player(); p.join(t); System.out.print(t.getLast() == p);' } },
      { ask: 'Which statement about the keyword `this` is true?', t: '3.9', sk: '3.D', look: ['Class methods have no me', 'You have seen it already'], o: ['It can be used in a constructor to refer to the object being constructed.', 'It can be used in a `static` method to refer to the class.', 'It must be used every time an instance variable is accessed.', 'It creates a copy of the current object.'], why: 'Inside a constructor or an instance method, `this` holds a reference to the current object.', no: ['Class methods have no `this`.', 'It is needed only when a local name hides the instance variable.', 'It is a reference. No copy is made.'], v: 'man' }] }
  ]
});
})();
