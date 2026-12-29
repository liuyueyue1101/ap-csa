APCSA.lesson('u3-7', {
  topic: '3.7', title: 'What the whole class shares', full: 'Class Variables and Methods', mins: 60,
  goal: 'Use `static` variables and methods for things that belong to the **class**, and `final` for values that never change.',
  art: { code: `public class Creature {
    private static int count = 0;
    private String name;
}`, hl: [2], cap: 'one of these is shared' },
  recap: ['How many copies of a `static` variable exist after 100 objects are created?', 'Why can a `static` method not use an instance variable directly?', 'How do you call a public static method from another class?', 'What does `final` prevent?'],
  home: 'Add a class variable that counts your creatures and a constant for the highest energy. Decide for each one: public or private?',
  sum: ['`static` means: belongs to the class. A **class variable** exists once, no matter how many objects there are.', 'To count objects, make the counter a class variable and add 1 in the constructor. `b = a;` copies a reference and creates nothing.', 'A **class method** has no object. It can use class variables. It reaches instance variables only through an object, for example one that it gets as a parameter.', 'From another class, write the class name first: `Math.sqrt(2)`, `Creature.MAX_ENERGY`.', '`final`: the value is set once and never changes. Constants are usually `public static final` and written in capitals.'],
  scenes: [
    { b: ['On your paper design you wrote one fact that **all** creatures share. Who should store "how many creatures exist"? Not Momo. Not Pixel. The **class** itself.'], n: 'Warm-up: go back to the sorting activity in 3.1, "one per creature or one for the whole class". Today that question gets its Java keyword.' },

    { h: 'One shared copy', ek: ['3.7.B.1', '3.7.A.2'], b: [
      { step: `public class Creature {
    private static int count = 0;
    private String name;

    public Creature(String n) {
        name = n;
        count++;
    }

    public static int getCount() {
        return count;
    }
}

Creature a = new Creature("Momo");
Creature b = new Creature("Pixel");
Creature c = b;
System.out.println(Creature.getCount());`, q: 'The box "class Creature" holds the shared variable. Watch it when each constructor runs.', quiz: [{ line: 18, out: 1, q: 'Three variables: a, b and c. What will the count be?' }] },
      '`static` before the type makes a **class variable**. There is one copy, no matter how many objects exist. `c = b` copies an arrow, so no constructor runs and the count stays put.'] },

    { h: 'Forget `static` and see', b: [
      { predict: `public class Creature {
    private int count = 0;

    public Creature() {
        count++;
    }

    public int getCount() {
        return count;
    }
}

Creature a = new Creature();
Creature b = new Creature();
Creature c = new Creature();
System.out.println(c.getCount());`, q: 'Same idea without the word `static`. What is printed?', why: 'Every creature has its **own** `count`, and each one goes from 0 to 1 once. Nobody knows about the others.' }] },

    { h: 'Class methods have no object', ek: ['3.7.A.1', '3.7.A.2'], b: [
      { sort: ['Allowed', 'Does not compile'], q: 'You are writing the body of `public static void report()` inside `Creature`. Which lines are allowed?', items: [
        ['`System.out.println(count);` where `count` is static', 0], ['`System.out.println(name);` where `name` is an instance variable', 1, 'Whose name? A class method has no current object.'], ['`eat(3);` where `eat` is an instance method', 1, 'Who should eat? There is no object.'], ['`count = 0;`', 0], ['`getCount();` where `getCount` is static', 0], ['`Creature c = new Creature("Bo"); c.eat(3);`', 0, 'Now there is an object to use.']], why: 'A `static` method sees class variables and other class methods. To touch instance data it needs an **object**, usually one passed in as a parameter.' },
      { trap: 'If a class method uses `name`, the compiler says: *non-static variable name cannot be referenced from a static context*. It means the variable called `name`. Read the sentence as "Whose name?"' },
      'The other way around there is no problem: a method without `static` may use both kinds, here `name` and `count`. It has an object, and there is only one copy of the class variable. So Java always knows which one is meant.'] },

    { h: 'Give it objects, and it can compare them', ek: ['3.7.A.1'], b: [
      { run: `public class Creature {
    private String name;
    private int power;

    public Creature(String n, int p) {
        name = n;
        power = p;
    }

    public String getName() {
        return name;
    }

    // write the static method winner here
}`, q: 'Write `public static Creature winner(Creature a, Creature b)`. It returns the creature with more power. In a tie, return `null`.', tests: [['a wins', 'System.out.println(Creature.winner(new Creature("Momo", 8), new Creature("Pixel", 5)).getName());'], ['b wins', 'System.out.println(Creature.winner(new Creature("Momo", 2), new Creature("Pixel", 5)).getName());'], ['a tie gives null', 'System.out.println(Creature.winner(new Creature("Momo", 5), new Creature("Pixel", 5)));']], must: [['static\\s+Creature\\s+winner', 'The header must be `public static Creature winner(Creature a, Creature b)`.']], hint: ['The method is inside `Creature`, so `a.power` is allowed.', 'Three cases: `a` larger, `b` larger, neither.'],
        sol: `public class Creature {
    private String name;
    private int power;

    public Creature(String n, int p) {
        name = n;
        power = p;
    }

    public String getName() {
        return name;
    }

    public static Creature winner(Creature a, Creature b) {
        if (a.power > b.power) {
            return a;
        } else if (b.power > a.power) {
            return b;
        }
        return null;
    }
}`, win: 'Called as `Creature.winner(a, b)`. It is a question about the pair, so it belongs to the class.' }] },

    { h: 'Use the class name', ek: ['3.7.B.2', '3.7.B.3'], b: [
      { side: [[{ code: `public class Creature {
    public static final int MAX_ENERGY = 100;
    private int energy;

    public Creature() {
        energy = MAX_ENERGY;
    }
}` }], ['From another class, a **public** class variable is reached through the class name: `Creature.MAX_ENERGY`. You already do this with `Integer.MAX_VALUE` and `Math.sqrt`.\n\n`final` means the value can be set once and never changed. Constants are usually `public static final` and written in capitals.', { bug: `System.out.println(Creature.MAX_ENERGY);
int half = Creature.MAX_ENERGY / 2;
Creature.MAX_ENERGY = 200;
System.out.println(half);`, pre: 'class Creature { public static final int MAX_ENERGY = 100; }', line: 3, ce: 1, q: 'Which line does not compile?', why: 'A `final` variable cannot be assigned again. Making a constant public is safe for exactly this reason.', clue: 'It only reads the constant.' }]] }] },

    { h: 'Hand out ID numbers', ek: ['3.7.B.1'], b: [
      { run: `public class Ticket {
    // a class variable for the next number
    // an instance variable for this ticket's number

    public Ticket() {

    }

    public int getNumber() {
        return 0;
    }
}`, q: 'The first ticket ever made has number 1, the next has 2, and so on. Each ticket keeps its number forever.', tests: [['Three tickets', 'Ticket a = new Ticket(); Ticket b = new Ticket(); Ticket c = new Ticket(); System.out.println(a.getNumber() + " " + b.getNumber() + " " + c.getNumber());'], ['Asking twice does not change it', 'Ticket a = new Ticket(); int x = a.getNumber(); int y = a.getNumber(); System.out.println(x == y);']], must: [['private\\s+static\\s+int', 'Use a `private static int` for the shared next number.']], hint: ['One variable is `static` and grows. The other is not `static` and keeps a copy.', 'In the constructor: `number = next; next++;`'],
        sol: `public class Ticket {
    private static int next = 1;
    private int number;

    public Ticket() {
        number = next;
        next++;
    }

    public int getNumber() {
        return number;
    }
}`, win: 'A shared counter plus a private copy: this is how a class numbers its own objects. In free-response question 2, never make the data of each object `static`: that loses the point.' }] },

    { h: 'How the exam asks it', rest: ['Hand out ID numbers'], b: [
      { ask: 'Consider the following class. What is printed by the code segment `Pen a = new Pen(3); Pen b = new Pen(4); a.use(); System.out.println(a.info() + " " + b.info());`?', code: `public class Pen {
    private static int total = 0;
    private int ink;

    public Pen(int i) {
        ink = i;
        total += i;
    }

    public void use() {
        ink--;
        total--;
    }

    public String info() {
        return ink + "/" + total;
    }
}`, t: '3.7', sk: '3.B', look: ['One shared copy', 'Forget `static` and see'], o: ['`2/6 4/6`', '`2/6 4/7`', '`2/2 4/4`', '`2/7 4/7`'], why: '`total` is shared: 0 + 3 + 4 - 1 is 6, and both objects report the same 6.', no: ['There is only one `total`, so both pens must show the same number after the slash.', 'That would be right if `total` were an instance variable.', '`use` also lowers `total`.'], v: { e: 'Pen a = new Pen(3); Pen b = new Pen(4); a.use(); System.out.println(a.info() + " " + b.info());' } },
      { ask: 'In the following class, which method does not compile?', code: `public class Shop {
    private static double taxRate = 0.05;
    private double price;

    public double withTax() {
        return price * (1 + taxRate);
    }

    public static void setRate(double r) {
        taxRate = r;
    }

    public static double taxOn(Shop s) {
        return s.price * taxRate;
    }

    public static double cost() {
        return price + taxRate;
    }
}`, t: '3.7', sk: '3.D', look: ['Class methods have no object', 'Give it objects, and it can compare them'], o: ['`cost`', '`withTax`', '`setRate`', '`taxOn`'], why: '`cost` is a class method that uses the instance variable `price` without an object.', no: ['An instance method may use both kinds of variables.', 'A class method may change a class variable.', 'It uses the `price` of the object passed as a parameter, which is allowed.'], v: 'ce' },
      { ask: 'A `Library` class should let other classes read the maximum number of loans, which is always 10, but never change it. Which declaration is best?', t: '3.7', sk: '2.B', look: ['Use the class name'], o: ['`public static final int MAX_LOANS = 10;`', '`public static int MAX_LOANS = 10;`', '`private static final int MAX_LOANS = 10;`', '`private int MAX_LOANS = 10;`'], why: 'Public so that others can read it, static because one copy is enough, final so that nobody can change it.', no: ['Without `final`, any class can assign a new value.', 'Other classes could not read it.', 'Private, one copy per object, and changeable inside the class.'], v: 'man' }] }
  ]
});
