APCSA.lesson('u4-7', {
  topic: '4.7', title: 'Numbers in a box', full: 'Wrapper Classes', mins: 35,
  goal: 'Use `Integer` and `Double` objects, and know when Java boxes and unboxes for you.',
  art: { code: 'int n = 5;\nInteger box = n;     // boxing\nint m = box + 1;     // unboxing' },
  recap: ['Why do `Integer` and `Double` exist at all?', 'What is autoboxing?', 'What happens when Java unboxes `null`?', 'How do you compare two `Integer` objects safely?'],
  home: 'Explain to someone why `Double d = 5;` does not compile but `Double d = 5.0;` does.',
  sum: ['An `Integer` or `Double` object holds one number that never changes (**immutable**). Both classes need no import.', '**Autoboxing** puts an `int` into an `Integer` by itself. **Unboxing** takes it out again, for example to calculate.', 'An `int` is boxed only as an `Integer`, a `double` only as a `Double`. `Double d = 12;` does not compile.', '`Integer.parseInt("42")` gives an `int`, `Double.parseDouble("2.5")` gives a `double`.', 'Unboxing `null` throws a `NullPointerException`.', '`==` compares the references of two boxes. Use `equals`, or compare `int` values.'],
  scenes: [
    { b: ['The next lesson brings `ArrayList`, which stores **objects** only. An `int` is not an object. So Java offers a small box around it: `Integer`.'], n: 'Short lesson, pair it with 4.8 in one session.' },

    { h: 'In and out of the box', ek: ['4.7.A.1', '4.7.A.2', '4.7.A.3'], b: [
      { step: `Integer a = 7;
int b = a;
b++;
System.out.println(a + " " + b);
Double d = 2.5;
double sum = d + a;
System.out.println(sum);`, q: 'Line 1 puts 7 into a box (**autoboxing**). Line 2 takes a copy out (**unboxing**).', quiz: [{ line: 4, out: 1 }, { line: 7, out: 1 }] },
      'An `Integer` or `Double` object is **immutable**: the number in the box never changes. Both classes belong to `java.lang`, so you need no `import`.' ] },

    { h: 'Boxing, unboxing, or an error?', ek: ['4.7.A.2', '4.7.A.3'], b: [
      { sort: ['Boxing', 'Unboxing', 'Does not compile'], q: 'What does Java do on each line?', items: [
        ['`Integer x = 12;`', 0], ['`int y = x;` where `x` is an `Integer`', 1], ['`Double d = 12;`', 2, 'Java boxes an `int` only into an `Integer`. Write `12.0`.'], ['passing `5` to a method with an `Integer` parameter', 0], ['`x + 1` where `x` is an `Integer`', 1, 'Arithmetic needs the primitive value.'], ['`Integer z = "12";`', 2, 'Text needs `Integer.parseInt("12")`.']], why: 'Each primitive type has its own box: `int` with `Integer`, `double` with `Double`.' }] },

    { h: 'Text to number', ek: ['4.7.A.4', '4.7.A.5'], b: [
      { predict: `String s = "42";
System.out.println(s + 1);
System.out.println(Integer.parseInt(s) + 1);
System.out.println(Double.parseDouble(s) + 1);`, why: 'Before parsing, `+` joins text. `parseInt` gives an `int`, `parseDouble` gives a `double`, so the last line has a decimal point.' }] },

    { h: 'Two traps', b: [
      { cmp: [{ h: 'An empty box', stops: 1, code: 'Integer score = null;\nint s = score;', p: 'It compiles, then throws a `NullPointerException`. There is nothing in the box to take out.' }, { h: 'Comparing boxes', code: 'Integer a = 1000;\nInteger b = 1000;\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));', p: 'Prints `false`, then `true`. `==` compares references, as with every object. Use `equals`, or compare `int` values.' }] }] },

    { h: 'How the exam asks it', rest: ['Text to number', 'Two traps'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `Integer a = 9;
Double b = 2.0;
int c = a / 2;
System.out.println(c + b);`, t: '4.7', sk: '3.B', look: ['u1-3/4 Two whole numbers make a whole number', 'In and out of the box'], o: ['6.0', '6.5', '6', '42.0'], why: '`a` is unboxed, `9 / 2` is 4, and `4 + 2.0` is `6.0`.', no: ['`9 / 2` is integer division, so the half is lost.', 'Adding a `double` gives a `double`.', 'Both are numbers here, so `+` adds.'], v: 'out' },
      { ask: 'Which statement causes a compile-time error?', t: '4.7', sk: '3.D', look: ['Boxing, unboxing, or an error?', 'u1-5/5 One way is free, the other needs your signature'], o: ['`Double d = 4;`', '`Integer i = 4;`', '`double e = 4;`', '`Double f = 4.0;`'], why: 'An `int` is boxed as an `Integer`, and an `Integer` is not a `Double`.', no: ['This is ordinary autoboxing.', 'An `int` can always be stored in a `double`.', '`4.0` is a `double`, so it is boxed as a `Double`.'], v: { s: 'ce' } }] }
  ]
});
