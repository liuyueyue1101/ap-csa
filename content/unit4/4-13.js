(function () {
const SHOW = 'public static void show(String[][] g) { for (String[] row : g) { for (String s : row) { System.out.print(s); } System.out.println(); } }\npublic static String[][] pic(String s) { String[] p = s.split("/"); String[][] g = new String[p.length][p[0].length()]; for (int r = 0; r < p.length; r++) { for (int c = 0; c < p[0].length(); c++) { g[r][c] = p[r].substring(c, c + 1); } } return g; }';
APCSA.lesson('u4-13', {
  topic: '4.13', title: 'Grid workout', full: 'Implementing 2D Array Algorithms', mins: 100,
  goal: 'Compute with a whole grid, one row, one column or a part of it, and change pictures with loops.',
  art: { pixels: '..KKKK....\n.KYYYYK...\nKYKYYKYK..\nKYYYYYYK..\nKYKKKKYK..\n.KYYYYK...\n..KKKK....' },
  recap: ['Sum of one column: which index stays fixed?', 'Where must the row total be set back to 0?', 'How do you find the row with the largest sum?', 'Which cells have a neighbor on the right?'],
  home: 'On paper and without help: write a method that returns the largest row sum of a grid. Then test it in the playground, also with a grid that has only negative numbers.',
  sum: ['One row: the row index stays, the column moves. One column: the column index stays, the row moves.', 'One answer for the grid: start the sum or the counter before both loops. One answer per row: start it **inside** the outer loop.', 'Best row: compare the total **after** the inner loop, and remember the index of the row.', 'Neighbor on the right: go on while `c < g[0].length - 1`. Neighbor below: go on while `r < g.length - 1`.', 'Mirror a row: `g[r][c]` and `g[r][g[0].length - 1 - c]` trade places, up to the middle.'],
  scenes: [
    { b: ['The fourth free-response question is about a 2D array: 6 points, one method, two loops. The patterns are the ones you know. The question is only **where** to walk.'], n: 'Two sessions. Part A: scenes 1 to 5. Part B: scenes 6 to 10.' },

    { h: 'Fix one index', ek: ['4.13.A.1'], b: [
      { cmp: [{ h: 'Whole grid', code: `int sum = 0;
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        sum += g[r][c];
    }
}`, frag: 1 }, { h: 'Row 2', code: `int sum = 0;
for (int c = 0; c < g[0].length; c++) {
    sum += g[2][c];
}`, frag: 1, p: 'The row stays. The column moves.' }, { h: 'Column 2', code: `int sum = 0;
for (int r = 0; r < g.length; r++) {
    sum += g[r][2];
}`, frag: 1, p: 'The column stays. The row moves.' }] },
      { sort: ['Row', 'Column', 'Neither'], q: 'What do these loops add up?', items: [['`for (int i = 0; i < g.length; i++) { s += g[i][0]; }`', 1], ['`for (int x : g[1]) { s += x; }`', 0], ['`for (int i = 0; i < g.length; i++) { s += g[i][i]; }`', 2, 'It walks down the diagonal.'], ['`for (int i = 0; i < g[0].length; i++) { s += g[3][i]; }`', 0]], why: 'Look at which index stays the same.' }] },

    { h: 'One total per row', ek: ['4.13.A.1'], b: [
      { bug: `int[][] g = {{1, 2}, {10, 20}};
int sum = 0;
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        sum += g[r][c];
    }
    System.out.println("row " + r + ": " + sum);
}`, line: 2, q: 'It should print 3 and 30. It prints 3 and 33. Which line is in the wrong place?', why: '`sum` must start again for every row, so it belongs **inside** the outer loop, before the inner loop.', fix: `int[][] g = {{1, 2}, {10, 20}};
for (int r = 0; r < g.length; r++) {
    int sum = 0;
    for (int c = 0; c < g[0].length; c++) {
        sum += g[r][c];
    }
    System.out.println("row " + r + ": " + sum);
}` },
      { key: 'One answer for the grid: start the accumulator before both loops. One answer per row: start it inside the outer loop.' },
      'How many rows contain a negative number? Decide once per row: `boolean found = false;` at the start of the row, `if (g[r][c] < 0) { found = true; }` in the inner loop, and after the inner loop `if (found) { count++; }`. With `count++` in the first `if`, a row with two negative numbers would count twice.'] },

    { h: 'Best row', ek: ['4.13.A.1'], b: [
      { order: ['int best = 0;', 'int max = Integer.MIN_VALUE;', 'for (int r = 0; r < g.length; r++) {', 'int sum = 0;', 'for (int x : g[r]) {', 'sum += x;', '}', 'if (sum > max) {', 'max = sum;', 'best = r;', '}', '}', 'return best;'], alt: [[1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 10, 11, 12], [1, 0, 2, 3, 4, 5, 6, 7, 9, 8, 10, 11, 12]], frag: 1, q: 'Return the index of the row with the largest sum.', why: 'A sum inside, a maximum outside. `Integer.MIN_VALUE` is the smallest `int`, so the first row always beats it.' }] },

    { h: 'Part A: write them', b: [
      { run: `// returns the sum of column col
public static int columnSum(int[][] g, int col) {

}

// returns true if every value in row is greater than 0
public static boolean allPositive(int[][] g, int row) {

}

// returns how many columns have a sum greater than limit
public static int bigColumns(int[][] g, int limit) {

}`, q: 'The third one can call the first one.', tests: [['columnSum', 'int[][] g = {{1, 2, 3}, {4, 5, 6}}; System.out.println(columnSum(g, 0) + " " + columnSum(g, 2));'], ['allPositive', 'int[][] g = {{1, 2, 3}, {4, 0, 6}}; System.out.println(allPositive(g, 0) + " " + allPositive(g, 1));'], ['bigColumns', 'int[][] g = {{1, 2, 3}, {4, 5, 6}}; System.out.println(bigColumns(g, 4) + " " + bigColumns(g, 7) + " " + bigColumns(g, 9));']], hint: ['columnSum: one loop over the rows, `g[r][col]`.', 'bigColumns: loop over `c` from 0 to `g[0].length`, and call `columnSum(g, c)`.'],
        sol: `// returns the sum of column col
public static int columnSum(int[][] g, int col) {
    int sum = 0;
    for (int r = 0; r < g.length; r++) {
        sum += g[r][col];
    }
    return sum;
}

// returns true if every value in row is greater than 0
public static boolean allPositive(int[][] g, int row) {
    for (int x : g[row]) {
        if (x <= 0) {
            return false;
        }
    }
    return true;
}

// returns how many columns have a sum greater than limit
public static int bigColumns(int[][] g, int limit) {
    int count = 0;
    for (int c = 0; c < g[0].length; c++) {
        if (columnSum(g, c) > limit) {
            count++;
        }
    }
    return count;
}`, win: 'Calling your own helper keeps the code short and earns the same points.' }], n: 'End of session one.' },

    { h: 'Look at the neighbor', ek: ['4.13.A.1'], b: [
      { step: `String[][] g = {{"R", "R", "B"}, {"B", "R", "R"}};
int pairs = 0;
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length - 1; c++) {
        if (g[r][c].equals(g[r][c + 1])) {
            pairs++;
        }
    }
}
System.out.println(pairs);`, q: 'Count equal neighbors in each row, as in a matching game. Why does `c` stop one early?', quiz: [{ line: 5, hit: 4, cond: 1, q: 'Row 1, column 1. Are the two neighbors equal: true or false?' }, { line: 10, out: 1 }] },
      { sort: ['`c + 1` on the column', '`r + 1` on the row'], q: 'Which index changes, and so which bound needs the `- 1`?', items: [['the cell to the right', 0], ['the cell below', 1], ['two equal cells side by side', 0], ['a column that must get larger from top to bottom', 1]], why: 'The index with the `+ 1` is the one whose loop must stop one step earlier.' }] },

    { h: 'Flip a picture', ek: ['4.13.A.1'], b: [
      { run: `public static void mirror(String[][] g) {
    // reverse every row
}

String[][] g = pic("...OOO..../.OOOWO...O/OKOOWOO.OO/OOOOWOOOOO/OOOOWOO.OO/.OOOWO...O/...OOO....");
mirror(g);
show(g);`, pre: SHOW, pixels: 1, goal: '....OOO...\nO...OWOOO.\nOO.OOWOOKO\nOOOOOWOOOO\nOO.OOWOOOO\nO...OWOOO.\n....OOO...', out: '....OOO...\nO...OWOOO.\nOO.OOWOOKO\nOOOOOWOOOO\nOO.OOWOOOO\nO...OWOOO.\n....OOO...', q: 'Make the fish swim the other way. In every row, swap each pixel with its mirror image. Two methods are already written: `pic` builds a grid from a text, `show` prints a grid as a picture.', hint: ['For one row this is the reverse algorithm from 4.5: go to the **middle** only.', 'The mirror of column `c` is `g[0].length - 1 - c`.'],
        sol: `public static void mirror(String[][] g) {
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length / 2; c++) {
            String temp = g[r][c];
            g[r][c] = g[r][g[0].length - 1 - c];
            g[r][g[0].length - 1 - c] = temp;
        }
    }
}

String[][] g = pic("...OOO..../.OOOWO...O/OKOOWOO.OO/OOOOWOOOOO/OOOOWOO.OO/.OOOWO...O/...OOO....");
mirror(g);
show(g);`, win: 'You wrote the code behind the "flip" button of every photo app.' }] },

    { h: 'Let it fall', ek: ['4.13.A.1'], b: [
      { side: [[{ pixels: '..Y..\n..R..\n..B..\n.....', cap: 'before' }], [{ pixels: '.....\n..Y..\n..R..\n..B..', cap: 'after' }]] },
      { order: ['for (int r = g.length - 1; r > 0; r--) {', 'g[r][col] = g[r - 1][col];', '}', 'g[0][col] = ".";'], extra: ['for (int r = 1; r < g.length; r++) {', 'g[r - 1][col] = g[r][col];'], frag: 1, q: 'Every pixel in column `col` falls down one row, as in a block game. The lowest one drops out (in the picture the lowest cell is empty, so nothing is lost), and the top cell becomes empty.', why: 'Moving down, start at the **bottom**, so that each pixel is copied before it is overwritten. It is the shift from 4.5, with the row index moving and the column fixed.' },
      { code: `// rotates row r to the left: the first element comes around to the end
String first = g[r][0];
for (int c = 0; c < g[0].length - 1; c++) {
    g[r][c] = g[r][c + 1];
}
g[r][g[0].length - 1] = first;`, frag: 1, cap: 'In a row, the second index moves. To rotate a column, move the first index: `g[r][c] = g[r + 1][c];`, and stop at `g.length - 1`.' }],
      n: 'Ask what the picture looks like if the loop starts at the top: the first pixel is copied over the whole column.' },

    { h: 'Part B: build a new grid', b: [
      { run: `/** Returns a new grid with copies of the rows first through last.
 *  Changing the new grid later must not change g.
 *  Precondition: 0 <= first <= last < g.length
 */
public static int[][] crop(int[][] g, int first, int last) {

}

/** Returns true if some value appears at least twice in column col. */
public static boolean columnHasDuplicate(int[][] g, int col) {

}`, q: 'Think about the size of the new grid first.', tests: [['crop rows 1 to 2', 'int[][] g = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}, {10, 11, 12}}; System.out.println(Arrays.deepToString(crop(g, 1, 2)));'], ['crop a single row', 'int[][] g = {{1, 2}, {4, 5}}; System.out.println(Arrays.deepToString(crop(g, 1, 1)));'], ['the original is unchanged', 'int[][] g = {{1, 2}, {4, 5}}; int[][] h = crop(g, 0, 1); h[0][0] = 99; System.out.println(g[0][0]);'], ['duplicate', 'int[][] g = {{1, 2}, {4, 2}, {1, 6}}; System.out.println(columnHasDuplicate(g, 0) + " " + columnHasDuplicate(g, 1));'], ['no duplicate', 'int[][] g = {{5, 2}, {4, 3}, {6, 6}}; System.out.println(columnHasDuplicate(g, 0));']], hint: ['The new grid has `last - first + 1` rows and `g[0].length` columns.', 'Row `r` of the new grid comes from row `r + first` of the old one.', 'For duplicates, compare `g[i][col]` with `g[j][col]` for `j = i + 1`.'],
        sol: `/** Returns a new grid with copies of the rows first through last.
 *  Changing the new grid later must not change g.
 *  Precondition: 0 <= first <= last < g.length
 */
public static int[][] crop(int[][] g, int first, int last) {
    int[][] result = new int[last - first + 1][g[0].length];
    for (int r = 0; r < result.length; r++) {
        for (int c = 0; c < result[0].length; c++) {
            result[r][c] = g[r + first][c];
        }
    }
    return result;
}

/** Returns true if some value appears at least twice in column col. */
public static boolean columnHasDuplicate(int[][] g, int col) {
    for (int i = 0; i < g.length; i++) {
        for (int j = i + 1; j < g.length; j++) {
            if (g[i][col] == g[j][col]) {
                return true;
            }
        }
    }
    return false;
}`, win: 'Constructing a correct new 2D array is a point that two out of three students missed in 2025.' }] },

    { h: 'How the exam asks it', rest: ['Look at the neighbor', 'Let it fall', 'Part B: build a new grid'], b: [
      { ask: 'Consider the following method. What is returned by `find(new int[][] {{4, 9}, {7, 3}, {8, 8}})`?', code: `public static int find(int[][] m) {
    int result = m[0][0];
    for (int r = 0; r < m.length; r++) {
        int t = m[r][0];
        for (int c = 1; c < m[0].length; c++) {
            if (m[r][c] < t) {
                t = m[r][c];
            }
        }
        if (t > result) {
            result = t;
        }
    }
    return result;
}`, t: '4.13', sk: '3.C', look: ['Best row', 'One total per row'], o: ['8', '3', '9', '4'], why: 'The inner part finds the smallest value of each row: 4, 3, 8. The outer part keeps the largest of those.', no: ['3 is the smallest value of the grid. The method keeps the largest of the row minimums.', '9 is the largest value of the grid.', '4 is only the minimum of the first row.'], v: { e: 'System.out.println(find(new int[][] {{4, 9}, {7, 3}, {8, 8}}));' } },
      { ask: 'The method should return the number of rows of `g` that contain at least one 0. Which statement describes it?', code: `public static int rowsWithZero(int[][] g) {
    int count = 0;
    for (int[] row : g) {
        for (int x : row) {
            if (x == 0) {
                count++;
            }
        }
    }
    return count;
}`, t: '4.13', sk: '3.D', look: ['One total per row', 'Best row'], o: ['It can count the same row more than once.', 'It works as intended.', 'It counts only the first row that contains a zero.', 'It counts columns instead of rows.'], why: 'It counts zeros, not rows. A `boolean` per row would solve it.', no: ['For `{{0, 0}}` it returns 2 instead of 1.', 'Nothing stops the loop after the first row.', 'The outer variable is a row.'], v: { same: ['zeros(g)', 'rows(g)', 'rows(g) > 0 ? 1 : 0', 'rows(turn(g))'], is: 'rowsWithZero(g)', in: ['int[][] g = {{0, 0, 1}, {1, 2, 3}, {4, 0, 0}};', 'int[][] g = {{0, 1}, {0, 2}, {0, 0}};', 'int[][] g = {{1, 2}, {3, 4}};'], help: 'static int[][] turn(int[][] g) { int[][] t = new int[g[0].length][g.length]; for (int r = 0; r < g.length; r++) { for (int c = 0; c < g[0].length; c++) { t[c][r] = g[r][c]; } } return t; } static int zeros(int[][] g) { int n = 0; for (int[] row : g) { for (int x : row) { if (x == 0) { n++; } } } return n; } static int rows(int[][] g) { int n = 0; for (int r = 0; r < g.length; r++) { int[][] one = {g[r]}; if (zeros(one) > 0) { n++; } } return n; }' } },
      { ask: 'Which code segment stores in `total` the sum of the elements in the **last column** of `int[][] g`?', t: '4.13', sk: '2.B', look: ['Fix one index', 'u4-12/5 The bounds trap'], pre: 'int[][] g = {{1, 2, 3}, {4, 5, 6}}; int total = 0;', o: ['```\nfor (int r = 0; r < g.length; r++) {\n    total += g[r][g[0].length - 1];\n}', '```\nfor (int r = 0; r < g.length; r++) {\n    total += g[r][g.length - 1];\n}', '```\nfor (int c = 0; c < g[0].length; c++) {\n    total += g[g.length - 1][c];\n}', '```\nfor (int r = 0; r < g.length; r++) {\n    total += g[r][g[0].length];\n}'], why: 'The column index is fixed at the last column, `g[0].length - 1`, and the row index moves.', no: ['`g.length - 1` is the last **row** index. It fits only by luck in a square grid.', 'This adds the last row.', 'The column index is one too large.'], v: { x: '9', w: 'System.out.println(total);' } }] }
  ]
});
})();
