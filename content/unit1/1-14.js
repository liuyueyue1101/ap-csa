(function () {
/* a safe that opens with 7, then 3. The dial keeps its place between two calls */
const SAFE = `class Safe {
    private int dial = 0; private String code = "";
    public void turn(int n) { dial = (dial + n) % 10; }
    public void press() { code += dial; }
    public int getDial() { return dial; }
    public boolean isOpen() { return code.equals("73"); }
}`;
const LIFT = `public class Elevator {
    private int floor = 0;

    public void up(int n) {
        floor += n;
    }

    public void down(int n) {
        floor -= n;
    }

    public int getFloor() {
        return floor;
    }
}`;
/* four in a row, seen from the front. With yellowAnswers the computer plays Yellow: it blocks if Red could win with the next drop */
const FOUR = `class Four {
    private String[][] b = new String[6][7]; private int moves; private boolean won; private boolean robot;
    public Four(String start) {
        for (int r = 0; r < 6; r++) { for (int c = 0; c < 7; c++) { b[r][c] = "W"; } }
        for (int i = 0; i < start.length(); i++) { put(Integer.parseInt(start.substring(i, i + 1))); }
    }
    public Four(String start, boolean yellowAnswers) { this(start); robot = yellowAnswers; }
    public String getTurn() { if (moves % 2 == 0) { return "R"; } return "Y"; }
    public boolean isWon() { return won; }
    public void drop(int column) { if (won) { return; } put(column); if (robot && !won) { put(answer()); } }
    private int answer() {
        int free = 0;
        for (int c = 6; c >= 0; c--) { if (b[0][c].equals("W")) { free = c; } }
        for (int c = 0; c < 7; c++) { if (b[0][c].equals("W")) { int r = 5; while (!b[r][c].equals("W")) { r--; } b[r][c] = "R"; boolean w = four(r, c); b[r][c] = "W"; if (w) { return c; } } }
        return free;
    }
    private void put(int column) {
        int r = 5;
        while (r >= 0 && !b[r][column].equals("W")) { r--; }
        b[r][column] = getTurn(); moves++; won = four(r, column);
    }
    private boolean four(int r, int c) { return line(r, c, 0, 1) || line(r, c, 1, 0) || line(r, c, 1, 1) || line(r, c, 1, -1); }
    private boolean line(int r, int c, int dr, int dc) { return 1 + count(r, c, dr, dc) + count(r, c, -dr, -dc) >= 4; }
    private int count(int r, int c, int dr, int dc) {
        int n = 0; int y = r + dr; int x = c + dc;
        while (y >= 0 && y < 6 && x >= 0 && x < 7 && b[y][x].equals(b[r][c])) { n++; y += dr; x += dc; }
        return n;
    }
    public void show() {
        for (String[] row : b) { String s = "B"; for (String d : row) { s += d + "B"; } System.out.println("BBBBBBBBBBBBBBB\\n" + s); }
        System.out.println("BBBBBBBBBBBBBBB");
        if (won) { System.out.println("GGGGGGGGGGGGGGG"); }
    }
}`;
const SUB = `class Submarine {
    private int depth = 0;
    public void dive(int meters) { depth += meters; }
    public void rise(int meters) { depth -= meters; }
    public int getDepth() { return depth; }
}`;
APCSA.lesson('u1-14', {
  topic: '1.14', title: 'The billion-dollar dot', full: 'Calling Instance Methods', mins: 70, half: 5,
  goal: 'Call a method on the **right object**, use what it gives back, and know what happens when there is **no object** at all.',
  art: { code: 'String limit = null;\nint n = limit.length();\n// NullPointerException', frag: 1, cap: 'One dot, and no object before it' },
  recap: ['How do you call an instance method, and what comes before the dot?', 'Why can the same call give different results?', 'What is wrong with `int f = left.up(2);` if `up` is `void`?', 'What happens when you call a method on `null`? And what can you do with `null` without any danger?'],
  home: 'Pick a device at home, for example a washing machine. Write down three calls for it, with object, dot, method and arguments. Which of these methods give something back?',
  sum: ['An instance method is called on an object: `object.method(arguments)`.', 'Every object keeps its own values, and it remembers them between two calls. So the same call can give a new result.', 'A `void` call is a statement of its own. Any other call gives back a value: store it or use it, or it is lost.', 'The arguments are values. They may come from another call: `blue.dive(red.getDepth())`.', '`null` means “no object”. You may print it, copy it and compare it. A method call on it stops the program with a `NullPointerException`.'],
  scenes: [
    { b: ['On June 12, 2025, an important part of Google Cloud crashed, all over the world, again and again. The engineers found the cause within ten minutes: a few blank fields, and a program that followed a reference to **nothing**.\n\nTony Hoare had invented this “nothing” sixty years earlier. He later called it his billion-dollar mistake.\n\nIn Java, one dot is enough to repeat it.'],
      n: 'Warm-up from 1.13: “`Dog a = new Dog("Rex"); Dog b = a; Dog c;` How many dogs are there?” One. Three variables, and only one `new`.' },

    { h: 'Open the safe', ek: ['1.14.A.1'], b: [
      { side: [[{ table: [['Constructor or method', 'What it does'], ['`Safe()`', 'a closed safe. Its dial shows 0.'], ['`void turn(int n)`', 'turns the dial n steps forward. After 9 comes 0.'], ['`void press()`', 'enters the digit that the dial shows'], ['`int getDial()`', 'returns the digit that the dial shows'], ['`boolean isOpen()`', 'returns whether the safe is open']] }],
        [{ run: 'Safe s = new Safe();\ns.turn(7);\ns.press();\ns.turn(3);\ns.press();\nSystem.out.println(s.isOpen());', pre: SAFE, nostep: 1, q: 'The secret code is 7, then 3. Run this program. The safe stays shut, and it is not broken. Find out what the programmer forgot, and fix the program so that the safe opens.', sol: 'Safe s = new Safe();\ns.turn(7);\ns.press();\ns.turn(6);\ns.press();\nSystem.out.println(s.isOpen());', out: 'true', must: [['isOpen\\s*\\(', 'Let the safe itself say whether it is open.'], ['new\\s+Safe[^]*turn', 'You need a safe, and you have to turn it.']], hint: ['What does the dial show after `s.turn(7);`? Print `s.getDial()` before the last `press`.', 'The second turn starts at 7, not at 0.', 'From 7 to 3 it goes past 9 and 0. Count the steps.'], win: 'From 7 you need six steps: 8, 9, 0, 1, 2, 3. The object **remembers** the position of the dial. Every call starts where the last one ended.' }]] }],
      n: 'Let your student be the safe: a finger on a clock face with ten digits.' },

    { h: 'Every object for itself', ek: ['1.14.A.1'], b: [
      { step: LIFT + '\n\nElevator left = new Elevator();\nElevator right = new Elevator();\nleft.up(3);\nright.up(1);\nleft.up(2);\nright.up(left.getFloor());\nSystem.out.println(left.getFloor() + " " + right.getFloor());', wide: 1, q: 'Two elevators in one building. Before each call, say which one will move.', quiz: [{ line: 21, v: 'left.floor', q: 'On which floor will `left` be after this line?' }, { line: 22, v: 'right.floor', q: 'Work out the argument first. On which floor will `right` be after this line?' }] },
      '**object . method ( arguments )**. The object before the dot does the work, with **its own** values. The two elevators run the same code, but each one has a floor of its own.\n\nBy the way: this class has no constructor. In that case Java adds one without parameters, so `new Elevator()` works.'] },

    { h: 'An object comes before the dot', ek: ['1.14.A.1'], b: [
      { run: 'Elevator left = new Elevator();\nup(3);\nElevator.up(2);\nleft.down;  // one floor\nint f = left.up(4);\nSystem.out.println(left.getFloor);', pre: LIFT, nostep: 1, q: 'The class `Elevator` again, with `up(int n)`, `down(int n)` and `getFloor()`. Five of these six lines do not compile. Run the program, read the message, fix **one** line, and run it again, until it prints 8.', sol: 'Elevator left = new Elevator();\nleft.up(3);\nleft.up(2);\nleft.down(1);\nleft.up(4);\nSystem.out.println(left.getFloor());', out: '8',
        must: [['left\\s*\\.\\s*up[^]*left\\s*\\.\\s*up[^]*left\\s*\\.\\s*down[^]*left\\s*\\.\\s*up', 'It prints 8, but some of the calls are gone. Fix the lines, do not delete them.'], ['left\\s*\\.\\s*getFloor\\s*\\(', 'It prints 8. But let the elevator itself say where it is.']], hint: ['A call needs an object before the dot. Who should go up? And a class is only the plan: a plan does not go up.', 'A call always has parentheses, even if they are empty.', '`up` is `void`. It moves the elevator and gives nothing back, so there is nothing to store in `f`.'], win: 'Object, dot, method, parentheses. Now you know what the compiler says if one of them is missing.' },
      'Class methods such as `Math.abs` are called on a class. **Instance methods** need an object, because they work with the values of that object.',
      { exam: 'In question 1 of the 2025 exam the calls had to go to an object with the name `company`. Only about one answer in four earned that point. Most of the others simply forgot `company.` before the method name.' }] },

    { h: 'Red can win at once', ek: ['1.14.A.1'], b: [
      { side: [[{ table: [['Constructor or method', 'What it does'], ['`Four(String moves)`', 'a game of four in a row after these moves: each digit is the column of one drop. Red begins, then they take turns.'], ['`void drop(int column)`', 'the player whose turn it is drops a piece. Columns 0 to 6, from the left.'], ['`String getTurn()`', 'returns `"R"` or `"Y"`'], ['`boolean isWon()`', 'returns whether the last piece made four in a row'], ['`void show()`', 'shows the board, with a green bar if the game is won']] }],
        [{ run: 'Four game = new Four("43043321153243");\ngame.show();', pre: FOUR, pixels: 1, nostep: 1, q: 'It is Red’s turn. Run it and look at the board. One single drop wins, in a row, in a column or on a diagonal. Add that call.', tests: [['Four in a row', 'System.out.println(game.isWon());']], sol: 'Four game = new Four("43043321153243");\ngame.drop(2);\ngame.show();', must: [['43043321153243', 'Start with the given game.']], mustnot: [['drop[^]*drop', 'Red can do it with a single drop.']], hint: ['Look for three red pieces on one line. Diagonals count.', 'The diagonal starts in the bottom left corner.'], win: 'Column 2 completes the diagonal from the bottom left corner.' }]] },
      { think: 'Suppose you write `game.drop(6);` twice instead. The two calls look the same. What is different about the two pieces, and why?', a: 'The first piece is red and falls to the bottom. The second one is yellow and lands on top of it. The object remembers whose turn it is and how full the column is.' }],
      n: 'If your student does not know the game: two players drop pieces into columns, and four of one color in a line win.' },

    { h: 'Two submarines', ek: ['1.14.A.1'], b: [
      { side: [[{ table: [['Constructor or method', 'What it does'], ['`Submarine()`', 'a submarine at depth 0'], ['`void dive(int meters)`', 'goes down'], ['`void rise(int meters)`', 'goes up'], ['`int getDepth()`', 'returns the depth in meters']] }, { trap: 'Ask twice, and you may get two answers. Suppose `red` is at 50 meters. After `red.rise(10)` the same call `red.getDepth()` returns 40. If you need the old value later, store it in a variable first.' }],
        [{ run: 'Submarine red = new Submarine();\n\nSystem.out.println("red " + red.getDepth());', pre: SUB, nostep: 1, q: 'Write the program:\n\n1. `red` dives 30 meters, and then 20 meters more.\n2. A second submarine, `blue`, dives in **one** call to the depth of `red`. Let `red` tell you the number.\n3. `red` rises 10 meters.\n4. Print `red 40, blue 50`.', sol: 'Submarine red = new Submarine();\nSubmarine blue = new Submarine();\nred.dive(30);\nred.dive(20);\nblue.dive(red.getDepth());\nred.rise(10);\nSystem.out.println("red " + red.getDepth() + ", blue " + blue.getDepth());', out: 'red 40, blue 50',
          must: [['blue\\s*\\.\\s*dive\\s*\\(\\s*(red\\s*\\.\\s*getDepth\\s*\\(\\s*\\)|[a-zA-Z_]\\w*\\s*\\))', 'The output is right. Now let `blue` dive to the depth that `red` reports, without typing the number.'], ['blue\\s*\\.\\s*getDepth', 'Print the depth that `blue` really has.']], hint: ['Create `blue` in the same way as `red`, with `new`.', 'The call `red.getDepth()` can go inside the parentheses of `blue.dive( )`.', 'Order matters: `blue` has to dive before `red` rises.'], win: 'Two objects of one class, and each one keeps its own depth. One of them even gave the other its number.' }]] }] },

    { h: 'A dot after nothing', ek: ['1.14.A.2'], b: [
      { side: [[{ step: 'String name = null;\nSystem.out.println("start");\nSystem.out.println(name);\nint n = name.length();\nSystem.out.println(n);', stops: 1, wide: 1, q: 'Which of these lines still work?' }],
        [{ sort: ['No problem', 'NullPointerException'], eval: 'runs', pre: LIFT + '\nElevator e = null;', q: '`Elevator e = null;` What do these lines do? (`==` asks whether both sides are equal.)', items: [['`System.out.println(e);`', 0, 'It prints the word null.'], ['`System.out.println("elevator: " + e);`', 0, 'It prints `elevator: null`.'], ['`System.out.println(e == null);`', 0, 'It prints true.'], ['`Elevator f = e;`', 0, 'Now there are two variables without an elevator.'], ['`e.up(1);`', 1], ['`int n = e.getFloor();`', 1]], why: '`null` is a normal value for a reference variable: it says “no object”. You can print it, compare it and copy it. It hurts only when you put a dot after it and call a method, because there is no object that could do the work.' }]] }] },

    { h: 'Which line explodes?', ek: ['1.14.A.2'], b: [
      { bug: 'Monster a = new Monster("G");\nMonster b = null;\nMonster c = b;\nb = a;\nb.show();\na = null;\nb.show();\nc.show();', line: 8, pre: APCSA.kit.MONSTER, q: 'Exactly one of these lines throws a `NullPointerException`. Draw every variable with its arrow on paper, line by line. Then click the line.', clue: 'Draw one box for the monster and three names. Where does each name point when the line runs?', not: { 5: '`b` got the monster in line 4. This line is fine.', 7: 'Line 6 cuts only the arrow of `a`. The monster is still there, and `b` still leads to it.', 3: 'Copying `null` is allowed.', 6: 'Every reference variable may get the value `null`.' }, why: '`c` copied the `null` in line 3. When `b` got the monster later, nobody told `c`. And `a = null;` does not hurt the monster: `b` still leads to it.', fix: 'Monster a = new Monster("G");\nMonster b = null;\nb = a;\nMonster c = b;\nb.show();\na = null;\nb.show();\nc.show();' },
      { trap: 'The exception names the line where the program **stopped**. The mistake is often earlier: where the variable should have gotten an object and did not. So go back and ask: who was supposed to fill this variable?' }] },

    { h: 'Extra: now Yellow answers', ek: ['1.14.A.1'], b: [
      { run: 'Four game = new Four("6524633331", true);\ngame.show();', pre: FOUR, pixels: 1, nostep: 1, q: 'This constructor has a second parameter. With `true` the computer plays Yellow and answers each of your drops. If your next drop could win, Yellow takes that place. Win with **two** drops.', tests: [['Four in a row', 'System.out.println(game.isWon());']], sol: 'Four game = new Four("6524633331", true);\ngame.drop(5);\ngame.drop(4);\ngame.show();', must: [['6524633331', 'Start with the given game.'], ['true', 'Leave the second argument at `true`. Yellow must be allowed to answer.']], mustnot: [['drop[^]*drop[^]*drop', 'Red can do it with two drops.']], hint: ['One drop has to create **two** chances, so that Yellow can block only one of them.', 'Look at columns 4 and 5. What happens above the piece that Yellow has to drop?', 'Begin with `game.drop(5);` and look at the board.'], win: 'Yellow had to block in column 4, and that piece carried yours. You called a method, the object changed, and the next call met a new situation.' }],
      n: 'This scene is extra: game strategy, no new Java. Skip it if time is short. If you play, draw the board on graph paper, or use a real game.' },

    { h: 'How the exam asks it', rest: ['An object comes before the dot', 'A dot after nothing'], b: [
      { ask: 'Consider the following class. What is printed when the code segment below the class is executed?', code: 'public class Purse {\n    private int money;\n\n    public Purse(int m) {\n        money = m;\n    }\n\n    public void add(int m) {\n        money += m;\n    }\n\n    public int getMoney() {\n        return money;\n    }\n}\n\nPurse a = new Purse(10);\nPurse b = new Purse(4);\na.add(b.getMoney());\nb.add(a.getMoney());\nSystem.out.println(a.getMoney() + " " + b.getMoney());', t: '1.14', sk: '3.C', look: ['Every object for itself', 'Two submarines'], o: ['14 18', '14 14', '10 4', '18 14'], why: '`a` gets 4 and has 14. Then `b` gets 14, the new value of `a`, and has 18.', no: ['When `b.add` is called, `a` already has 14, not 10.', '`add` changes the object on which it is called. Both purses have changed.', 'The object before the dot gets the money. The two results have changed places.'], v: 'out' },
      { ask: 'The class `Lamp` has a constructor without parameters and the methods `void dim(int percent)` and `int getLevel()`. The variable `lamp` refers to a `Lamp` object. Which of the following statements does **not** compile?', t: '1.14', sk: '2.C', look: ['u1-9/6 An answer, or only an action?'], o: ['`int x = lamp.dim(20);`', '`int x = lamp.getLevel();`', '`lamp.dim(lamp.getLevel());`', '`lamp.getLevel();`'], why: '`dim` is a `void` method. It gives nothing back, so there is nothing to store in `x`.', no: ['`getLevel` returns an `int`, and `x` can store it.', 'The inner call returns an `int`, and `dim` needs an `int`.', 'The returned value is not used. That is useless, but it compiles.'], v: { s: 'ce', help: 'class Lamp { private int level = 50; public void dim(int percent) { level = percent; } public int getLevel() { return level; } }\nLamp lamp = new Lamp();' } },
      { ask: 'Consider the following code segment. Assume that the class `Watch` has a constructor that sets the seconds, and a method `getSeconds` that returns them. What is printed, if anything, when the code segment is executed?', code: 'Watch first = new Watch(5);\nWatch second = first;\nfirst = null;\nSystem.out.println(second.getSeconds());', t: '1.14', sk: '4.A', look: ['Which line explodes?'], o: ['5', 'null', '0', 'Nothing is printed, because a `NullPointerException` is thrown.'], why: '`second` still holds the reference to the object. Only the variable `first` was set to `null`.', no: ['`second` is not `null`. It still refers to the watch.', 'Setting a variable to `null` does not change the object. The watch still has its 5 seconds.', 'That would happen with `first.getSeconds()`. `second` still has an object.'], v: { e: 'System.out.print("");', own: 1, b: 'class Watch { private int s; public Watch(int x) { s = x; } public int getSeconds() { return s; } }' } }] }
  ]
});
})();
