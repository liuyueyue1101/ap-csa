(function () {
APCSA.lesson('u4-8', {
  topic: '4.8', title: 'A list that can grow', full: 'ArrayList Methods', mins: 60,
  goal: 'Create an `ArrayList` and predict exactly what `add`, `get`, `set`, `remove` and `size` do to it.',
  art: { code: 'list.add("Bo");\nlist.add(0, "Ana");\nlist.remove(1);\nlist.size()', frag: 1 },
  recap: ['Which method changes an element without changing the size?', 'What happens to the elements after the one you remove?', 'What do `set` and `remove` give back?', 'What are the valid indices for `get`? And for `add(index, x)`?', 'Why does `ArrayList<int>` not compile?'],
  home: 'Without looking, write the six methods of the Java Quick Reference for `ArrayList` and what each one returns.',
  sum: ['`ArrayList<String> list = new ArrayList<String>();` makes an empty list. Between `<` and `>` stands a class: `Integer`, not `int`.', '`add(x)` puts x at the end. `add(i, x)` inserts it, and the rest moves right.', '`remove(i)` takes out an element and gives it back. The rest moves left.', '`set(i, x)` replaces an element and gives back the old one. The size stays the same. `get(i)` only reads.', 'Valid indices go from `0` to `size() - 1`. Only `add(i, x)` also allows `size()`.', 'A list is an object: `b = a;` gives two names for one list, and a method can change a list that it receives.'],
  scenes: [
    { b: ['An array never changes its length. A playlist does. So does a cart, a team, a list of messages.\n\nAn **ArrayList** grows and shrinks while the program runs.'], n: 'Warm-up from 4.7: what goes into the box, and why does ArrayList need it?' },

    { h: 'Create one', ek: ['4.8.A.1', '4.8.A.2', '4.8.A.3', '4.8.A.4'], b: [
      { side: [[{ code: `import java.util.ArrayList;

ArrayList<String> songs = new ArrayList<String>();
ArrayList<Integer> scores = new ArrayList<Integer>();` }, 'The type in `< >` says what the list holds. A new list is **empty**: size 0.'], [{ sort: ['Compiles', 'Does not compile'], q: 'With the two lists on the left:', items: [['`songs.add("Low Tide");`', 0], ['`scores.add(12);`', 0, 'The `int` is boxed into an `Integer`.'], ['`scores.add("12");`', 1, 'The type in `< >` lets the compiler catch this mistake.'], ['`ArrayList<int> a = new ArrayList<int>();`', 1, 'A list holds objects. Use `Integer`.'], ['`songs[0] = "x";`', 1, 'Brackets are for arrays. Use `set`.']], why: 'Writing the element type turns a crash at run time into an error at compile time.' }]] }] },

    { h: 'Everybody move over', ek: ['4.8.A.5'], b: [
      { step: `ArrayList<String> line = new ArrayList<String>();
line.add("Ana");
line.add("Bo");
line.add(1, "Cy");
line.add(0, "Di");
String out = line.remove(2);
line.set(0, "Eve");
System.out.println(line + " " + out);`, q: 'Think of people standing in a line. Watch the index numbers above the boxes.', quiz: [{ line: 5, v: 'line', q: 'Write the list after this line, in the form `[A, B, C]`.' }, { line: 6, v: 'out', q: 'Which name does `remove(2)` give back?' }, { line: 8, out: 1 }] }],
      n: 'Six cards with names on the table work even better for the first pass. Insert a card: every card after it moves right. Remove a card: every card after it moves left.' },

    { h: 'The six methods', ek: ['4.8.A.5'], b: [
      { table: [['Method', 'What it does', 'Gives back'], ['`size()`', 'counts the elements', '`int`'], ['`add(x)`', 'puts x at the **end**', '`true`'], ['`add(i, x)`', 'inserts x at i, the rest moves right', 'nothing'], ['`get(i)`', 'reads the element at i', 'the element'], ['`set(i, x)`', 'replaces the element at i, size stays the same', 'the **old** element'], ['`remove(i)`', 'takes out the element at i, the rest moves left', 'the removed element']] },
      { exam: 'This table is on the **Java Quick Reference** you get during the exam. Methods such as `contains` and `indexOf` exist, but they are not on it, and you never need them.' }] },

    { h: 'Trace it on paper', b: [
      { viz: 'filltable', q: 'Write the list after each statement. Start: `[5, 8, 2]`.', head: ['statement', 'list afterwards'], rows: [['`a.add(8);`', '«[5, 8, 2, 8]»'], ['`a.remove(1);`', '«[5, 2, 8]»'], ['`a.set(1, 9);`', '«[5, 9, 8]»'], ['`a.add(1, a.get(2));`', '«[5, 8, 9, 8]»'], ['`a.remove(a.size() - 1);`', '«[5, 8, 9]»']], ck: `ArrayList<Integer> a = new ArrayList<Integer>();
a.add(5);
a.add(8);
a.add(2);
a.add(8);
System.out.println(a);
a.remove(1);
System.out.println(a);
a.set(1, 9);
System.out.println(a);
a.add(1, a.get(2));
System.out.println(a);
a.remove(a.size() - 1);
System.out.println(a);`, why: '`remove(1)` means **the element at index 1**, not the value 1.' }] },

    { h: 'Valid indices', ek: ['4.8.A.6'], b: [
      { sort: ['Works', 'IndexOutOfBoundsException'], q: '`list` has exactly 3 elements. Each line starts from that same list.', items: [['`list.get(2)`', 0], ['`list.get(3)`', 1], ['`list.add(3, x)`', 0, 'Inserting at `size()` is the same as adding at the end.'], ['`list.set(3, x)`', 1, 'There is nothing at index 3 to replace.'], ['`list.add(4, x)`', 1, 'That would leave a gap.'], ['`list.remove(list.size())`', 1]], why: '`get`, `set` and `remove` need an index that exists: 0 to `size() - 1`. Only `add` may also use `size()`.' }] },

    { h: 'Lists are objects too', b: [
      { predict: `public static void tidy(ArrayList<String> x) {
    x.remove(0);
    x = new ArrayList<String>();
    x.add("new");
}

ArrayList<String> a = new ArrayList<String>();
a.add("one");
a.add("two");
ArrayList<String> b = a;
b.add("three");
tidy(a);
System.out.println(a);
System.out.println(b.size());`, q: 'Two old rules at once: copied references, and a replaced reference.', why: '`a`, `b` and `x` refer to the same list until line 3. The new list in `tidy` is lost when the method ends.' }] },

    { h: 'Edit a playlist', b: [
      { run: `// puts song at the front of list
public static void playFirst(ArrayList<String> list, String song) {

}

// exchanges the elements at positions i and j
public static void swap(ArrayList<String> list, int i, int j) {

}

// moves the last element to the front
public static void rotate(ArrayList<String> list) {

}`, q: 'Each method needs only one to three lines. Every list has at least one element.', pre: 'public static ArrayList<String> make(String s) { ArrayList<String> r = new ArrayList<String>(); for (String x : s.split(" ")) { r.add(x); } return r; }', tests: [['playFirst', 'ArrayList<String> p = make("b c"); playFirst(p, "a"); System.out.println(p);'], ['swap 0 and 2', 'ArrayList<String> p = make("a b c d"); swap(p, 0, 2); System.out.println(p);'], ['swap with itself', 'ArrayList<String> p = make("a b"); swap(p, 1, 1); System.out.println(p);'], ['rotate', 'ArrayList<String> p = make("a b c"); rotate(p); System.out.println(p);'], ['rotate one element', 'ArrayList<String> p = make("a"); rotate(p); System.out.println(p);']], hint: ['`list.add(0, song);`', '`set` gives back the old element, which makes swapping short: `list.set(i, list.set(j, list.get(i)));` A `temp` variable is just as good.', '`remove` gives back what it removed. Add that at index 0.'],
        sol: `// puts song at the front of list
public static void playFirst(ArrayList<String> list, String song) {
    list.add(0, song);
}

// exchanges the elements at positions i and j
public static void swap(ArrayList<String> list, int i, int j) {
    String temp = list.get(i);
    list.set(i, list.get(j));
    list.set(j, temp);
}

// moves the last element to the front
public static void rotate(ArrayList<String> list) {
    String last = list.remove(list.size() - 1);
    list.add(0, last);
}`, win: 'With an array, rotate needed a loop. The list does the shifting for you.' }] },

    { h: 'How the exam asks it', rest: ['Valid indices', 'Lists are objects too'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `ArrayList<Integer> nums = new ArrayList<Integer>();
nums.add(4);
nums.add(7);
nums.add(0, 9);
nums.set(1, 5);
nums.add(nums.remove(0));
System.out.println(nums);`, t: '4.8', sk: '3.B', look: ['Everybody move over', 'The six methods'], o: ['`[5, 7, 9]`', '`[9, 5, 7]`', '`[5, 7, 0]`', '`[4, 7, 9]`'], why: '`[9, 4, 7]`, then `[9, 5, 7]`. `remove(0)` takes out 9 and gives it back, and `add` puts it at the end.', no: ['The last statement still moves the 9.', '`remove(0)` gives back the element, not the index.', '`set(1, 5)` replaced the 4.'], v: 'out' },
      { ask: '`words` is an `ArrayList<String>` containing `["up", "on", "at", "by"]`. Which code segment changes it to `["up", "in", "by"]`?', t: '4.8', sk: '2.B', look: ['Everybody move over', 'Trace it on paper'], o: ['```\nwords.set(1, "in");\nwords.remove(2);', '```\nwords.add(1, "in");\nwords.remove(2);', '```\nwords.remove(1);\nwords.set(2, "in");', '```\nwords.remove(2);\nwords.add(1, "in");'], why: '`set` replaces "on", then index 2 is "at", which is removed.', no: ['`add` inserts, so "at" is still in the list: up, in, at, by.', 'After removing "on", index 2 is "by": the result is up, at, in.', 'After removing "at", "in" is inserted before "on": up, in, on, by.'], v: { x: '[up, in, by]', w: 'System.out.println(words);' }, pre: 'ArrayList<String> words = new ArrayList<String>(); words.add("up"); words.add("on"); words.add("at"); words.add("by");' },
      { ask: 'Which declaration creates an empty list that can store decimal numbers?', t: '4.8', sk: '2.B', look: ['Create one'], o: ['`ArrayList<Double> d = new ArrayList<Double>();`', '`ArrayList<double> d = new ArrayList<double>();`', '`ArrayList<Double> d = new ArrayList<Double>;`', '`Double[] d = new ArrayList<Double>();`'], why: 'The element type must be a class, and the constructor call needs parentheses.', no: ['`double` is a primitive type.', 'The parentheses of the constructor call are missing.', 'An array variable cannot refer to an `ArrayList`.'], v: { p: 1 } }] }
  ]
});
})();
