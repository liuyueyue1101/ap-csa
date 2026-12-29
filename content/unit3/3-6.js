(function () {
const CR = `public class Creature {
    private String name;
    private int food;

    public Creature(String n, int f) {
        name = n;
        food = f;
    }

    public int getFood() {
        return food;
    }`;
APCSA.lesson('u3-6', {
  topic: '3.6', title: 'Handing over an object', full: 'Methods: Passing and Returning References of an Object', mins: 65,
  goal: 'Predict what happens when an object is passed to a method or returned from one, and write methods that work with **two objects**.',
  art: { viz: 'creature', label: 'It is about to meet another one' },
  recap: ['What exactly is copied when an object is passed as an argument?', 'Why does `other = new Creature(...)` inside a method not change the caller’s object?', 'When may a method use `other.food` even though `food` is private?', 'What does an accessor return when the instance variable is an object?'],
  home: 'Write a method for your creature that takes another creature as a parameter and changes both. Draw the boxes and arrows for one call.',
  sum: ['Java copies the value in the variable. For an object this value is the **reference**, so parameter and argument lead to the same object.', 'A method can change an object that it receives. Do this only when the description asks for it.', '`a = new Lamp(100);` inside a method moves only the local arrow. The caller notices nothing.', 'Code in a class may use the private variables of **every** object of that class, as in `other.food`. For an object of another class it needs the public methods.', 'If an accessor returns an object, it returns a reference to the original. Whoever gets it can change the object. A `String` is safe, because it can never change.'],
  scenes: [
    { b: ['A primitive argument is copied. What about a whole creature?\n\nThe rule stays the same: **the value in the variable is copied**. For an object, that value is a reference, an arrow.'], n: 'Warm-up: "What happened to the caller’s bites variable last time?" Then ask for a prediction: same for objects?' },

    { h: 'Two arrows, one object', ek: ['3.6.A.1'], b: [
      { step: `${CR}

    public void give(Creature other, int amount) {
        food -= amount;
        other.food += amount;
    }
}

Creature momo = new Creature("Momo", 9);
Creature pixel = new Creature("Pixel", 1);
momo.give(pixel, 4);
System.out.println(momo.getFood() + " " + pixel.getFood());`, q: 'When `give` starts, look at `other` and at `pixel`. Where do both arrows point?', quiz: [{ line: 16, v: 'pixel.food', q: 'How much food will Pixel have after line 16?' }, { line: 23, out: 1 }] },
      'The parameter gets a **copy of the reference**. No second creature is made. Both names lead to the same object, so the change is still there after the method ends.\n\nSo a method **can** change an object that it receives. Do this only when its description asks for it.'] },

    { h: 'Moving the arrow is not changing the object', ek: ['3.6.A.1'], b: [
      { step: `class Lamp {
    private int level;
    public Lamp(int n) { level = n; }
    public void setLevel(int n) { level = n; }
    public int getLevel() { return level; }
}

public static void change(Lamp a) {
    a.setLevel(7);
    a = new Lamp(100);
    a.setLevel(50);
}

Lamp desk = new Lamp(1);
change(desk);
System.out.println(desk.getLevel());`, q: 'Line 9 uses the arrow. Line 10 replaces the arrow. Predict the output before you reach the end.', quiz: [{ line: 16, out: 1 }] },
      { cmp: [{ h: 'Uses the object', p: '`a.setLevel(7);`\n\nFollows the arrow and changes what is there. The caller sees it.' }, { h: 'Replaces the reference', p: '`a = new Lamp(100);`\n\nPoints the local arrow somewhere else. The caller never notices.' }] }],
      n: 'This is the single most missed idea in Unit 3. Have the student draw the arrows on paper for lines 9, 10 and 11, then compare with the screen.' },

    { h: 'Same class, no walls', ek: ['3.6.A.3'], b: [
      { sort: ['Compiles', 'Does not compile'], q: '`food` is private in `Creature`. `volume` is private in `Radio`.', items: [
        ['in `Creature`: `other.food` where `other` is a `Creature`', 0, 'Same class, so private members are open, even in a different object.'], ['in `Creature`: `r.volume` where `r` is a `Radio`', 1, '`Radio` is another class. Ask it through a public method.'], ['in `Creature`: `other.getFood()`', 0], ['in `Zoo`: `momo.food`', 1], ['in `Radio`: `volume = 3;`', 0]], why: 'A method may use the private data of a parameter only when the parameter has the **same type as the class the method is in**.' },
      { exam: 'If the exam gives you another class and lists its public methods, use those methods. Writing `item.price` for a class you do not own loses the point.' }] },

    { h: 'What comes back is also an arrow', ek: ['3.6.A.2'], b: [
      { predict: `class Spot {
    private int x;
    public Spot(int start) { x = start; }
    public void move(int d) { x += d; }
    public int getX() { return x; }
}
class Creature {
    private Spot home;
    public Creature(int x) { home = new Spot(x); }
    public Spot getHome() { return home; }
}

Creature momo = new Creature(10);
Spot s = momo.getHome();
s.move(5);
System.out.println(momo.getHome().getX());`, q: '`getHome` looks like a harmless accessor. What is printed?', why: 'It returns the **reference**, not a new copy. The outside world can now move Momo’s home, although `home` is private. Returning `new Spot(home.getX())` would close the hole.' },
      { tip: 'A `String` is safe to return. It cannot be changed, so a shared reference does no harm.' }] },

    { h: 'Compare two objects', b: [
      'Inside a method, `this` is the object before the dot in the call. (More about it in 3.9.) `this == other` only asks whether both names lead to the same object. To compare what is inside, compare the variables: numbers with `==` or `>`, Strings with `equals`.',
      { run: `${CR}

    // write richerThan

    // write shareWith
}`, q: '- `richerThan(Creature other)` returns `true` if this creature has **more** food than `other`.\n- `shareWith(Creature other)` moves food one piece at a time from the richer creature to the poorer one until they differ by at most 1.', tests: [['More food', 'System.out.println(new Creature("A", 5).richerThan(new Creature("B", 3)));'], ['Equal is not richer', 'System.out.println(new Creature("A", 3).richerThan(new Creature("B", 3)));'], ['Share 9 and 2', 'Creature a = new Creature("A", 9); Creature b = new Creature("B", 2); a.shareWith(b); System.out.println(a.getFood() + " " + b.getFood());'], ['Share 8 and 2', 'Creature a = new Creature("A", 8); Creature b = new Creature("B", 2); a.shareWith(b); System.out.println(a.getFood() + " " + b.getFood());'], ['Share when the other is richer', 'Creature a = new Creature("A", 1); Creature b = new Creature("B", 7); a.shareWith(b); System.out.println(a.getFood() + " " + b.getFood());'], ['Already fair', 'Creature a = new Creature("A", 4); Creature b = new Creature("B", 5); a.shareWith(b); System.out.println(a.getFood() + " " + b.getFood());']],
        hint: ['`return food > other.food;` is a complete body for the first one.', 'In `shareWith`, use two loops: one for when `this` creature has at least 2 more, one for when `other` has at least 2 more.'],
        sol: `${CR}

    public boolean richerThan(Creature other) {
        return food > other.food;
    }

    public void shareWith(Creature other) {
        while (food - other.food > 1) {
            food--;
            other.food++;
        }
        while (other.food - food > 1) {
            other.food--;
            food++;
        }
    }
}`, win: 'Two objects, one method, both changed correctly.' }] },

    { h: 'Return one of the objects', b: [
      { run: `class Song {
    private String title;
    private int seconds;
    public Song(String t, int s) { title = t; seconds = s; }
    public int getSeconds() { return seconds; }
    public String getTitle() { return title; }
}

// write the method longer here`, q: 'Write `public static Song longer(Song a, Song b)`. It returns the song that lasts longer. If they are equal, it returns `a`.', tests: [['b is longer', 'System.out.println(longer(new Song("Up", 180), new Song("Down", 200)).getTitle());'], ['a is longer', 'System.out.println(longer(new Song("Up", 240), new Song("Down", 200)).getTitle());'], ['equal returns a', 'System.out.println(longer(new Song("Up", 200), new Song("Down", 200)).getTitle());'], ['it returns the same object, not a copy', 'Song x = new Song("Up", 1); Song y = new Song("Down", 2); System.out.println(longer(x, y) == y);']],
        hint: ['`longer` is not inside `Song`, so use `getSeconds()`.', 'The return type is `Song`: return the reference `a` or `b` itself.'],
        sol: `class Song {
    private String title;
    private int seconds;
    public Song(String t, int s) { title = t; seconds = s; }
    public int getSeconds() { return seconds; }
    public String getTitle() { return title; }
}

public static Song longer(Song a, Song b) {
    if (b.getSeconds() > a.getSeconds()) {
        return b;
    }
    return a;
}`, win: 'The method hands back an arrow to one of the two songs.' }] },

    { h: 'How the exam asks it', rest: ['What comes back is also an arrow'], b: [
      { ask: 'Consider the following class and method. What is printed by the code segment `Box b = new Box(2); adjust(b); System.out.println(b.getSize());`?', code: `public class Box {
    private int size;
    public Box(int s) { size = s; }
    public int getSize() { return size; }
    public void grow(int n) { size += n; }
}

public static void adjust(Box x) {
    x.grow(3);
    Box y = x;
    y.grow(4);
    x = new Box(1);
    x.grow(10);
}`, t: '3.6', sk: '3.C', look: ['Moving the arrow is not changing the object', 'Two arrows, one object'], o: ['9', '2', '5', '11'], why: '`x` and `y` both refer to the caller’s box: 2 + 3 + 4 is 9. Then `x` moves to a new box, and growing that one does not affect `b`.', no: ['The method receives a reference, so `grow` does change the caller’s object.', '`y` refers to the same box, so its `grow(4)` counts too.', '11 is the size of the new box that only `x` can reach.'], v: { e: 'Box b = new Box(2); adjust(b); System.out.println(b.getSize());' } },
      { ask: 'The method `sameTeam` is in the class `Player`. It should return `true` if this player and `other` are on the same team. Which expression can replace the missing expression?', code: `public class Player {
    private String team;

    public Player(String t) {
        team = t;
    }

    public boolean sameTeam(Player other) {
        return /* missing expression */;
    }
}`, t: '3.6', sk: '2.C', look: ['Same class, no walls', 'Compare two objects'], o: ['`team.equals(other.team)`', '`other.equals(team)`', '`this == other`', '`Player.team.equals(other.team)`'], why: 'Both `team` variables are accessible because `other` is also a `Player`, and `equals` compares the text.', no: ['This compares a `Player` with a `String`, which is never equal.', 'Two different players can be on the same team. This asks whether they are the same object.', '`team` belongs to objects, not to the class, so this does not compile.'], v: { x: 'true false', w: 'Player a = new Player("red"); Player b = new Player(new String("red")); System.out.println(a.sameTeam(b) + " " + a.sameTeam(new Player("blue")));' } },
      { ask: 'Consider the following method in a class other than `Account`. The `Account` class has a private `double` variable `balance`, a public method `getBalance()`, and a public method `deposit(double amt)`. Which statement about the method is true?', code: `public static void bonus(Account a) {
    a.deposit(a.getBalance() * 0.1);
}`, pre: 'class Account { private double balance; public Account(double b) { balance = b; } public double getBalance() { return balance; } public void deposit(double amt) { balance += amt; } }', t: '3.6', sk: '4.A', look: ['Two arrows, one object', 'Same class, no walls'], o: ['It increases the balance of the caller’s account by 10 percent.', 'It has no effect on the caller’s account, because `a` is a copy of the account.', 'It does not compile, because `balance` is private.', 'It sets the balance of the caller’s account to 10 percent of its value.'], why: '`a` refers to the same account the caller has, and only public methods are used.', no: ['The reference is copied, not the account.', 'The method never names `balance`. It uses the public methods.', '`deposit` adds the amount. It does not replace the balance.'], v: { same: ['110.0', '100.0', null, '10.0'], is: 'a.getBalance()', in: ['Account a = new Account(100); bonus(a);'] } }] }
  ]
});
})();
