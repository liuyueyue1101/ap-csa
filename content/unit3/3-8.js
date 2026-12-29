APCSA.lesson('u3-8', {
  topic: '3.8', title: 'Where a variable lives', full: 'Scope and Access', mins: 60,
  goal: 'Tell where every variable can be used, and spot a local variable that hides an instance variable.',
  art: { code: `if (hunger > 5) {
    int snacks = 3;
}
System.out.println(snacks);`, frag: 1, hl: [4], cap: 'too late, snacks is gone' },
  recap: ['Where does a local variable stop existing?', 'Are parameters local variables?', 'A method has a local `size` and the class has an instance variable `size`. Which one does the name `size` mean?', 'Why can a local variable never be `private`?'],
  home: 'Take one method from an earlier lesson. Draw a box around the part of the code where each variable can be used.',
  sum: ['**Scope** is the part of the code where a name means something. Outside it, the compiler says “cannot find symbol”.', 'A local variable lives from its declaration to the `}` of its block. The `i` of a `for` loop ends with the loop, a parameter with its method.', 'A sum or a counter (an **accumulator**) that is declared inside the loop starts over in every pass. Declare it **before** the loop.', 'A local variable or parameter hides an instance variable with the same name. The nearer name wins.', '`public` and `private` are for the parts of a class. A local variable has neither.'],
  scenes: [
    { b: ['Every variable has a **scope**: the part of the code where its name means something. Outside the scope, the name does not exist.\n\nA scope error shows up as "cannot find symbol", the same message you get for a misspelled name.'], n: 'Warm-up: "Whose name?" from 3.7. Today the question is "which one, and is it still alive?"' },

    { h: 'A block is a room', ek: ['3.8.A.1'], b: [
      { side: [[{ code: `public int feedAll(int snacks) {
    int total = 0;
    for (int i = 0; i < snacks; i++) {
        int size = i * 2;
        total += size;
    }
    return total;
}` }], [{ pairs: [['`snacks`', 'lines 1 to 8'], ['`total`', 'lines 2 to 8'], ['`i`', 'lines 3 to 6'], ['`size`', 'lines 4 to 6, new in every pass']], q: 'Where can each name be used?', why: 'A **local variable** lives from its declaration to the closing brace of its block. Parameters are local variables of the whole method.' }]] },
      { key: 'Find the last `{` before the declaration that is **still open**: its `}` has not come yet. The variable dies at that `}`. Two exceptions: the `i` of a `for` loop dies at the `}` of that loop, and a parameter dies at the `}` of its method.' }] },

    { h: 'Out of the room, out of reach', ek: ['3.8.A.1'], b: [
      { bug: `int hunger = 8;
if (hunger > 5) {
    int snacks = hunger - 5;
    hunger -= snacks;
}
System.out.println("ate " + snacks);`, line: 6, ce: 1, q: 'Click the line that does not compile.', why: '`snacks` was declared inside the `if` block and disappeared at line 5. Declare it before the `if` if you need it afterwards.', clue: 'Every name it uses is in scope.' },
      { run: `public static int countBig(int a, int b, int c) {
    if (a > 10) {
        int count = 1;
    }
    if (b > 10) {
        count++;
    }
    if (c > 10) {
        count++;
    }
    return count;
}`, q: 'This method should count how many of the three values are above 10. Run it, read the error, and fix the scope.', tests: [['All three', 'System.out.println(countBig(11, 11, 11));'], ['None', 'System.out.println(countBig(10, 10, 10));'], ['Only the last', 'System.out.println(countBig(10, 2, 30));']], hint: ['`count` must exist in the whole method, even when `a` is small.', 'Declare `int count = 0;` as the first line.'],
        sol: `public static int countBig(int a, int b, int c) {
    int count = 0;
    if (a > 10) {
        count++;
    }
    if (b > 10) {
        count++;
    }
    if (c > 10) {
        count++;
    }
    return count;
}`, win: 'Declare a counter **outside** the block that changes it.' }] },

    { h: 'Reborn in every pass', b: [
      { step: `int day = 1;
while (day <= 3) {
    int steps = 0;
    steps += 100;
    day++;
}
int total = 0;
for (int d = 1; d <= 3; d++) {
    total += 100;
}
System.out.println(total);`, q: 'Compare `steps`, declared inside the loop, with `total`, declared before the loop.', quiz: [{ line: 4, hit: 3, v: 'steps', q: 'Third pass. What will `steps` be after this line?' }, { line: 11, out: 1 }] },
      { trap: 'A sum or a counter (an **accumulator**) that is declared inside the loop starts over in every pass. In a free-response answer this costs the point for counting or adding up.' }] },

    { h: 'The nearer name wins', ek: ['3.8.A.2'], b: [
      { predict: `public class Creature {
    private int energy = 10;

    public void nap(int energy) {
        energy += 5;
    }

    public void sleep(int hours) {
        energy += hours;
    }

    public int getEnergy() {
        return energy;
    }
}

Creature c = new Creature();
c.nap(3);
System.out.println(c.getEnergy());
c.sleep(3);
System.out.println(c.getEnergy());`, q: 'One of these methods does nothing useful. Predict both lines.', why: 'In `nap`, the parameter `energy` **hides** the instance variable, so line 5 changes the parameter. In `sleep` there is no local `energy`, so the name means the instance variable.' },
      'When a local variable or parameter has the same name as an instance variable, the name means the **local** one inside that method.'],
      n: 'Step through it afterwards: the frame shows an energy box and the object shows another energy box. The way to reach the hidden one is the topic of 3.9.' },

    { h: 'Local variables have no access modifier', ek: ['3.8.A.1'], b: [
      { sort: ['Local variable', 'Instance variable', 'Class variable'], q: 'Sort by where the declaration stands and how it is written.', items: [
        ['`int sum = 0;` as the first line of a method', 0], ['`private int sum;` in the class, outside all methods', 1], ['the parameter `n` in `public void add(int n)`', 0], ['`private static int sum;` in the class', 2], ['`i` in `for (int i = 0; ...)`', 0]], why: '`public` and `private` are only for members of the class. `private int sum = 0;` inside a method does not compile.' },
      { ask: 'Consider the following class. Where can the variable `bonus` be used?', code: `public class Game {
    private int score;

    public void finish(boolean won) {
        if (won) {
            int bonus = 50;
            score += bonus;
        }
        score += 1;
    }
}`, t: '3.8', sk: '3.D', o: ['Only inside the `if` block, after its declaration', 'Anywhere in the `finish` method', 'Anywhere in the `Game` class', 'Inside the `if` block and in the statement `score += 1;`'], why: 'Its block is the body of the `if`.', no: ['The method is a larger block. `bonus` was declared in the smaller one.', 'Only instance and class variables reach that far.', 'That statement comes after the closing brace.'], v: 'man' }] },

    { h: 'Fix a class', b: [
      { run: `public class StepCounter {
    private int steps;
    private int goal;

    public StepCounter(int goal) {
        int steps = 0;
        goal = goal;
    }

    public void walk(int amount) {
        int steps = steps + amount;
    }

    public boolean reached() {
        return steps >= goal;
    }

    public int left() {
        if (steps < goal) {
            int diff = goal - steps;
        }
        return diff;
    }
}`, q: 'Four scope mistakes in one class. `left()` should return how many steps are missing, or 0. Fix everything without changing any header except parameter names.', tests: [['A new counter with goal 10', 'StepCounter s = new StepCounter(10); System.out.println(s.reached() + " " + s.left());'], ['Walk 4 and 3', 'StepCounter s = new StepCounter(10); s.walk(4); s.walk(3); System.out.println(s.reached() + " " + s.left());'], ['Exactly at the goal', 'StepCounter s = new StepCounter(7); s.walk(7); System.out.println(s.reached() + " " + s.left());'], ['Pass the goal', 'StepCounter s = new StepCounter(5); s.walk(9); System.out.println(s.reached() + " " + s.left());']],
        hint: ['Rename the constructor parameter so that it does not hide `goal`.', 'Remove `int` wherever a line should change an instance variable.', 'Declare `diff` before the `if` and start it at 0.'],
        sol: `public class StepCounter {
    private int steps;
    private int goal;

    public StepCounter(int g) {
        steps = 0;
        goal = g;
    }

    public void walk(int amount) {
        steps = steps + amount;
    }

    public boolean reached() {
        return steps >= goal;
    }

    public int left() {
        int diff = 0;
        if (steps < goal) {
            diff = goal - steps;
        }
        return diff;
    }
}`, win: 'All four fixed: two hidden instance variables, one accidental local, one variable that died too early.' }] },

    { h: 'How the exam asks it', rest: ['Reborn in every pass'], b: [
      { ask: 'Consider the following class. What is printed by the code segment `Cup c = new Cup(); c.fill(4); c.fill(2); System.out.println(c.getAmount());`?', code: `public class Cup {
    private int amount = 1;

    public void fill(int n) {
        int amount = 0;
        amount += n;
    }

    public int getAmount() {
        return amount;
    }
}`, t: '3.8', sk: '3.B', look: ['The nearer name wins', 'u3-4/5 Three constructors that do nothing'], o: ['1', '0', '2', '7'], why: '`fill` changes only its own local `amount`. The instance variable is still 1.', no: ['The instance variable is never set to 0. The local one is.', '2 is the last value of the local variable, which is already gone.', 'That would be right without the local declaration.'], v: { e: 'Cup c = new Cup(); c.fill(4); c.fill(2); System.out.println(c.getAmount());' } },
      { ask: 'Consider the following method. Why does it not compile?', code: `public static int sumTo(int n) {
    for (int i = 1; i <= n; i++) {
        int sum = 0;
        sum += i;
    }
    return sum;
}`, t: '3.8', sk: '3.D', look: ['Out of the room, out of reach', 'A block is a room'], o: ['`sum` is declared inside the loop and does not exist after it.', '`n` is a parameter and cannot be used in a loop condition.', '`sum` must be declared `private` before it can be returned.', '`i` must be declared before the loop.'], why: 'The scope of `sum` ends with the loop body. It must be declared before the loop, which also stops it from being reset.', no: ['Parameters can be used anywhere in the method.', 'Local variables cannot have access modifiers.', 'Declaring `i` in the loop header is normal.'], v: 'ce' },
      { ask: 'In which of these places can a variable be declared `private`?', t: '3.8', sk: '3.D', look: ['Local variables have no access modifier'], o: ['Outside all methods and constructors', 'In the parameter list of a method', 'Inside the body of a constructor', 'Inside the body of a loop'], why: 'Access modifiers are for members of the class. Everything declared in a header or a body is local.', no: ['Parameters are local variables.', 'A variable declared there is local to the constructor.', 'That is the most local place of all.'], v: 'man' }] }
  ]
});
