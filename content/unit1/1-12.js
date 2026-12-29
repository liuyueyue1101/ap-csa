(function () {
const BOT = `public class Robot {
    private int battery = 100;

    public void drive() {
        battery -= 40;
    }

    public int getBattery() {
        return battery;
    }
}`;
APCSA.lesson('u1-12', {
  topic: '1.12', title: 'Why is robot b tired?', full: 'Objects: Instances of Classes', mins: 45,
  goal: 'Tell a **class** from an **object**, and know what a variable really holds when it “is” an object.',
  art: { code: 'Robot a = new Robot();\nRobot b = a;\na.drive();\n// b is tired, too', frag: 1, cap: 'b did not get a single command' },
  recap: ['What is the difference between a class and an object?', 'What exactly does a reference variable hold?', '`Robot b = a;` How many robots are there now?', 'What is a superclass, and which class is a superclass of all others?'],
  home: 'Find three pairs of “plan and thing” at home, for example a recipe and the cake. Which one is the class, which one the object, and how many objects can one plan have?',
  sum: ['A **class** is a blueprint. An **object** is one instance built from it, with its own values.', 'A variable of a reference type holds a **reference**, something like the memory address of the object. It does not hold the object itself.', '`b = a;` copies the reference. Afterwards both names lead to the same object.', 'A new `Robot` is made only by `new`. To count robots, count how many times `new` runs, not the variables. (Strings are special: a text in quotation marks, `+` and `substring` give you one without `new`.)', 'Classes can form a family: a **subclass** has all attributes and behaviors of its **superclass** (**inheritance**). Every other class in Java is a subclass of `Object`.'],
  scenes: [
    { b: ['You drive robot `a` around the block. Then you look at robot `b`. You did not give `b` a single command. But its battery is no longer full.\n\nNothing is broken. How can that be?'],
      n: 'Warm-up from 1.11: “Give me the expression for a random whole number from 5 to 9.” (`(int) (Math.random() * 5) + 5`) Then collect guesses for the robot mystery.' },

    { h: 'The plan and the thing', ek: ['1.12.A.1'], b: [
      { sort: ['Class', 'Object'], q: 'Is it the plan (a **class**), or a thing built from the plan (an **object**)?', items: [['the blueprint of a house', 0], ['the house at 12 Oak Street', 1, 'One particular house, with an address.'], ['a recipe for pancakes', 0], ['the pancake on your plate', 1], ['`String`', 0, 'The name of a class.'], ['`"hello"`', 1, 'One particular text: a `String` object.'], ['the robot that is cleaning your kitchen right now', 1]], why: 'An **object** is one instance of a class, with its own values. A **class** is the blueprint from which any number of objects can be built. You cannot eat a recipe.' }] },

    { h: 'One plan, many monsters', ek: ['1.12.A.1'], b: [
      { side: [[{ run: 'Monster a = new Monster("G", 1, 2);\nMonster b = new Monster("R", 2, 2);\nMonster c = new Monster("P", 3, 4);\nZoo.show(a, b, c);', pre: APCSA.kit.MONSTER, pixels: 1, nostep: 1, q: 'Three objects of the class `Monster`. Run it, find out what the values in parentheses mean, and then make three monsters of your own. (Colors: R, O, Y, G, B, P.)' }],
        [{ sort: ['Different', 'The same'], q: 'What can be **different** from monster to monster, and what is **the same** for all?', items: [['the color', 0], ['the number of eyes', 0], ['the number of legs', 0], ['the code of the methods', 1, 'Every method is written once, in the class.'], ['that a monster has a color, eyes and legs at all', 1, 'The class says which attributes there are.']], why: 'The class says which attributes and behaviors every monster has. Each object has its own values for the attributes.' }]] }] },

    { h: 'One robot, two names', ek: ['1.12.B.1'], b: [
      'Lines 1 to 11 are the plan. `battery` is an attribute: every robot has a `battery` of its own, and it starts at 100. `drive` takes 40 away, and `getBattery` returns the value. Skip the words `public` and `private` for now. They come in Unit 3, when you write such classes yourself.',
      { step: BOT + '\n\nRobot a = new Robot();\nRobot b = a;\na.drive();\nSystem.out.println(b.getBattery());', wide: 1, q: 'Solve the mystery. Watch how many robot objects appear, and where the two arrows point.', quiz: [{ line: 16, out: 1, q: 'We drove `a`. What does this line print for `b`?' }] },
      'The variable `a` does not hold a robot. It holds a **reference**: think of a slip of paper with an address on it, the place in memory where the robot lives. `Robot b = a;` copies the slip, not the robot. Now two slips lead to the same place.',
      { predict: 'int x = 100;\nint y = x;\nx -= 40;\nSystem.out.println(y);\n\nRobot a = new Robot();\nRobot b = a;\na.drive();\nSystem.out.println(b.getBattery());', pre: BOT, q: 'The same three steps, first with a number, then with a robot. What is printed?', why: '`int y = x;` copies the number itself. From then on there are two numbers, and changing `x` does not touch `y`. `Robot b = a;` copies only the address. There is one robot, so both names see the change.' }],
      n: 'Do it with paper: write “kitchen” on a slip, copy the slip, hand the copy to somebody. How many kitchens are there?' },

    { h: 'Count the robots', ek: ['1.12.B.1'], b: [
      { predict: 'Robot a = new Robot();\nRobot b = new Robot();\nRobot c = a;\nc.drive();\nc = b;\nc.drive();\nb.drive();\nSystem.out.println(a.getBattery() + " " + b.getBattery());', pre: BOT, q: 'Every `drive()` takes 40 off the battery, and all robots start at 100. Draw a box for every robot and an arrow for every variable. What is printed?', why: '`c` first points to the robot of `a`, later to the robot of `b`. So the first robot drove once and the second one twice.' },
      { think: 'Three variables. How many robots were built?', a: 'Two. `new` was called twice, and only `new` builds a robot. A variable is just a name with an arrow, and arrows can be moved.' }] },

    { h: 'Losing a robot', ek: ['1.12.B.1'], b: [
      { step: BOT + '\n\nRobot a = new Robot();\nRobot b = new Robot();\nb.drive();\na = b;\nSystem.out.println(a.getBattery());', wide: 1, q: 'Two robots, two names. What happens to the first robot when line 16 runs?', quiz: [{ line: 17, out: 1, q: 'What does this line print?' }] },
      { think: 'Can the program still reach the first robot?', a: 'No. No variable holds its address anymore, so nobody can ever call it again. Java notices that and clears it away.' }] },

    { h: 'It runs in the family', ek: ['1.12.A.2', '1.12.A.3'], b: [
      { side: [[{ code: 'Object\n   Instrument        has a name, can play\n      Guitar         has strings\n      Drum           has a size', frag: 1, nonum: 1, plain: 1, cap: 'Each class is a special kind of the class above it.' }, 'A **superclass** holds what several classes have in common. A **subclass** has all of that, and can add more. This is called **inheritance**. At the top of every family is the class `Object`: every other class in Java is a subclass of it.'],
        [{ sort: ['True', 'False'], q: 'True or false?', items: [['Every `Guitar` can `play`.', 0, 'It gets that from `Instrument`.'], ['Every `Instrument` has strings.', 1, 'A drum is an instrument, too.'], ['`Instrument` is a superclass of `Drum`.', 0], ['`String` is a subclass of `Object`.', 0, 'All other classes are.'], ['`Object` is a subclass of `Instrument`.', 1, 'It is the other way around.']], why: 'Read a subclass as “is a kind of”: a guitar is a kind of instrument. The sentence does not work backwards.' }]] },
      { exam: 'You need the words superclass, subclass and inheritance. Writing such a family of classes yourself is not part of the exam.' }] },

    { h: 'How the exam asks it', rest: ['One robot, two names'], b: [
      { ask: 'Which of the following best describes the relationship between a class and an object?', t: '1.12', sk: '4.A', look: ['The plan and the thing', 'One plan, many monsters'], o: ['A class is a blueprint, and an object is an instance of it.', 'An object is a blueprint, and a class is an instance of it.', 'A class is a collection of objects of different types.', 'An object is a method that belongs to a class.'], why: 'The class says which attributes and behaviors there are. Each object has its own values for the attributes.', no: ['This is the wrong way around.', 'A class describes objects. It is not a container full of them.', 'Methods define behaviors of objects. They are not objects themselves.'], v: 'man' },
      { ask: 'How many `Song` objects are created when the following code segment is executed?', code: 'Song a = new Song("Blue", 180);\nSong b = a;\nSong c = new Song("Blue", 180);\nb = c;\na = c;', t: '1.12', sk: '4.A', look: ['Count the robots'], o: ['2', '1', '3', '5'], why: 'Only `new` creates a `Song`, and it is executed twice. The other statements only change references.', no: ['The second song has the same data, but it is a second object.', 'There are three variables, but `b` never gets an object of its own.', 'An assignment without `new` does not create an object.'], v: { own: 1, b: 'class Song { public static int made = 0; public Song(String t, int s) { made++; } }', e: 'System.out.println(Song.made);' } },
      { ask: 'A program contains the class `Book` and its subclass `AudioBook`. Which statement is true?', t: '1.12', sk: '4.A', look: ['It runs in the family'], o: ['An `AudioBook` object has the attributes and behaviors of `Book`.', 'A `Book` object has all attributes and behaviors of `AudioBook`.', '`Book` has no superclass, because `AudioBook` is below it.', '`AudioBook` is the superclass of `Book`.'], why: 'A subclass inherits what its superclass defines, and it can add more.', no: ['Inheritance goes from the superclass to the subclass, never back.', 'Every other class is a subclass of `Object`, so `Book` has a superclass, too.', 'This is the wrong way around: `Book` is the superclass.'], v: 'man' }] }
  ]
});
})();
