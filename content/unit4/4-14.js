(function () {
APCSA.lesson('u4-14', {
  topic: '4.14', title: 'Look until you find it', full: 'Searching Algorithms', mins: 40,
  goal: 'Write and trace **linear search** in arrays, lists and 2D arrays, and count how much work it does.',
  art: { code: 'for (int i = 0; i < a.length; i++) {\n    if (a[i] == target) {\n        return i;\n    }\n}\nreturn -1;', frag: 1 },
  recap: ['What does a search usually return when the target is missing?', 'How many comparisons does a linear search need in the worst case for 500 elements?', 'Does linear search need sorted data?', 'How do you search a 2D array?'],
  home: 'Write linear search for an `ArrayList<String>` from memory, going from the **last** element to the first.',
  sum: ['**Linear search**: check one element after another, until you find the target or nothing is left. The data does not have to be sorted.', 'Return the index inside the loop. `return -1;` comes **after** the loop.', 'Best case: one element. Worst case: all of them, when the target is last or missing.', 'Compare Strings and other objects with `equals`.', 'In a 2D array, search every row.'],
  scenes: [
    { b: ['You lost your keys. You check one place after another until you find them, or until there are no places left. That is **linear search**.'], n: 'Pairs with 4.15 in one session if time is short.' },

    { h: 'Found, or minus one', ek: ['4.14.A.1'], b: [
      { step: `public static int find(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] == target) {
            return i;
        }
    }
    return -1;
}

int[] keys = {14, 3, 27, 3, 8};
System.out.println(find(keys, 3));
System.out.println(find(keys, 5));`, q: '-1 can never be a real position, so it means "not here". Which 3 is found?', quiz: [{ line: 11, out: 1 }, { line: 12, out: 1 }] },
      { think: 'How would you find the **last** 3 instead?', a: 'Walk from the end: `for (int i = a.length - 1; i >= 0; i--)`. A linear search may start at either end.' }] },

    { h: 'How long does it take?', ek: ['4.14.A.1'], b: [
      { sort: ['1', '4', '8'], q: '`a = {5, 9, 2, 7, 1, 8, 6, 3}`. How many elements does the search look at?', items: [['search for 5', 0], ['search for 7', 1], ['search for 3', 2], ['search for 100', 2, 'You can say "not here" only after checking everything.']], why: 'Best case: 1. Worst case: all of them, when the target is last or missing. Double the data, double the worst case.' }] },

    { h: 'Search a list, search a grid', ek: ['4.14.A.1', '4.14.A.2'], b: [
      { run: `// returns the index of the first name that equals target, or -1
public static int indexOfName(ArrayList<String> names, String target) {

}

// returns true if target is somewhere in the grid
public static boolean inGrid(int[][] g, int target) {

}`, q: 'For the grid: search row by row.', tests: [['a name in the list', 'ArrayList<String> n = new ArrayList<String>(); n.add("Ana"); n.add("Bo"); n.add("Cy"); n.add("Bo"); System.out.println(indexOfName(n, new String("Bo")) + " " + indexOfName(n, "Ana"));'], ['a missing name', 'ArrayList<String> n = new ArrayList<String>(); n.add("Ana"); System.out.println(indexOfName(n, "ana"));'], ['in the grid', 'int[][] g = {{1, 2}, {3, 4}, {5, 6}}; System.out.println(inGrid(g, 5) + " " + inGrid(g, 2));'], ['not in the grid', 'int[][] g = {{1, 2}, {3, 4}}; System.out.println(inGrid(g, 9) + " " + inGrid(g, 0));']], hint: ['Compare names with `equals`.', 'Return `false` for the grid only after **both** loops.'],
        sol: `// returns the index of the first name that equals target, or -1
public static int indexOfName(ArrayList<String> names, String target) {
    for (int i = 0; i < names.size(); i++) {
        if (names.get(i).equals(target)) {
            return i;
        }
    }
    return -1;
}

// returns true if target is somewhere in the grid
public static boolean inGrid(int[][] g, int target) {
    for (int[] row : g) {
        for (int x : row) {
            if (x == target) {
                return true;
            }
        }
    }
    return false;
}`, win: 'One `return` inside, one after the loops. The same shape as "any".' }] },

    { h: 'How the exam asks it', rest: ['Search a list, search a grid'], b: [
      { ask: 'Consider the following method. How many times is the comparison `a[i] == t` executed for the call `seek(new int[] {6, 2, 9, 4, 9, 1}, 9)`?', code: `public static int seek(int[] a, int t) {
    int i = 0;
    while (i < a.length) {
        if (a[i] == t) {
            return i;
        }
        i++;
    }
    return -1;
}`, t: '4.14', sk: '3.C', look: ['How long does it take?', 'Found, or minus one'], o: ['3', '2', '5', '6'], why: 'It compares 6, 2 and 9, and then returns.', no: ['2 is the index that is returned. The number of comparisons is one more.', 'The search stops at the first 9, not at the second.', 'It would look at all 6 only for a missing value or the last one.'], v: { e: 'seek(new int[] {6, 2, 9, 4, 9, 1}, 9);', sub: ['if (a[i] == t)', 'System.out.print("x"); if (a[i] == t)'], count: 'x' } },
      { ask: 'The method should return the index of the **last** element equal to `t`, or -1. Which change makes it work?', code: `public static int lastOf(int[] a, int t) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] == t) {
            return i;
        }
    }
    return -1;
}`, t: '4.14', sk: '3.D', look: ['Found, or minus one'], o: ['Change the loop header to `for (int i = a.length - 1; i >= 0; i--)`.', 'Change the loop header to `for (int i = a.length; i > 0; i--)`.', 'Change `return -1;` to `return a.length - 1;`.', 'Change `==` to `!=`.'], why: 'Going from the end, the first match is the last one in the array.', no: ['`a[a.length]` is out of bounds, and index 0 would never be checked.', 'A missing value would be reported as found at the end.', 'This finds the first element that is **not** `t`.'], v: { mod: [['int i = 0; i < a.length; i++', 'int i = a.length - 1; i >= 0; i--'], ['int i = 0; i < a.length; i++', 'int i = a.length; i > 0; i--'], ['return -1;', 'return a.length - 1;'], ['a[i] == t', 'a[i] != t']], w: 'System.out.print(lastOf(new int[] {6, 2, 9, 4, 9, 1}, 9) + " " + lastOf(new int[] {1, 2}, 5));', x: '4 -1' } }] }
  ]
});
})();
