(function () {
APCSA.lesson('w-traps', {
  topic: 'Review', title: 'The trap list', mins: 60,
  goal: 'Know the mistakes that cost the most points, and find each of them in a few seconds.',
  art: { code: `if (name == "Mia")
firstName = firstName;
list.remove(i); i++;
grid[c][r]`, frag: 1, cap: 'four of them, hiding' },
  recap: ['Say the trap list by heart: Strings, objects, loops, lists, grids, numbers.', 'Which three of them are **your** traps?'],
  home: 'Write your own three traps on a card. Read the card before every mock exam, and on the morning of the exam.',
  scenes: [
    { b: ['Every year, readers write down which mistakes they saw most often. It is nearly the same list every time.\n\nToday you hunt these mistakes in other people’s code. In May you will not make them.'], n: 'The student will meet this list again on the last evening before the exam.' },

    { h: 'The list', b: [
      { table: [['Trap', 'Wrong', 'Right'],
        ['Strings', '`if (a == b)`', '`if (a.equals(b))`'],
        ['Result thrown away', '`s.substring(1);`', '`s = s.substring(1);`'],
        ['Missing object', '`getName()`', '`p.getName()`'],
        ['New local variable', '`int size = s;` in the constructor', '`size = s;`'],
        ['Same name', '`name = name;`', '`this.name = name;`'],
        ['Too early', '`return false;` in the `else` of a search', '`return false;` after the loop'],
        ['Forgotten start', '`int sum;` or `sum = 0` in the wrong loop', '`int sum = 0;` directly before the loop that adds'],
        ['One too far', '`i <= a.length`', '`i < a.length`'],
        ['Skipped element', '`remove(i)` in a loop that goes forward', 'go backward, or do not increase `i`'],
        ['Array habits', '`list[i]`, `list.length`', '`list.get(i)`, `list.size()`'],
        ['Missing `new`', '`list.add("Ada", 7)`', '`list.add(new Player("Ada", 7))`'],
        ['Rows and columns', '`r < g[0].length`', '`r < g.length`'],
        ['Math habits', '`5 <= x <= 9`', '`5 <= x && x <= 9`'],
        ['Cast too early', '`(int) Math.random() * 6`', '`(int) (Math.random() * 6)`']] },
      { key: 'Read only this table on the last evening. The rest of the page is for practice.' }] },

    { h: 'Strings', b: [
      { side: [[{ bug: `public static int countWord(String[] words, String w) {
    int n = 0;
    for (String s : words) {
        if (s == w) {
            n++;
        }
    }
    return n;
}`, line: 4, q: 'Find the trap.', why: '`==` asks whether it is the same object. `s.equals(w)` asks whether it is the same text.' }], [{ bug: `public static String clean(String s) {
    while (s.indexOf(" ") >= 0) {
        int i = s.indexOf(" ");
        s.substring(0, i);
        s = s.substring(0, i) + s.substring(i + 1);
    }
    return s;
}`, line: 4, q: 'One line does nothing at all.', why: 'A String never changes. The result of `substring` is thrown away here. Without `s = …` the call has no effect.' }]] }] },

    { h: 'Objects', b: [
      { side: [[{ bug: `public class Player {
    private String name;
    private int goals;

    public Player(String name, int g) {
        name = name;
        goals = g;
    }

    public String getName() {
        return name;
    }
}`, line: 6, q: 'Every player is called `null`. Why?', why: 'Both sides are the parameter. `this.name = name;` reaches the instance variable.' }], [{ bug: `public static int total(ArrayList<Player> team) {
    int sum = 0;
    for (Player p : team) {
        sum += getGoals();
    }
    return sum;
}`, pre: `class Player {
    private int goals;
    public Player(int g) { goals = g; }
    public int getGoals() { return goals; }
}`, line: 4, ce: 1, q: 'One of the most expensive slips of 2025.', why: 'Whose goals? `p.getGoals()`. Only 27 percent of the students earned the point for calling methods on the right object in question 1.' }]] },
      { trap: 'The class header has no parentheses: `public class Player`. And instance variables are always `private`.' }] },

    { h: 'Loops', b: [
      { side: [[{ bug: `public static boolean allPassed(int[] pts) {
    for (int p : pts) {
        if (p >= 50) {
            return true;
        }
    }
    return false;
}`, line: 4, q: 'It says `true` for `{80, 20, 30}`.', why: 'One good value does not prove "all". Look for a **bad** one: `if (p < 50) { return false; }`, and `return true;` after the loop.', not: { 3: 'This is one half of the problem. Which line gives the answer too early?' } }], [{ bug: `public static int bestRow(int[][] g) {
    int best = 0;
    int max = Integer.MIN_VALUE;
    int sum = 0;
    for (int r = 0; r < g.length; r++) {
        for (int x : g[r]) {
            sum += x;
        }
        if (sum > max) {
            max = sum;
            best = r;
        }
    }
    return best;
}`, line: 4, q: 'It nearly always returns the last row.', why: '`sum` must start again for every row. The line belongs **inside** the outer loop.', clue: 'What should happen to the sum when a new row begins?' }]] }] },

    { h: 'Lists', b: [
      { side: [[{ bug: `public static void dropZeros(ArrayList<Integer> list) {
    for (int i = 0; i < list.size(); i++) {
        if (list.get(i) == 0) {
            list.remove(i);
        }
    }
}`, line: [2, 4], q: '`[0, 0, 5]` becomes `[0, 5]`. Click a line where you can repair it.', why: 'After `remove(i)`, the next element has the index `i`, and then `i` grows: that element is skipped. Go backward: `for (int i = list.size() - 1; i >= 0; i--)`. Or add `i--;` after line 4.', not: { 3: 'The test is right. Which element is never tested?' } }], [{ bug: `public static ArrayList<String> longWords(
        ArrayList<String> all) {
    ArrayList<String> r = all;
    for (int i = r.size() - 1; i >= 0; i--) {
        if (r.get(i).length() < 5) {
            r.remove(i);
        }
    }
    return r;
}`, line: 3, q: 'The result is right, but the exam says: "`all` must not be changed."', not: { 6: 'This line removes the word. But why does it disappear from `all`, too? Find the line that makes `r` and `all` the same list.' }, why: '`r` and `all` are the same list. Start with `new ArrayList<String>()` and add the long words.' }]] }] },

    { h: 'Grids and numbers', b: [
      { side: [[{ bug: `public static int sum(int[][] g) {
    int s = 0;
    for (int r = 0; r < g[0].length; r++) {
        for (int c = 0; c < g[0].length; c++) {
            s += g[r][c];
        }
    }
    return s;
}`, line: 3, q: 'It works for square grids only.', why: '`g[0].length` is the number of columns. Rows are counted with `g.length`.' }], [{ bug: `public static int roll() {
    int n = (int) Math.random() * 6 + 1;
    return n;
}`, line: 2, q: 'This die always shows 1.', why: 'The cast is applied to `Math.random()` alone and gives 0. The product needs parentheses: `(int) (Math.random() * 6) + 1`.' }]] },
      { exam: 'In 2025, only 43 percent earned the point for a random integer in a range, and 33 percent the point for creating a 2D array. Both are one line of code.' }] },

    { h: 'Ten seconds each', b: [
      { sort: ['Fine', 'Trap'], q: '`s` is a String, `list` an `ArrayList<String>`, `a` an `int[]`, `g` an `int[][]`, `x` an `int`.', items: [
        ['`if (s.equals("yes"))`', 0], ['`for (int i = 0; i <= a.length; i++)`', 1, 'The last index is `a.length - 1`.'], ['`if (x > 1 && x < 9)`', 0], ['`if (1 < x < 9)`', 1, 'This does not compile.'], ['`list.add(0, s);`', 0], ['`list.get(i) = s;`', 1, 'Use `list.set(i, s);`'], ['`int last = a[a.length - 1];`', 0], ['`int cols = g[0].length;`', 0], ['`int cols = g.length;`', 1, 'These are the rows.'], ['`double avg = x / 2;`', 1, 'The decimals are already gone. Use `x / 2.0`.'], ['`list.size() - 1`', 0], ['`if (s == null)`', 0, 'With `null`, `==` is right.']], why: 'If you had to think longer than ten seconds, put this one on your card.' }] },

    { h: 'Your own three', b: [
      { think: 'Look at your mistakes on the Practice page. Which three traps catch you most often?', a: 'Write them down in this form: "When I see …, I check …". For example: "When I see `remove` in a loop, I check the direction."' },
      { key: 'Everybody makes mistakes while writing. The points go to those who know where to look when they check.' }] }
  ]
});
})();
