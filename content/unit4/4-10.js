(function () {
const SONG = `class Song {
    private String title;
    private int seconds;
    public Song(String t, int s) { title = t; seconds = s; }
    public String getTitle() { return title; }
    public int getSeconds() { return seconds; }
}`;
const INTS = 'public static ArrayList<Integer> make(int[] a) { ArrayList<Integer> r = new ArrayList<Integer>(); for (int x : a) { r.add(x); } return r; }';
APCSA.lesson('u4-10', {
  topic: '4.10', title: 'Questions for a playlist', full: 'Implementing ArrayList Algorithms', mins: 100, half: 5,
  goal: 'Write list algorithms on **objects**, build result lists, and walk through two lists at the same time.',
  art: { code: 'class Song {\n    private String title;\n    private int seconds;\n    // constructor, getters\n}', frag: 1, cap: 'today’s lists are full of these' },
  recap: ['How do you get the length of the song at index `i`?', 'When should a method build a **new** list instead of changing the old one?', 'What must be true about the loop when you walk two lists together?', 'How do you insert into a sorted list?'],
  home: 'On paper and without help: write a method that returns a **new** list with all songs longer than `min` seconds. Then test it in the playground, also with a list in which no song is long enough.',
  sum: ['The array patterns stay the same: `a[i]` becomes `list.get(i)`, `a[i] = x;` becomes `list.set(i, x);`, and `a.length` becomes `list.size()`.', 'A list of objects: first the object, then its method, as in `list.get(i).getSeconds()`.', 'Result list: create it before the loop, add what fits, return it after the loop.', 'Two lists side by side: **one** loop and one index for both. Two nested loops pair every element of one list with every element of the other.', 'Every pair once: the inner loop starts at `j = i + 1`.', 'Insert into a sorted list: walk while the elements are smaller, then call `add(i, x)` once, after the loop.'],
  scenes: [
    { b: ['The third free-response question gives you an `ArrayList` of **objects** and asks one good question about it. Today you practice exactly that.'], n: 'Two sessions. Part A: scenes 1 to 5. Part B: scenes 6 to 11.' },

    { h: 'Reach into the object', ek: ['4.10.A.1'], b: [
      { code: SONG }, { pairs: [['`list.get(i)`', 'the whole `Song` object'], ['`list.get(i).getSeconds()`', 'the length of one song'], ['`list.size()`', 'how many songs there are'], ['`list.get(i).getTitle().length()`', 'the number of letters in one title']], q: '`list` is an `ArrayList<Song>`. What does each expression give you?', why: 'Read from left to right: list, element, value.' },
      { bug: `public static int total(ArrayList<Song> list) {
    int sum = 0;
    for (Song s : list) {
        sum += s;
    }
    return sum;
}`, pre: SONG, line: 4, ce: 1, q: 'One line forgets that a song is not a number.', why: '`s` is a `Song`. Ask it for its number: `sum += s.getSeconds();`' }] },

    { h: 'The same patterns, new clothes', ek: ['4.10.A.1'], b: [
      { table: [['Pattern', 'With an array', 'With a list of songs'], ['sum', '`sum += a[i];`', '`sum += list.get(i).getSeconds();`'], ['maximum', '`if (a[i] > max)`', '`if (list.get(i).getSeconds() > max)`'], ['all', '`if (a[i] <= 0) { return false; }`', '`if (list.get(i).getSeconds() <= 0) { return false; }`'], ['neighbors', '`a[i] == a[i + 1]`', '`list.get(i).getTitle().equals(list.get(i + 1).getTitle())`'], ['last index', '`a.length - 1`', '`list.size() - 1`']] },
      { run: `${SONG}

// returns the title of the longest song.
// Precondition: list has at least one element
public static String longest(ArrayList<Song> list) {

}

// returns true if some song has the given title
public static boolean contains(ArrayList<Song> list, String title) {

}`, q: 'Write both. Neither may change the list.', tests: [['longest', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 180)); p.add(new Song("Low Tide", 340)); p.add(new Song("Kite", 200)); System.out.println(longest(p) + " " + p.size());'], ['longest, the last one', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 180)); p.add(new Song("Kite", 200)); System.out.println(longest(p));'], ['longest, only one', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 0)); System.out.println(longest(p));'], ['contains', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 180)); p.add(new Song("Kite", 200)); System.out.println(contains(p, new String("Kite")) + " " + contains(p, "kite"));'], ['contains, empty list', 'System.out.println(contains(new ArrayList<Song>(), "Up"));']], hint: ['Keep a `Song best = list.get(0);` and compare `getSeconds()`.', 'Return `true` inside the loop, `false` after it.'],
        sol: `${SONG}

// returns the title of the longest song.
// Precondition: list has at least one element
public static String longest(ArrayList<Song> list) {
    Song best = list.get(0);
    for (Song s : list) {
        if (s.getSeconds() > best.getSeconds()) {
            best = s;
        }
    }
    return best.getTitle();
}

// returns true if some song has the given title
public static boolean contains(ArrayList<Song> list, String title) {
    for (Song s : list) {
        if (s.getTitle().equals(title)) {
            return true;
        }
    }
    return false;
}`, win: 'Keeping the best **object** is simpler than keeping its number and its title separately.' },
      { tip: 'Some questions need **two** loops, one after the other. How many songs are longer than the average? The first loop finds the average. Only when it is over can a second loop compare each song with it.' }] },

    { h: 'Collect into a new list', ek: ['4.10.A.1'], b: [
      { order: ['ArrayList<Song> result = new ArrayList<Song>();', 'for (Song s : list) {', 'if (s.getSeconds() < 200) {', 'result.add(s);', '}', '}', 'return result;'], extra: ['list.remove(s);', 'result.add(s.getSeconds());'], frag: 1, q: 'Return a list of all songs shorter than 200 seconds, **without changing** `list`.', why: 'Create it, fill it, return it. The new list holds references to the same songs. No song is copied.' },
      { exam: 'Creating the result list, adding the right elements and returning it can be worth 2 of the 5 points on question 3. In 2025, only about 1 student in 5 filled the result list correctly.' }] },

    { h: 'Part A: a real question', b: [
      { run: `${SONG}

/** Returns a list of the titles of all songs that are at least
 *  min seconds long, in the same order. The parameter list is unchanged.
 */
public static ArrayList<String> longTitles(ArrayList<Song> list, int min) {

}`, q: 'Read carefully: a list of **what**?', tests: [['Two of three', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 180)); p.add(new Song("Tide", 340)); p.add(new Song("Kite", 200)); System.out.println(longTitles(p, 200));'], ['None', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("Up", 180)); System.out.println(longTitles(p, 500) + " " + p.size());']], hint: ['The result holds `String` objects.', '`result.add(s.getTitle());`'],
        sol: `${SONG}

/** Returns a list of the titles of all songs that are at least
 *  min seconds long, in the same order. The parameter list is unchanged.
 */
public static ArrayList<String> longTitles(ArrayList<Song> list, int min) {
    ArrayList<String> result = new ArrayList<String>();
    for (Song s : list) {
        if (s.getSeconds() >= min) {
            result.add(s.getTitle());
        }
    }
    return result;
}`, win: 'Part A done.' }], n: 'End of session one.' },

    { h: 'Two lists, one walk', ek: ['4.10.A.2'], b: [
      { step: `ArrayList<String> names = new ArrayList<String>();
names.add("Ana");
names.add("Bo");
names.add("Cy");
int[] points = {7, 12, 9};
String best = names.get(0);
int max = points[0];
for (int i = 1; i < names.size(); i++) {
    if (points[i] > max) {
        max = points[i];
        best = names.get(i);
    }
}
System.out.println(best);`, q: 'The name at index `i` belongs to the points at index `i`. One index serves both.', quiz: [{ line: 11, v: 'best' }] },
      { trap: 'Two enhanced loops, one inside the other, do **not** walk side by side. They pair every element with every other element.' }] },

    { h: 'Compare two lists', ek: ['4.10.A.2'], b: [
      { ask: 'Two lists `a` and `b` have the same size. The method should count the positions where both lists hold equal strings. Which expression replaces the missing condition?', t: '4.10', sk: '2.B', code: `public static int same(ArrayList<String> a, ArrayList<String> b) {
    int count = 0;
    for (int i = 0; i < a.size(); i++) {
        if (/* missing condition */) {
            count++;
        }
    }
    return count;
}`, o: ['`a.get(i).equals(b.get(i))`', '`a.get(i) == b.get(i)`', '`a.equals(b)`', '`a.get(i).equals(b)`'], why: 'Same index, both lists, compared with `equals`.', no: ['`==` asks whether they are the same object, not whether the letters match.', 'This compares the whole lists.', 'This compares a `String` with a list.'], v: { x: '2', w: 'ArrayList<String> p = new ArrayList<String>(); p.add("a"); p.add("b"); p.add("c"); ArrayList<String> q = new ArrayList<String>(); q.add(new String("a")); q.add("x"); q.add(new String("c")); System.out.println(same(p, q));' } }] },

    { h: 'Insert where it belongs', ek: ['4.10.A.1'], b: [
      { run: `// list is sorted from small to large. Inserts x so that it stays sorted.
public static void insertSorted(ArrayList<Integer> list, int x) {
    int i = 0;

}`, pre: INTS, q: 'Walk until you find the place, then insert **once**.', tests: [['in the middle', 'ArrayList<Integer> a = make(new int[] {2, 5, 9}); insertSorted(a, 6); System.out.println(a);'], ['at the front', 'ArrayList<Integer> a = make(new int[] {2, 5, 9}); insertSorted(a, 1); System.out.println(a);'], ['at the end', 'ArrayList<Integer> a = make(new int[] {2, 5, 9}); insertSorted(a, 10); System.out.println(a);'], ['into an empty list', 'ArrayList<Integer> a = make(new int[] {}); insertSorted(a, 4); System.out.println(a);']], hint: ['`while (i < list.size() && list.get(i) < x)`: check the size **first**.', 'After the loop, `i` is the right position, even at the end: `list.add(i, x);`'],
        sol: `// list is sorted from small to large. Inserts x so that it stays sorted.
public static void insertSorted(ArrayList<Integer> list, int x) {
    int i = 0;
    while (i < list.size() && list.get(i) < x) {
        i++;
    }
    list.add(i, x);
}`, win: 'The order of the two conditions matters. With the size check first, `get` is never called with a bad index.' }] },

    { h: 'Turn the list around', ek: ['4.10.A.1'], b: [
      { fill: `for (int i = 0; i < list.size() / 2; i++) {
    int j = «list.size() - 1 - i|list.size() - i - 1»;
    String temp = list.get(i);
    list.«set»(i, list.get(j));
    list.set(j, «temp»);
}`, pre: 'ArrayList<String> list = new ArrayList<String>();', q: 'Reverse a playlist in place. What `a[i] = x` does for an array, `set` does for a list.', why: 'This is the reverse algorithm from 4.5: swap the outer pair, move inward, stop in the middle.' },
      { tip: 'Rotating is shorter with a list than with an array: `list.add(list.remove(0));` sends the first element to the end, and the list moves the others for you.' }] },

    { h: 'Part B: every pair', ek: ['4.10.A.1'], b: [
      { run: `${SONG}

/** Returns the smallest difference in length between two different
 *  songs in the list. Precondition: list has at least two elements
 */
public static int closest(ArrayList<Song> list) {

}`, q: 'Compare **every pair** of songs once. `Math.abs` helps.', tests: [['Three songs', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("A", 180)); p.add(new Song("B", 340)); p.add(new Song("C", 200)); System.out.println(closest(p));'], ['The closest pair is first and last', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("A", 100)); p.add(new Song("B", 300)); p.add(new Song("C", 97)); System.out.println(closest(p));'], ['The closest pair is at the end', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("A", 100)); p.add(new Song("B", 300)); p.add(new Song("C", 297)); System.out.println(closest(p));'], ['Two equal lengths', 'ArrayList<Song> p = new ArrayList<Song>(); p.add(new Song("A", 50)); p.add(new Song("B", 50)); System.out.println(closest(p));']], hint: ['Start `min` with a real pair: songs 0 and 1.', 'Inner loop: `for (int j = i + 1; j < list.size(); j++)`.'],
        sol: `${SONG}

/** Returns the smallest difference in length between two different
 *  songs in the list. Precondition: list has at least two elements
 */
public static int closest(ArrayList<Song> list) {
    int min = Math.abs(list.get(0).getSeconds() - list.get(1).getSeconds());
    for (int i = 0; i < list.size(); i++) {
        for (int j = i + 1; j < list.size(); j++) {
            int diff = Math.abs(list.get(i).getSeconds() - list.get(j).getSeconds());
            if (diff < min) {
                min = diff;
            }
        }
    }
    return min;
}`, win: 'Nested loops, no self-pairs, a real starting value. All the hard points in one method.' }] },

    { h: 'How the exam asks it', rest: ['Collect into a new list', 'Two lists, one walk', 'Insert where it belongs'], b: [
      { ask: 'Consider the following method. What does it return?', code: `public static boolean mystery(ArrayList<Integer> a) {
    for (int i = 0; i < a.size() - 1; i++) {
        if (a.get(i) > a.get(i + 1)) {
            return false;
        }
    }
    return true;
}`, t: '4.10', sk: '4.A', look: ['u4-5/4 Count, any, all', 'u4-5/6 Neighbors'], o: ['`true` if no element is greater than the element after it', '`true` if the first element is the smallest', '`true` if all elements are different', '`true` if at least one element is smaller than the element after it'], why: 'It looks for a drop from one element to the next. No drop means the list is in order, and equal neighbors are allowed.', no: ['`[1, 5, 3]` starts with the smallest and returns `false`.', 'Equal neighbors do not cause `false`.', 'One such pair is not enough. A single drop anywhere gives `false`.'], v: { same: ['up(z)', 'low(z)', 'all(z)', 'some(z)'], is: 'mystery(z)', in: ['ArrayList<Integer> z = list(1, 2, 2);', 'ArrayList<Integer> z = list(1, 3, 2);', 'ArrayList<Integer> z = list(3, 2, 1);', 'ArrayList<Integer> z = list(4, 4, 4);', 'ArrayList<Integer> z = list(1, 2, 5);'], help: 'static ArrayList<Integer> list(int a, int b, int c) { ArrayList<Integer> z = new ArrayList<Integer>(); z.add(a); z.add(b); z.add(c); return z; } static int at(ArrayList<Integer> z, int i) { return z.get(i); } static boolean up(ArrayList<Integer> z) { return at(z, 0) <= at(z, 1) && at(z, 1) <= at(z, 2); } static boolean low(ArrayList<Integer> z) { return at(z, 0) <= at(z, 1) && at(z, 0) <= at(z, 2); } static boolean all(ArrayList<Integer> z) { return at(z, 0) != at(z, 1) && at(z, 1) != at(z, 2) && at(z, 0) != at(z, 2); } static boolean some(ArrayList<Integer> z) { return at(z, 0) < at(z, 1) || at(z, 1) < at(z, 2); }' } },
      { ask: '`Item` has a method `getPrice()` that returns a `double`. The method should return the number of items that cost more than the average. Which statement about it is true?', code: `public static int aboveAverage(ArrayList<Item> items) {
    double sum = 0;
    int count = 0;
    for (Item it : items) {
        sum += it.getPrice();
        if (it.getPrice() > sum / items.size()) {
            count++;
        }
    }
    return count;
}`, pre: 'class Item { private double p; public Item(double p) { this.p = p; } public double getPrice() { return p; } }', t: '4.10', sk: '3.D', look: ['The same patterns, new clothes'], o: ['It does not work as intended, because the average is used too early.', 'It works as intended.', 'It does not work as intended, because `sum` should be an `int`.', 'It does not compile, because `it` cannot be used in a condition.'], why: 'The average is right only after all prices are added. Two traversals are needed: one for the sum, a second one to compare with the finished average.', no: ['For prices 1, 2 and 9 the average is 4, so the answer should be 1. The method returns 3.', 'Prices are decimals, so `double` is right.', '`it` is an ordinary variable.'], v: 'man' }] }
  ]
});
})();
