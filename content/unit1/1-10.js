(function () {
const CLOCK = `public class Clock {
    public static int toMinutes(int h, int min) {
        return h * 60 + min;
    }

    public static int hours(int total) {
        return total / 60;
    }

    public static int rest(int total) {
        return total % 60;
    }
}`;
const PAINT = `class Paint {
    public static String mix(String a, String b) {
        String both = a + b;
        if (both.equals("RY") || both.equals("YR")) { return "O"; }
        if (both.equals("BY") || both.equals("YB")) { return "G"; }
        if (both.equals("RB") || both.equals("BR")) { return "P"; }
        if (a.equals(b)) { return a; }
        return "N";
    }
    public static void stripe(String color) { String row = ""; for (int i = 0; i < 14; i++) { row += color; } System.out.println(row); }
}`;
const RAINBOW = ['R', 'O', 'Y', 'G', 'B', 'P'].map(c => c.repeat(14)).join('\n');
APCSA.lesson('u1-10', {
  topic: '1.10', title: 'No object needed', full: 'Calling Class Methods', mins: 45,
  goal: 'Call **class methods** from inside and outside their class, and write your own.',
  art: { code: 'Math.abs(-7)\nMath.sqrt(49)\nMath.pow(2, 8)', frag: 1, nonum: 1, cap: 'Who is Math?' },
  recap: ['How can you tell from its header that a method is a class method?', 'What comes before the dot when you call a class method from another class?', 'When may you leave the class name out?', 'Why do you not need a `Math` object to call `Math.abs(-7)`?'],
  home: 'Write a class `Kitchen` with two class methods of your choice, for example `cupsToMl` or `eggsFor(int people)`. Call each of them once.',
  sum: ['A **class method** belongs to the class, not to an object. Its header contains the word `static`.', 'From another class you call it with the class name and a dot: `Math.sqrt(49)`, `Clock.hours(90)`.', 'Inside its own class the class name can be left out: `hours(90)`.', 'No object is needed, and nothing is created with `new`.'],
  scenes: [
    { b: ['You have met `Math.abs` before. So who is `Math`?\n\nNobody. There is no Math object. You cannot even make one.'],
      n: 'Warm-up from 1.9: “What is a signature?” (The name of a method and the types of its parameters, in order. The return type does not belong to it.) Then let your student try `Math m = new Math();` in the playground. The message says that `Math()` has private access: nobody outside the class may use this constructor.' },

    { h: 'Three buckets, six colors', ek: ['1.10.A.2'], b: [
      { side: [[{ table: [['Class method of `Paint`', 'What it does'], ['`static void stripe(String color)`', 'paints one stripe'], ['`static String mix(String a, String b)`', 'returns the color that you get from two others. It paints nothing.']] }, 'You have three buckets: `"R"` red, `"Y"` yellow and `"B"` blue. Red and yellow give orange, yellow and blue give green, blue and red give purple.'],
        [{ run: 'Paint.stripe("R");\nPaint.stripe("Y");\nPaint.stripe("B");', pre: PAINT, pixels: 1, nostep: 1, goal: RAINBOW, out: RAINBOW, q: 'Paint the rainbow with six stripes. The only letters you may use are R, Y and B.', sol: 'Paint.stripe("R");\nPaint.stripe(Paint.mix("R", "Y"));\nPaint.stripe("Y");\nPaint.stripe(Paint.mix("Y", "B"));\nPaint.stripe("B");\nPaint.stripe(Paint.mix("B", "R"));',
          mustnot: [['"[OGPN]"', 'The right colors. But you have no such bucket. Let `Paint.mix` make the color.']], hint: ['`Paint.mix("R", "Y")` gives you a color, but paints nothing. `Paint.stripe` paints, but needs a color.', 'Put one call inside the other.'], win: 'Neither method could do it alone. The value that `mix` returns went straight into `stripe`.' }]] }],
      n: 'Point out that nobody wrote `new` anywhere. The calls go to the class `Paint` itself.' },

    { h: 'Ask the class itself', ek: ['1.10.A.1', '1.10.A.2'], b: [
      { step: CLOCK + '\n\nint movie = Clock.toMinutes(1, 45);\nSystem.out.println(Clock.hours(movie) + " h " + Clock.rest(movie) + " min");', q: 'Three tools for calculating with time. Step through the last two lines. Do you see a `Clock` object anywhere?', wide: 1, quiz: [{ line: 15, v: 'movie' }] },
      'The word **`static`** in the header makes a **class method** (also called a static method). It belongs to the class, not to an object. From outside you call it like this: **class name, dot, method name, arguments**.\n\n`static` does not mean that the result is fixed: `Clock.hours(90)` returns 1, and `Clock.hours(150)` returns 2.'],
      n: 'In the stepper no object box appears, only the frames of the methods. That is the difference from the next lessons.' },

    { h: 'Inside the house, first names are enough', ek: ['1.10.A.2'], b: [
      { sort: ['Compiles', 'Does not compile'], eval: 'compiles', pre: CLOCK, q: 'These lines are **outside** the class `Clock`. Which of them does Java accept? Judge each line on its own.', items: [['`int m = Clock.toMinutes(2, 0);`', 0], ['`int m = toMinutes(2, 0);`', 1, 'Here Java looks for `toMinutes` in the wrong class.'], ['`double r = Math.sqrt(49);`', 0], ['`double r = sqrt(49);`', 1, '`sqrt` belongs to `Math`, and you are not inside `Math`.'], ['`Clock c = Clock.hours(90);`', 1, 'The method returns an `int`, not a clock.']], why: 'Outside the class, the class name has to come first.' },
      { fill: 'public class Clock {\n    public static int hours(int total) {\n        return total / 60;\n    }\n\n    public static int rest(int total) {\n        return total % 60;\n    }\n\n    public static «String» asText(int total) {\n        return «hours|Clock.hours»(total) + ":" + «rest|Clock.rest»(total);\n    }\n}', q: 'Inside its own class, a class method can be called without the class name. A new method `asText` in the **same** class should turn 95 into the text `1:35`. Fill in the blanks. Use the two methods that are already there.', why: '`Clock.hours(total)` would also work. But inside the class the first name is enough.' }] },

    { h: 'Your own toolbox', ek: ['1.10.A.1', '1.10.A.2'], b: [
      { run: 'public class Shop {\n    // Returns the price with the discount taken off. percent = 10 means 10% off.\n    // Precondition: 0 <= percent <= 100\n    public static int discounted(int price, int percent) {\n        return 0;\n    }\n\n    // Returns what all people pay together, each with the discount\n    public static int forGroup(int price, int percent, int people) {\n        return 0;\n    }\n}', q: 'Prices are whole dollars, and so is the discount: 10% of 99 dollars would be $9.90, but the cents are dropped, so the discount is 9 dollars. Write both methods. `forGroup` should **call** `discounted`.',
        tests: [['50 dollars, 10% off', 'System.out.println(Shop.discounted(50, 10));'], ['99 dollars, 10% off', 'System.out.println(Shop.discounted(99, 10));'], ['no discount', 'System.out.println(Shop.discounted(80, 0));'], ['3 people, 80 dollars, 25% off', 'System.out.println(Shop.forGroup(80, 25, 3));'], ['4 people, 99 dollars, 10% off', 'System.out.println(Shop.forGroup(99, 10, 4));']],
        sol: 'public class Shop {\n    // Returns the price with the discount taken off. percent = 10 means 10% off.\n    // Precondition: 0 <= percent <= 100\n    public static int discounted(int price, int percent) {\n        return price - price * percent / 100;\n    }\n\n    // Returns what all people pay together, each with the discount\n    public static int forGroup(int price, int percent, int people) {\n        return people * discounted(price, percent);\n    }\n}',
        must: [['discounted\\s*\\([^]*discounted\\s*\\(', 'It works. Now let `forGroup` call `discounted` instead of repeating the formula.']], hint: ['The discount is `price * percent / 100`. Why not `percent / 100 * price`?', '`forGroup` is one line: the number of people times one discounted price.'], win: 'If the rule for the discount changes, you edit one line, and both methods are right again.' }] },

    { h: 'What comes before the dot?', ek: ['1.10.A.1'], b: [
      { sort: ['Called on a class', 'Called on an object'], q: 'Look only at what comes before the dot.', items: [['`Math.pow(2, 8)`', 0], ['`word.length()`', 1, '`word` is a variable that refers to a `String` object.'], ['`Clock.hours(90)`', 0], ['`keyboard.nextInt()`', 1, '`keyboard` refers to a `Scanner` object.'], ['`bot.forward()`', 1, 'The robot from 1.1. A second robot would not move.'], ['`Math.random()`', 0]], why: 'A name that begins with a capital letter is a class. A name that begins with a small letter is a variable, and it refers to an object. Methods that are called on objects come in 1.14.' },
      'So who is `Math`? A box of tools. It has only class methods. `Math.sqrt(49)` needs nothing but the 49, so a `Math` object would have nothing to remember. That is why Java does not let you make one.'] },

    { h: 'How the exam asks it', rest: ['What comes before the dot?'], b: [
      { ask: 'Consider the following class. Which statement in a **different** class stores the length of 10 centimeters in inches?', code: 'public class Ruler {\n    public static double toInches(double cm) {\n        return cm / 2.54;\n    }\n}', t: '1.10', sk: '2.C', look: ['Inside the house, first names are enough', 'Ask the class itself'], o: ['`double x = Ruler.toInches(10);`', '`double x = toInches(10);`', '`double x = Ruler.toInches();`', '`Ruler x = Ruler.toInches(10);`'], why: 'Class name, dot, method name, and one argument. The `int` 10 fits into the `double` parameter.', no: ['Outside `Ruler` the class name is needed.', 'The method has one parameter, so the call needs one argument.', 'The method returns a `double`, not a `Ruler`.'], v: { p: 1 } },
      { ask: 'Consider the following class. What does the call `Tool.g(Tool.f(1))` in another class return?', code: 'public class Tool {\n    public static int f(int n) {\n        return n + 3;\n    }\n\n    public static int g(int n) {\n        return f(2 * n);\n    }\n}', t: '1.10', sk: '3.C', look: ['u1-9/9 Calls inside calls', 'Three buckets, six colors'], o: ['11', '8', '14', '7'], why: '`f(1)` is 4. Then `g(4)` calls `f(8)`, which is 11.', no: ['That is `f(g(1))`, the calls in the wrong order.', '`g` doubles first and then calls `f`. It does not add 3 before doubling.', 'That is `f(f(1))`. The method `g` also doubles.'], v: { e: 'System.out.println(Tool.g(Tool.f(1)));' } },
      { ask: 'A class `Stats` contains a method with the header `public static double middle(double a, double b)`. Which statement about this method is true?', t: '1.10', sk: '3.D', look: ['Ask the class itself', 'u1-9/5 Which calls fit?'], o: ['It can be called without creating a `Stats` object.', 'It can be called only from inside the `Stats` class.', 'It returns the same value for all arguments.', 'The call `Stats.middle(2, 5)` does not compile, because 2 and 5 are `int` values.'], why: '`static` makes it a class method. `Stats.middle(2.0, 5.0)` is enough.', no: ['It is `public`, so other classes can call it with the class name.', '`static` does not mean that the result is fixed.', 'An `int` fits into a `double` parameter, so this call compiles.'], v: 'man' }] }
  ]
});
})();
