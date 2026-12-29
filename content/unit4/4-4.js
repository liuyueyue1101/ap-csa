(function () {
APCSA.lesson('u4-4', {
  topic: '4.4', title: 'Walk the whole row', full: 'Array Traversals', mins: 60,
  goal: 'Traverse an array with an indexed loop or an enhanced `for` loop, and choose the right one.',
  art: { code: 'for (int i = 0; i < a.length; i++)\n\nfor (int value : a)', frag: 1, cap: 'two ways to walk' },
  recap: ['Say the header of an indexed traversal from memory.', 'What does the enhanced `for` variable hold: the element or a copy?', 'Name two jobs an enhanced `for` loop cannot do.', 'How can an enhanced `for` loop still change objects?'],
  home: 'Write both loops that print every element of `double[] prices`. Then write the version that prints them backwards.',
  sum: ['**Traversal** means visiting every element. With an index: `for (int i = 0; i < a.length; i++)`, and `a[i]` inside.', 'Enhanced loop: `for (int x : a)`. The variable `x` is a **copy** of the element, so a new value for `x` leaves the array alone.', 'Take the index when you want to change elements, compare neighbors, report a position, or walk in another order.', 'With an enhanced loop you can call methods on the objects and change them. You cannot put different objects into the array.'],
  scenes: [
    { b: ['**Traversing** means visiting every element, in order. It is the engine of Unit 4: sums, searches, sorting, all of it rides on this loop.'], n: 'Warm-up: last valid index? What does new String[3] contain?' },

    { h: 'The indexed walk', ek: ['4.4.A.1', '4.4.A.2'], b: [
      { step: `int[] lap = {62, 58, 71, 60};
int total = 0;
for (int i = 0; i < lap.length; i++) {
    total += lap[i];
}
System.out.println(total);`, q: 'Each pass has two numbers: the position `i` and the value `lap[i]`. Do not mix them up.', quiz: [{ line: 4, hit: 3, v: 'total', q: 'Third pass, `i` is 2. What will `total` be?' }] },
      { bug: `int[] lap = {62, 58, 71, 60};
int total = 0;
for (int i = 0; i <= lap.length; i++) {
    total += lap[i];
}
System.out.println(total);`, line: 3, q: 'This version crashes. Which line has the mistake?', why: '`<=` lets `i` become 4, and `lap[4]` does not exist. Use `<` with `length`.', not: { 4: 'The exception happens here, but the reason is one line up.' } }] },

    { h: 'The enhanced walk', ek: ['4.4.A.3', '4.4.A.4'], b: [
      { step: `int[] pts = {5, 8, 2};
for (int p : pts) {
    p = p * 10;
}
System.out.println(pts[0]);`, q: 'Read line 2 as "for each int p in pts". What exactly gets multiplied?', quiz: [{ line: 5, out: 1 }] },
      '`p` is a **copy** of the element. Changing the copy leaves the array alone.',
      { cmp: [{ h: 'No effect on the array', ok: false, code: 'int[] pts = {5, 8, 2};\nfor (int p : pts) {\n    p = p * 10;\n}' }, { h: 'Changes the array', ok: true, code: 'int[] pts = {5, 8, 2};\nfor (int i = 0; i < pts.length; i++) {\n    pts[i] = pts[i] * 10;\n}' }] }] },

    { h: 'Which loop fits the job?', ek: ['4.4.A.6'], b: [
      { sort: ['Either loop', 'Needs an index'], q: 'Every enhanced `for` loop can be rewritten with an index. The other direction does not always work.', items: [['add up all values', 0], ['double every value in the array', 1], ['print the values from last to first', 1], ['find the position of the largest value', 1, 'A position is an index.'], ['count how many values are negative', 0], ['swap each value with the next one', 1], ['look at every second element', 1]], why: 'You need the index when you **change** elements, need a **position**, or do not go straight from first to last. Most code that looks at **neighbors** uses it, too.' }] },

    { h: 'Same loop, two spellings', ek: ['4.4.A.6'], b: [
      { fill: `String[] names = {"Momo", "Pixel", "Rex"};

for (String n : names) {
    System.out.println(n);
}

for (int i = «0»; i < «names.length»; «i++|i += 1|i = i + 1») {
    System.out.println(«names[i]»);
}

int k = 0;
while («k < names.length|k <= names.length - 1») {
    System.out.println(«names[k]»);
    «k++|k += 1|k = k + 1»;
}`, q: 'Rewrite the enhanced loop twice.', why: 'All three print the same thing. The type before the colon is the **element type**, here `String`.' }] },

    { h: 'Copies of arrows can still reach objects', ek: ['4.4.A.5'], b: [
      { step: `class Creature {
    private int energy;
    public Creature(int e) { energy = e; }
    public void rest() { energy += 5; }
    public int getEnergy() { return energy; }
}

Creature[] zoo = {new Creature(1), new Creature(2)};
for (Creature c : zoo) {
    c.rest();
}
for (Creature c : zoo) {
    c = new Creature(99);
}
System.out.println(zoo[0].getEnergy());`, q: 'The first loop follows the arrow. The second loop replaces it. Which one matters to the array?', quiz: [{ line: 15, out: 1 }] },
      { key: 'With an enhanced loop you can **call methods** on the objects and change them. You cannot put **different** objects into the array.' }] },

    { h: 'Write two traversals', b: [
      { run: `// 1. returns how many values in a are greater than limit
public static int countAbove(int[] a, int limit) {
    return 0;
}

// 2. replaces every negative value in a with 0
public static void fixNegatives(int[] a) {

}`, q: 'Pick the loop that fits each job.', tests: [['countAbove', 'int[] a = {4, 9, 7, 9}; System.out.println(countAbove(a, 7) + " " + countAbove(a, 100));'], ['countAbove, equal does not count', 'int[] a = {7, 7}; System.out.println(countAbove(a, 7));'], ['fixNegatives', 'int[] a = {3, -1, 0, -8}; fixNegatives(a); System.out.println(Arrays.toString(a));'], ['fixNegatives, last element', 'int[] a = {-5}; fixNegatives(a); System.out.println(Arrays.toString(a));']], hint: ['The first job only reads, so an enhanced loop is fine.', 'The second job stores new values, so you need `a[i] = 0;`'],
        sol: `// 1. returns how many values in a are greater than limit
public static int countAbove(int[] a, int limit) {
    int count = 0;
    for (int value : a) {
        if (value > limit) {
            count++;
        }
    }
    return count;
}

// 2. replaces every negative value in a with 0
public static void fixNegatives(int[] a) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] < 0) {
            a[i] = 0;
        }
    }
}`, win: 'One reads, one writes. That difference decides the loop.' }] },

    { h: 'How the exam asks it', rest: ['Copies of arrows can still reach objects'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `int[] a = {2, 4, 6, 8, 10};
for (int i = 1; i < a.length; i += 2) {
    a[i] = a[i - 1] + a[i];
}
for (int x : a) {
    System.out.print(x + " ");
}`, t: '4.4', sk: '3.B', look: ['The indexed walk', 'The enhanced walk'], o: ['`2 6 6 14 10 `', '`2 6 12 20 30 `', '`2 4 6 8 10 `', '`6 4 14 8 10 `'], why: '`i` is 1 and 3 only. `a[1]` becomes 2 + 4 and `a[3]` becomes 6 + 8.', no: ['That would be the result with `i++`: a running total.', 'The loop stores into `a[i]`, so the array does change.', 'The sum is stored at the odd index, not at the one before it.'], v: 'out' },
      { ask: 'Consider the following code segment. Which loop can replace the indexed loop so that the output stays the same?', code: `int[] vals = {3, 1, 4};
for (int i = 0; i < vals.length; i++) {
    System.out.print(vals[i]);
}`, t: '4.4', sk: '2.B', look: ['Same loop, two spellings', 'The enhanced walk'], o: ['```\nfor (int v : vals) {\n    System.out.print(v);\n}', '```\nfor (int v : vals) {\n    System.out.print(vals[v]);\n}', '```\nfor (int v = 0; v < vals.length; v++) {\n    System.out.print(v);\n}', '```\nfor (vals v : int) {\n    System.out.print(v);\n}'], why: 'The loop variable **is** the element.', no: ['`v` is already a value, not an index. `vals[3]` is out of bounds.', 'This prints the positions 0, 1, 2.', 'The order is element type, variable, colon, array.'], v: { each: '#', code: 'int[] vals = {3, 1, 4};', x: '314' } },
      { ask: 'The method below should return `true` if every element of `a` is even. What is the problem?', code: `public static boolean allEven(int[] a) {
    for (int x : a) {
        if (x % 2 == 0) {
            return true;
        }
    }
    return false;
}`, t: '4.4', sk: '3.D', look: ['u3-5/5 Returning from inside a loop', 'Which loop fits the job?'], o: ['It returns `true` as soon as it finds one even element.', 'It cannot use an enhanced `for` loop, because it needs an index.', 'It throws an exception when `a` contains an odd element.', 'It does not compile, because `x` is not declared.'], why: 'One even element proves nothing about the others. Return `false` at the first odd element, and `true` after the loop.', no: ['The method only reads values. No index is needed.', 'Odd values are simply skipped.', '`x` is declared in the loop header.'], v: { same: ['even(a) > 0', null, null, null], is: 'allEven(a)', in: ['int[] a = {1, 2, 3};', 'int[] a = {2, 4};', 'int[] a = {1, 3};', 'int[] a = {3, 5, 6};'], help: 'static int even(int[] a) { int n = 0; for (int x : a) { if (x % 2 == 0) { n++; } } return n; }' } }] }
  ]
});
})();
