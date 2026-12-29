(function () {
const ROBOT = `public class Robot {
    private String name;
    private int battery;

    public Robot(String n, int b) {
        name = n;
        battery = b;
    }
}`;
const WANTED = '..GGGGG......RRRRR......PPPPP..\nGGGGWGGGG..RRWRRRWRR..PWPPWPPWP\nGGGGKGGGG..RRKRRRKRR..PKPPKPPKP\nGGGGGGGGG..RRRRRRRRR..PPPPPPPPP\nGGKKKKKGG..RRKKKKKRR..PPKKKKKPP\n.GGGGGGG....RRRRRRR....PPPPPPP.\n..G...G......R...R.....P.P.P.P.\n..G...G......R...R.....P.P.P.P.';
/* hidden classes behind the manual in "Build a face" */
const PICTURE = `class Box {
    public int x; public int y; public int w; public int h; public String c;
    public Box(int x, int y, int width, int height, String color) { this.x = x; this.y = y; w = width; h = height; c = color; }
    public Box(int x, int y, String color) { this(x, y, 1, 1, color); }
}
class Picture {
    private String[][] cells;
    public Picture(int width, int height) { cells = new String[height][width]; for (int r = 0; r < height; r++) { for (int k = 0; k < width; k++) { cells[r][k] = "."; } } }
    public void add(Box b) { for (int r = 0; r < cells.length; r++) { for (int k = 0; k < cells[0].length; k++) { if (r >= b.y && r < b.y + b.h && k >= b.x && k < b.x + b.w) { cells[r][k] = b.c; } } } }
    public void show() { for (String[] r : cells) { String s = ""; for (String c : r) { s += c; } System.out.println(s); } }
}`;
const FACE = '..........\n.BBBBBBBB.\n.BWWBBWWB.\n.BWKBBWKB.\n.BBBBBBBB.\n.BBRRRRBB.\n.BBBBBBBB.\n..........';
APCSA.lesson('u1-13', {
  topic: '1.13', title: 'Born with new', full: 'Object Creation and Storage (Instantiation)', mins: 55,
  goal: 'Create objects with the right **constructor**, and hand over the arguments in the right order.',
  art: { pixels: FACE, cap: 'Six objects make a face.' },
  recap: ['Which three things happen in `Robot r = new Robot("Eva", 80);`?', 'How do you recognize a constructor?', 'What does Java compare to choose between several constructors?', 'What does a variable hold after `Robot r = null;`?'],
  home: 'Choose a thing with three attributes, such as a bus ticket. Write the header of a constructor for it, then two statements that create two different tickets.',
  sum: ['`new` creates the object, the **constructor** sets the first values of its attributes, and `=` stores the reference in the variable.', 'A constructor has the same name as the class and no return type.', 'Arguments must match the parameters in number, order and type. Java goes by position, never by meaning.', 'A class can have several constructors with different signatures: they are **overloaded**.', 'A variable of a reference type holds a reference to an object, or `null` if there is no object.', 'Calling a constructor interrupts the program, just like calling a method.'],
  scenes: [
    { b: ['`new Day(5, 12)`\n\nIs that May 12, the day of your exam? Or December 5?\n\nJava does not ask. It follows the order in which somebody wrote the parameters.'],
      n: 'Warm-up from 1.12: “`Robot b = a;` How many new robots does this line make?” (None. `b` gets a copy of the reference.) Today the robots get built.' },

    { h: 'One line, three jobs', ek: ['1.13.A.1', '1.13.B.1', '1.13.C.1', '1.13.C.4'], b: [
      { step: ROBOT + '\n\nRobot eva = new Robot("Eva", 80);\nRobot rob = null;\nrob = new Robot("Rob", 55);', wide: 1, q: 'Step slowly through line 11. The program jumps into the class and comes back.', quiz: [{ line: 6, hit: 2, v: 'b', q: 'The second robot is being built. Which value does the parameter `b` have now?' }] },
      'To keep the picture small, the text `"Eva"` is written right into the box of `name`. In truth `name` holds a reference to it, as in 1.2.',
      { pairs: [['`Robot eva`', 'declares a variable that can hold a reference'], ['`new Robot("Eva", 80)`', 'creates the object and runs the constructor'], ['`=`', 'stores the reference in the variable'], ['`null`', 'means: no object at all']], q: 'Match each piece with its job.', why: 'The **constructor** has the same name as the class and no return type, not even `void`. It sets the first values of the attributes. The call interrupts the program like the call of a method. When it is finished, the line goes on.' }],
      n: 'Let your student say the three jobs aloud with a new example, such as `Dog rex = new Dog("Rex", 4);`.' },

    { h: 'Wanted: three monsters', ek: ['1.13.A.2', '1.13.A.3'], b: [
      { side: [[{ table: [['Constructor', 'What it makes'], ['`Monster()`', 'a green monster with 1 eye and 2 legs'], ['`Monster(String color)`', 'a monster of this color with 2 eyes and 2 legs'], ['`Monster(String color, int eyes, int legs)`', 'a monster exactly as you say']] }, 'A class can have several constructors, as long as their **signatures** differ. That is overloading again, as in 1.9. Java compares the number, order and type of the arguments and picks the one that fits.\n\nColors: `"G"` green, `"R"` red, `"P"` purple, `"B"` blue.'],
        [{ run: 'Monster a = new Monster();\nMonster b = new Monster();\nMonster c = new Monster();\nZoo.show(a, b, c);', pre: APCSA.kit.MONSTER, pixels: 1, nostep: 1, goal: WANTED, out: WANTED, q: 'Create the three monsters on the poster. Use the **shortest** call that works for each one.', sol: 'Monster a = new Monster();\nMonster b = new Monster("R");\nMonster c = new Monster("P", 3, 4);\nZoo.show(a, b, c);',
          mustnot: [['"G"', 'The right monsters. But the green one comes for free: look at the first constructor.'], ['"R"\\s*,', 'The right monsters. But there is a shorter call for the red one: look at the second constructor.']], hint: ['Count eyes and legs in the picture, then look at the table.', 'The purple one needs the constructor with three parameters: color, eyes, legs.'], win: 'Three calls, three different constructors. A short constructor fills in the missing values by itself.' }]] }] },

    { h: 'Does it fit?', ek: ['1.13.A.2', '1.13.C.3'], b: [
      { sort: ['Compiles', 'Does not compile'], eval: 'compiles', pre: APCSA.kit.MONSTER, q: 'The same three constructors: `Monster()`, `Monster(String color)` and `Monster(String color, int eyes, int legs)`. Judge each line on its own.', items: [['`Monster m = new Monster("B", 4, 2);`', 0], ['`Monster m = new Monster(4, 2, "B");`', 1, 'Right values, wrong order.'], ['`Monster m = new Monster(4);`', 1, 'There is a constructor with one `String`, but none with one `int`.'], ['`Monster m = Monster("B");`', 1, 'Without `new` nothing is built.'], ['`Monster m = new Monster("B", 2 + 1, 2);`', 0, 'An argument can be any expression with a fitting value.'], ['`Monster m = new Monster("B", 2);`', 1, 'No constructor has exactly these two parameters.'], ['`Monster m = new Monster(B, 4, 2);`', 1, 'Without quotation marks `B` is the name of a variable, and there is no such variable.']], why: 'First look at the list of constructors, then at the call. One signature has to fit in number, order and type.' }] },

    { h: 'Java goes by position', ek: ['1.13.C.2', '1.13.C.3'], b: [
      { predict: 'public class Poster {\n    private int width;\n    private int height;\n\n    public Poster(int w, int h) {\n        width = w;\n        height = h;\n    }\n\n    public String info() {\n        return width + " wide, " + height + " high";\n    }\n}\n\nint height = 90;\nint width = 60;\nPoster p = new Poster(height, width);\nSystem.out.println(p.info());', q: 'The variables have such good names. What is printed?', why: 'The names do not matter. As with a method, each parameter gets a **copy** of its argument (call by value, 1.9), and the **first** argument goes into the first parameter. So 90 becomes the width. The compiler cannot warn you: two `int` values are two `int` values.' },
      { trap: 'If two parameters have the same type, swapped arguments compile. You get a logic error. So read the constructor before you write the call.' },
      { think: 'Back to `new Day(5, 12)` on the first page. It should mean May 12, the day of your exam. Which two parameters must the constructor have, and in which order?', a: '`Day(int month, int day)`. With `Day(int day, int month)` the same call means December 5. Only the manual can tell you which of the two the class `Day` really has.' },
      'Such a mix-up can be expensive. In December 2005 a trader in Tokyo wanted to sell 1 share for 610,000 yen. The order that was typed in said: 610,000 shares for 1 yen each. A warning came up on the screen, and the trader went on anyway. It cost the company about 40 billion yen. Java does not even show a warning.'] },

    { h: 'Build a face', ek: ['1.13.A.3', '1.13.C.2', '1.13.C.3'], b: [
      { side: [[{ table: [['Constructor or method', 'What it does'], ['`Picture(int width, int height)`', 'an empty picture'], ['`void add(Box b)`', 'puts a box into the picture, on top of all others'], ['`void show()`', 'shows the picture'], ['`Box(int x, int y, int width, int height, String color)`', 'a box. Its top left corner is the square (x, y)'], ['`Box(int x, int y, String color)`', 'a single square']] }, 'Colors: `"B"` blue, `"W"` white, `"K"` black, `"R"` red.'],
        [{ run: 'Picture p = new Picture(10, 8);\np.add(new Box(1, 1, 8, 6, "B"));\np.add(new Box(2, 2, 2, 2, "W"));\n\np.show();', pre: PICTURE, pixels: 1, nostep: 1, q: 'The head and the left eye are there. Add four more objects: the right eye, a black dot in each eye, and the mouth. x grows to the right, and y grows from top to bottom. Both start at 0.', goal: FACE, out: FACE,
          sol: 'Picture p = new Picture(10, 8);\np.add(new Box(1, 1, 8, 6, "B"));\np.add(new Box(2, 2, 2, 2, "W"));\np.add(new Box(6, 2, 2, 2, "W"));\np.add(new Box(3, 3, "K"));\np.add(new Box(7, 3, "K"));\np.add(new Box(3, 5, 4, 1, "R"));\np.show();', hint: ['The right eye is like the left one, only its x is different: 6.', 'For a black dot use the short constructor: `new Box(3, 3, "K")`.', 'The mouth is 4 wide and 1 high.'], win: 'Six objects from one class, and each one was born with its own values.' }]] }],
      n: 'The new objects never get a name here: `p.add(new Box(...))` hands the reference straight to the method. Ask who still knows the address of the box. (The picture.)' },

    { h: 'When does the constructor run?', ek: ['1.13.C.1', '1.13.C.4'], b: [
      { predict: 'public class Door {\n    public Door(String color) {\n        System.out.println("a " + color + " door");\n    }\n}\n\nSystem.out.println("one");\nDoor d = new Door("red");\nSystem.out.println("two");\nDoor e = d;\nSystem.out.println("three");', q: 'This constructor prints something, so you can see when it runs. Predict the whole output.', why: 'The constructor runs at the moment when line 8 calls it, between “one” and “two”. Line 10 builds nothing. It only copies the reference.' }] },

    { h: 'How the exam asks it', rest: ['Java goes by position', 'When does the constructor run?'], b: [
      { ask: 'The class `Flight` has the constructor shown below. Which statement creates a `Flight` object?', code: '// Constructs a flight to a city, with a gate number and a price in dollars\npublic Flight(String city, int gate, double price)', frag: 1, t: '1.13', sk: '2.B', look: ['Does it fit?', 'u1-9/5 Which calls fit?'], o: ['`Flight f = new Flight("Lima", 12, 480);`', '`Flight f = new Flight("Lima", 480.0, 12);`', '`Flight f = Flight("Lima", 12, 480.0);`', '`Flight f = new Flight(Lima, 12, 480.0);`'], why: 'Three arguments in the right order. The `int` 480 fits into the `double` parameter.', no: ['The second parameter is an `int`, and 480.0 does not fit into it.', 'Without `new` no object is created.', 'Without quotation marks `Lima` is the name of a variable, and there is no such variable.'], v: { p: 1, own: 1, code: 'class Flight { public Flight(String city, int gate, double price) { } }\n/* missing statement */' } },
      { ask: 'What is printed when the code segment below the class is executed?', code: 'public class Timer {\n    private int seconds;\n\n    public Timer(int s) {\n        seconds = s;\n    }\n\n    public Timer(int m, int s) {\n        seconds = 60 * m + s;\n    }\n\n    public int getSeconds() {\n        return seconds;\n    }\n}\n\nTimer a = new Timer(90);\nTimer b = new Timer(1, 15);\na = b;\nSystem.out.println(a.getSeconds());', t: '1.13', sk: '3.C', look: ['Wanted: three monsters', 'u1-12/6 Losing a robot'], o: ['75', '90', '16', '165'], why: 'The call with two arguments runs the second constructor: 60 + 15. Then `a` refers to that object.', no: ['After `a = b;` the first timer is no longer reachable through `a`.', 'The constructor multiplies the minutes by 60.', 'The two timers are separate objects. Nothing is added up.'], v: 'out' },
      { ask: 'Consider the statement `Robot r = null;`. Which of the following is true after it is executed?', t: '1.13', sk: '2.B', look: ['One line, three jobs'], o: ['The variable `r` exists, but it does not refer to an object.', 'The variable `r` refers to a robot whose attributes are all 0.', 'The variable `r` refers to a `String` object with the text `null`.', 'The statement does not compile, because `new` is missing.'], why: '`null` means that there is no object. A reference can be stored in `r` later.', no: ['No constructor was called, so there is no robot.', '`null` is not a text. It is a special value for “no object”.', '`null` can be assigned to every variable of a reference type.'], v: 'man' }] }
  ]
});
})();
