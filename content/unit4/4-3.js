(function () {
APCSA.lesson('u4-3', {
  topic: '4.3', title: 'A row of numbered boxes', full: 'Array Creation and Access', mins: 60,
  goal: 'Create arrays, read and change single elements, and never step outside the valid indices.',
  art: { code: 'int[] lane = {24, 31, 28, 19};\n\nlane[0]   // 24\nlane[3]   // 19\nlane[4]   // crash', frag: 1 },
  recap: ['What is the last valid index of an array with `n` elements?', 'What does `new String[3]` contain?', 'Can an array grow?', 'What happens to `a` when you write `b = a; b[0] = 99;`?'],
  home: 'Write from memory: how to create an array of 12 doubles, how to change its last element, and how to print its length.',
  sum: ['`int[] a = new int[5];` makes five elements with the default value `0`. Other types start with `0.0`, `false` or `null`. `int[] b = {4, 8, 2};` makes an array and fills it.', 'All elements have the same type. The length never changes. It is `a.length`, without parentheses.', 'Valid indices go from `0` to `a.length - 1`. Any other index throws an `ArrayIndexOutOfBoundsException`.', '`new Creature[3]` makes three empty places and no creatures. Each place holds `null`.', '`b = a;` copies the reference: two names, one array. A method can change the elements of an array that it receives.', 'To swap two elements, save one of them in a third variable first.'],
  scenes: [
    { b: ['Seven days, seven step counts. Seven variables? With an **array** you get one name and numbered boxes.\n\nThe numbers start at **0**. Half of all array bugs come from that one fact.'], n: 'Warm-up from 4.2: "What do you remember while finding the largest value?"' },

    { h: 'Make one, fill it, read it', ek: ['4.3.A.1', '4.3.A.2', '4.3.A.3', '4.3.A.5'], b: [
      { step: `int[] steps = new int[5];
steps[0] = 6200;
steps[3] = 9100;
steps[4] = steps[3] + 400;
System.out.println(steps[1]);
System.out.println(steps.length);`, q: 'Look at the array right after line 1. Who put the zeros there?', quiz: [{ line: 4, v: 'steps.4', q: 'What will be stored in `steps[4]`?' }, { line: 5, out: 1 }, { line: 6, out: 1 }] },
      { table: [['`new` with element type', 'every element starts as'], ['`int`', '`0`'], ['`double`', '`0.0`'], ['`boolean`', '`false`'], ['`String` or any class', '`null`']] },
      'All elements of an array have the same type: an `int[]` holds only `int` values. The length is fixed when the array is created, and `length` has **no parentheses**.'] },

    { h: 'When you know the values', ek: ['4.3.A.4', '4.3.A.6'], b: [
      { predict: `String[] team = {"Ana", "Bo", "Cy", "Di"};
team[1] = "Eve";
System.out.println(team[team.length - 1]);
System.out.println(team[0] + team[1]);
System.out.println(team[2].substring(0, 1));`, q: 'An **initializer list** creates and fills the array in one step. Three lines of output.', why: 'The last element is at `length - 1`. `team[2]` is a `String`, so every `String` method works on it.' },
      { table: [['', 'Array', 'String', 'ArrayList (soon)'], ['how many', '`a.length`', '`s.length()`', '`list.size()`'], ['one element', '`a[i]`', '`s.substring(i, i + 1)`', '`list.get(i)`']] },
      { tip: 'An index can be any `int` expression, even an element of an array. With `int[] a = {2, 7, 5};` the value of `a[a[0]]` is 5. Work from the inside out: `a[0]` is 2, and `a[2]` is 5.' }] },

    { h: 'One step too far', ek: ['4.3.A.6'], b: [
      { step: `int[] lane = {24, 31, 28};
int i = 1;
System.out.println(lane[i]);
i++;
System.out.println(lane[i]);
i++;
System.out.println(lane[i]);`, stops: 1, q: 'Keep going until it breaks. What was `i` at that moment?' },
      { sort: ['Works', 'Out of bounds'], q: '`int[] a = new int[8];` Which index expressions work?', items: [['`a[0]`', 0], ['`a[8]`', 1], ['`a[a.length - 1]`', 0], ['`a[a.length]`', 1, 'This is always one too far, for every array.'], ['`a[3 + 4]`', 0], ['`a[-1]`', 1]], why: 'Valid indices go from `0` to `length - 1`. Anything else throws an `ArrayIndexOutOfBoundsException` while the program runs.' }] },

    { h: 'Boxes full of arrows', ek: ['4.3.A.1', '4.3.A.3'], b: [
      { step: `class Creature {
    private String name;
    public Creature(String n) { name = n; }
    public String getName() { return name; }
}

Creature[] zoo = new Creature[3];
zoo[0] = new Creature("Momo");
zoo[2] = zoo[0];
System.out.println(zoo[2].getName());
System.out.println(zoo[1].getName());`, stops: 1, q: 'An array of objects stores **references**. How many creatures exist at the end? Why does the last line fail?' },
      { trap: '`new Creature[3]` creates three empty places and **no creatures**. Every place is `null` until you put an object there.' }] },

    { h: 'The array variable is an arrow too', b: [
      { step: `public static void boost(int[] a) {
    a[0] = a[0] + 10;
}

int[] x = {1, 2, 3};
int[] y = x;
y[1] = 50;
boost(x);
System.out.println(x[0] + " " + x[1]);
System.out.println(y[0] + " " + y[1]);`, q: 'How many arrays are there?', quiz: [{ line: 9, out: 1 }, { line: 10, out: 1 }] },
      '`y = x` copies the reference, just as with objects. A method that receives an array can change the caller’s elements.' ] },

    { h: 'Swap without losing a value', b: [
      { run: `public static void swapEnds(int[] a) {
    a[0] = a[a.length - 1];
    a[a.length - 1] = a[0];
}`, q: '`swapEnds` should exchange the first and the last element. Run it, see what goes wrong, and fix it.', tests: [['{1, 2, 3, 4}', 'int[] a = {1, 2, 3, 4}; swapEnds(a); System.out.println(Arrays.toString(a));'], ['{7, 9}', 'int[] a = {7, 9}; swapEnds(a); System.out.println(Arrays.toString(a));'], ['one element', 'int[] a = {5}; swapEnds(a); System.out.println(Arrays.toString(a));']], hint: ['After line 2 the old first value is gone. Save it before you overwrite it.', '`int temp = a[0];`'],
        sol: `public static void swapEnds(int[] a) {
    int temp = a[0];
    a[0] = a[a.length - 1];
    a[a.length - 1] = temp;
}`, win: 'Save, overwrite, put back. You will use this swap again when you reverse an array and in selection sort.' }] },

    { h: 'Find the line that will not compile', b: [
      { bug: `int[] a = new int[4];
double[] d = {1, 2.5, 3};
int[] b = {1, 2, 3};
b = {4, 5, 6};
a = b;`, line: 4, ce: 1, q: 'Four of these lines are fine.', why: 'The `{ }` shortcut works only in the declaration. Later you must write `b = new int[] {4, 5, 6};`', not: { 2: 'An `int` fits into a `double`, so `1` becomes `1.0`.', 5: '`a` simply refers to the other array now. The lengths do not have to match.' } }] },

    { h: 'How the exam asks it', rest: ['Swap without losing a value'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `int[] arr = {3, 6, 1, 0, 2};
arr[arr[2]] = 9;
arr[4] = arr[arr[0]] + arr[1];
System.out.println(arr[4]);`, t: '4.3', sk: '3.B', look: ['When you know the values', 'Make one, fill it, read it'], o: ['9', '2', '6', '15'], why: '`arr[2]` is 1, so `arr[1]` becomes 9. `arr[0]` is 3, so `arr[arr[0]]` is `arr[3]`, which is 0. The sum is 9.', no: ['2 is the old value of `arr[4]`.', 'By the time line 3 runs, `arr[1]` is 9, not 6.', 'This adds 6, but `arr[3]` is 0.'], v: 'out' },
      { ask: 'Consider the following code segment. What happens when it is executed?', code: `String[] words = new String[3];
words[0] = "red";
words[1] = "blue";
System.out.println(words[0].length() + words[2].length());`, t: '4.3', sk: '3.B', look: ['Boxes full of arrows', 'One step too far'], o: ['A `NullPointerException` is thrown.', '`3` is printed.', 'An `ArrayIndexOutOfBoundsException` is thrown.', '`3null` is printed.'], why: '`words[2]` is a valid place, but it holds `null`, and calling a method on `null` throws the exception.', no: ['`null` has no length, not even 0.', 'Index 2 is valid for length 3.', 'Nothing is printed, because the exception happens first.'], v: 'rt' },
      { ask: 'Consider the following method and code segment. What is printed?', code: `public static void change(int[] a, int n) {
    a[0] = n;
    n = a[1];
}

int[] nums = {5, 8};
int n = 2;
change(nums, n);
System.out.println(nums[0] + " " + n);`, t: '4.3', sk: '3.C', look: ['The array variable is an arrow too', 'u3-5/7 Parameters get copies'], o: ['`2 2`', '`5 2`', '`2 8`', '`5 8`'], why: 'The method changes the caller’s array through the reference. The `int` was copied, so the caller’s `n` stays 2.', no: ['The parameter `a` refers to the same array, so `nums[0]` does change.', 'Changing the parameter `n` does not affect the caller’s `n`.', 'This swaps both rules: arrays are reached through a reference, ints are copied.'], v: 'out' }] }
  ]
});
})();
