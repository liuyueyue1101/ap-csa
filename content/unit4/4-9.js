(function () {
const MAKE = 'public static ArrayList<Integer> make(int[] a) { ArrayList<Integer> r = new ArrayList<Integer>(); for (int x : a) { r.add(x); } return r; }';
APCSA.lesson('u4-9', {
  topic: '4.9', title: 'The list that skips', full: 'ArrayList Traversals', mins: 60,
  goal: 'Traverse an `ArrayList`, and remove or insert elements during the walk **without** skipping any.',
  art: { code: 'for (int i = 0; i < list.size(); i++) {\n    if (list.get(i) == 0) {\n        list.remove(i);\n    }\n}', cap: 'looks right, is wrong', frag: 1 },
  recap: ['Why does removing inside a forward loop skip an element?', 'Name two ways to fix it.', 'What does Java throw if you remove inside an enhanced `for` loop?', 'Why does inserting inside a forward loop sometimes never end?'],
  home: 'Write "remove all negative numbers" twice: once with a backward loop, once with a `while` loop.',
  sum: ['The walks are the same as with an array: `list.get(i)` while `i < list.size()`, or `for (String s : list)`.', 'After `remove(i)` the next element slides into place `i`, and `i++` jumps over it.', 'Three cures: walk backward, move on only when nothing was removed, or step back with `i--` after removing.', 'Never add or remove in an enhanced loop: Java can throw a `ConcurrentModificationException`.', '`add(i, x)` pushes the current element to `i + 1`, so a forward loop meets it again. Add an extra `i++` after the insertion.', 'Index too large: a list throws an `IndexOutOfBoundsException`, an array an `ArrayIndexOutOfBoundsException`.'],
  scenes: [
    { b: ['Walking along a list works like walking along an array. The trouble starts when the list **changes under your feet**.'], n: 'Warm-up: what happens to the elements after a removed one? Use the cards from last time.' },

    { h: 'The same two walks', ek: ['4.9.A.1', '4.9.A.3'], b: [
      { fill: `ArrayList<String> crew = new ArrayList<String>();
crew.add("Ana");
crew.add("Bo");

for (int i = 0; i < «crew.size()»; i++) {
    System.out.println(«crew.get(i)»);
}

for («String» name : «crew») {
    System.out.println(name);
}`, q: 'Translate the array loops you know into list loops.', why: '`a.length` becomes `list.size()`, and `a[i]` becomes `list.get(i)`. The enhanced loop looks exactly the same.' },
      { trap: 'With an index that is too large, a list throws an `IndexOutOfBoundsException`. An array throws an `ArrayIndexOutOfBoundsException`. The exam offers both as options.' }] },

    { h: 'Remove, and watch who gets away', ek: ['4.9.A.2'], b: [
      { step: `ArrayList<Integer> a = new ArrayList<Integer>();
a.add(4);
a.add(6);
a.add(7);
a.add(8);
for (int i = 0; i < a.size(); i++) {
    if (a.get(i) % 2 == 0) {
        a.remove(i);
    }
}
System.out.println(a);`, q: 'The goal: remove every even number. Watch what stands at index 0 after the first removal, and where `i` goes next.', quiz: [{ line: 8, v: 'a', q: 'Write the list after this removal: `[...]`' }, { line: 11, out: 1 }] },
      'After a removal the next element slides into place `i`. Then `i++` jumps over it. The 6 was never even looked at.'],
      n: 'Let the student say the sentence: "The next one moved here, and I walked past it."' },

    { h: 'Three cures', ek: ['4.9.A.2'], b: [
      { cmp: [{ h: 'Walk backwards', pre: MAKE + ' ArrayList<Integer> a = make(new int[] {4, 6, 7});', code: `for (int i = a.size() - 1; i >= 0; i--) {
    if (a.get(i) % 2 == 0) {
        a.remove(i);
    }
}`, p: 'Only elements you have **already** checked move.' }, { h: 'Move on only if nothing left', pre: MAKE + ' ArrayList<Integer> a = make(new int[] {4, 6, 7});', code: `int i = 0;
while (i < a.size()) {
    if (a.get(i) % 2 == 0) {
        a.remove(i);
    } else {
        i++;
    }
}`, p: 'After a removal, look at the same place again.' }, { h: 'Step back after removing', pre: MAKE + ' ArrayList<Integer> a = make(new int[] {4, 6, 7});', code: `for (int i = 0; i < a.size(); i++) {
    if (a.get(i) % 2 == 0) {
        a.remove(i);
        i--;
    }
}`, p: 'Works, and is easy to forget.' }] },
      { think: 'A list has no two even numbers next to each other. Does the wrong version from the last scene still work?', a: 'Yes, by luck. Only an element **directly after** a removed one gets skipped, and it is odd here. Test data with neighbors that must both be removed is what shows the bug.' }] },

    { h: 'Never change the size in an enhanced loop', ek: ['4.9.A.4'], b: [
      { step: `ArrayList<String> names = new ArrayList<String>();
names.add("Ana");
names.add("Bo");
names.add("Cy");
for (String n : names) {
    if (n.length() == 3) {
        names.remove(0);
    }
}
System.out.println(names);`, stops: 1, q: 'The enhanced loop assumes that the list keeps its size. What does Java do?' },
      { key: 'Adding or removing inside an enhanced `for` loop can cause a `ConcurrentModificationException`. Reading is fine. Calling methods on the elements is fine.' }] },

    { h: 'Inserting is just as tricky', ek: ['4.9.A.2'], b: [
      { bug: `// put a 0 in front of every 5
int i = 0;
while (i < a.size()) {
    if (a.get(i) == 5) {
        a.add(i, 0);
    }
    i++;
}`, pre: MAKE + ' ArrayList<Integer> a = make(new int[] {5, 1});', line: 5, q: 'For `[5, 1]` this loop never ends. Click the line after which one more step is missing.', why: 'Inserting pushes the 5 one place to the right. Then `i++` lands on the **same 5** again, forever. After the insertion, add an extra `i++`.', clue: 'Follow the 5. Where is it after line 5, and where is `i` after line 7?', fix: `// put a 0 in front of every 5
int i = 0;
while (i < a.size()) {
    if (a.get(i) == 5) {
        a.add(i, 0);
        i++;
    }
    i++;
}` }] },

    { h: 'Clean up a chat', b: [
      { run: `// removes every message that has fewer than 3 letters
public static void removeShort(ArrayList<String> chat) {

}

// removes every message that is equal to the one directly before it
public static void removeRepeats(ArrayList<String> chat) {

}`, pre: 'public static ArrayList<String> chat(String s) { ArrayList<String> r = new ArrayList<String>(); for (String x : s.split(" ")) { r.add(x); } return r; }', q: 'Test data on purpose: neighbors that must both go.', tests: [['removeShort', 'ArrayList<String> c = chat("ok hi hello no yes k"); removeShort(c); System.out.println(c);'], ['removeShort, all of them', 'ArrayList<String> c = chat("a b c"); removeShort(c); System.out.println(c);'], ['removeRepeats', 'ArrayList<String> c = chat("hey hey hey what what hey"); removeRepeats(c); System.out.println(c);'], ['removeRepeats, the last two', 'ArrayList<String> c = chat("hey what ok ok"); removeRepeats(c); System.out.println(c);'], ['removeRepeats, one message', 'ArrayList<String> c = chat("hey"); removeRepeats(c); System.out.println(c);']], hint: ['Walk backwards. Then removals never disturb what is still ahead.', 'For repeats, compare `chat.get(i)` with `chat.get(i - 1)` and stop at `i = 1`.', 'Compare Strings with `equals`.'],
        sol: `// removes every message that has fewer than 3 letters
public static void removeShort(ArrayList<String> chat) {
    for (int i = chat.size() - 1; i >= 0; i--) {
        if (chat.get(i).length() < 3) {
            chat.remove(i);
        }
    }
}

// removes every message that is equal to the one directly before it
public static void removeRepeats(ArrayList<String> chat) {
    for (int i = chat.size() - 1; i > 0; i--) {
        if (chat.get(i).equals(chat.get(i - 1))) {
            chat.remove(i);
        }
    }
}`, win: 'No one gets skipped. This is the heart of many ArrayList questions.' }] },

    { h: 'How the exam asks it', rest: ['Inserting is just as tricky'], b: [
      { ask: 'Consider the following method. `list` contains `[1, 3, 3, 2, 3]`. What does it contain after the call `prune(list, 3)`?', pre: MAKE, code: `public static void prune(ArrayList<Integer> list, int k) {
    for (int i = 0; i < list.size(); i++) {
        if (list.get(i) == k) {
            list.remove(i);
        }
    }
}`, t: '4.9', sk: '3.C', look: ['Remove, and watch who gets away'], o: ['`[1, 3, 2]`', '`[1, 2]`', '`[1, 3, 2, 3]`', '`[1, 3, 3, 2, 3]`'], why: 'Removing the 3 at index 1 lets the next 3 slide into its place, and `i++` skips it. The last 3 is found and removed.', no: ['This is what the method was meant to do. One 3 is skipped.', 'The last 3 is not skipped, because a 2 stands before it.', 'Two elements are removed.'], v: { e: 'ArrayList<Integer> l = make(new int[] {1, 3, 3, 2, 3}); prune(l, 3); System.out.println(l);' } },
      { ask: 'Which loop removes **all** strings of length 1 from `ArrayList<String> w`, whatever it contains?', t: '4.9', sk: '3.D', look: ['Three cures', 'Remove, and watch who gets away', 'Never change the size in an enhanced loop'], pre: 'ArrayList<String> w = new ArrayList<String>(); w.add("a"); w.add("b"); w.add("cc"); w.add("d");', o: ['```\nfor (int i = w.size() - 1; i >= 0; i--) {\n    if (w.get(i).length() == 1) {\n        w.remove(i);\n    }\n}', '```\nfor (int i = 0; i < w.size(); i++) {\n    if (w.get(i).length() == 1) {\n        w.remove(i);\n    }\n}', '```\nfor (String s : w) {\n    if (s.length() == 1) {\n        w.remove(0);\n    }\n}', '```\nfor (int i = w.size(); i > 0; i--) {\n    if (w.get(i).length() == 1) {\n        w.remove(i);\n    }\n}'], why: 'Going backwards, a removal only moves elements that were already checked.', no: ['It skips the element after each removed one.', 'It removes the wrong element and changes the size inside an enhanced loop.', '`w.get(w.size())` is out of bounds in the first pass.'], v: { x: '[cc]', w: 'System.out.println(w);' } },
      { ask: 'Consider the following code segment. What is the result of executing it?', code: `ArrayList<Integer> v = new ArrayList<Integer>();
v.add(2);
v.add(5);
v.add(8);
for (int x : v) {
    if (x == 2) {
        v.add(9);
    }
}
System.out.println(v);`, t: '4.9', sk: '3.D', look: ['Never change the size in an enhanced loop'], o: ['A `ConcurrentModificationException` is thrown.', '`[2, 5, 8, 9]` is printed.', 'An `IndexOutOfBoundsException` is thrown.', 'The code does not compile.'], why: 'The list grows while the enhanced loop is walking through it. The next step of the loop notices and throws.', no: ['The loop never finishes, so the print statement is not reached.', 'No index is used here.', 'The compiler cannot see this problem.'], v: 'rt' }] }
  ]
});
})();
