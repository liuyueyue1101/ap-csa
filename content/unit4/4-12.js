(function () {
const SHOW = 'public static void show(String[][] g) { for (String[] row : g) { for (String s : row) { System.out.print(s); } System.out.println(); } }';
APCSA.lesson('u4-12', {
  topic: '4.12', title: 'Two loops, one picture', full: '2D Array Traversals', mins: 60,
  goal: 'Traverse a 2D array row by row, column by column, or in an order of your own.',
  art: { pixels: 'KWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK', cap: 'Two loops and one if.' },
  recap: ['Which loop is outside in row-major order?', 'Which bound belongs to the column index?', 'What is the type of the outer variable in `for (___ row : g)` for an `int[][]`?', 'Why do swapped bounds work for square grids and crash for others?'],
  home: 'Write the row-major and the column-major loop from memory. Trace both for a grid with 2 rows and 3 columns.',
  sum: ['**Row-major** order: the row loop is outside, the column loop inside. **Column-major** order: the other way around.', 'The bound belongs to the index, in every order: `r < g.length` and `c < g[0].length`.', 'Swapped bounds work on a square grid and crash on any other. Test with a grid that is **not square**.', 'Enhanced loops: `for (int[] row : g)` outside, `for (int x : row)` inside. They go row by row, and `x` is a copy.'],
  scenes: [
    { b: ['One loop walks along a row. A second loop around it moves from row to row. That is all.\n\nWith it you can paint, search, and add up any grid.'], n: 'Warm-up: rows or columns, which one is g.length?' },

    { h: 'Row by row', ek: ['4.12.A.1'], b: [
      { step: `int[][] g = {{1, 2, 3}, {4, 5, 6}};
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        System.out.print(g[r][c] + " ");
    }
    System.out.println();
}`, q: '**Row-major order**: finish one row, then start the next. Which variable changes faster?', quiz: [{ line: 4, hit: 4, out: 1, q: 'Fourth print. Which value comes now (type the number)?' }] }] },

    { h: 'Choose your path', ek: ['4.12.A.1'], b: [
      { viz: 'walk', rows: 3, cols: 5 },
      { think: 'In column-major order, which loop is on the outside?', a: 'The column loop. For each column, all rows. The brackets still say `g[r][c]`: only the order of the loops changes, never the order of the indices.' }] },

    { h: 'Column by column', ek: ['4.12.A.1'], b: [
      { predict: `String[][] g = {{"S", "N", "G"},
                {"I", "I", "!"}};
for (int c = 0; c < g[0].length; c++) {
    for (int r = 0; r < g.length; r++) {
        System.out.print(g[r][c]);
    }
}
System.out.println();`, q: 'Read the grid in **column-major order**.', why: 'Column 0 from top to bottom gives S, I. Column 1 gives N, I. Column 2 gives G, !.' }] },

    { h: 'The bounds trap', b: [
      { bug: `int[][] g = new int[2][5];
int count = 0;
for (int r = 0; r < g[0].length; r++) {
    for (int c = 0; c < g.length; c++) {
        g[r][c] = count;
        count++;
    }
}`, line: [3, 4], q: 'It runs without a problem for a 4 by 4 grid and crashes for this one. Click a line with a wrong bound.', why: 'The bounds are swapped. Rows run to `g.length`, columns run to `g[0].length`. In a square grid both numbers are equal, so the mistake hides.', not: { 5: 'The exception appears here when `r` becomes 2. The reason is in the loop headers.' }, fix: `int[][] g = new int[2][5];
int count = 0;
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        g[r][c] = count;
        count++;
    }
}` },
      { tip: 'Test every 2D method with a grid that is **not square**.' }] },

    { h: 'Enhanced loops see rows first', ek: ['4.12.A.2'], b: [
      { fill: `double[][] temps = {{1.5, 2.0}, {3.5, 4.0}};
double sum = 0;
for («double[]» row : «temps») {
    for («double» t : «row») {
        sum += t;
    }
}
System.out.println(sum);`, q: 'The outer variable is a whole **row**, a 1D array. Complete the loop.', why: 'Outer type: the type of a row, `double[]`. Inner type: the type of one element, `double`.' },
      { sort: ['Changes the grid', 'Does not change it'], q: '`g` is an `int[][]` with some values. Which loop bodies change `g`?', items: [['`for (int[] row : g) { for (int x : row) { x = 0; } }`', 1, '`x` is a copy of the element.'], ['`for (int[] row : g) { row[0] = 0; }`', 0, '`row` refers to the real row, so storing into it works.'], ['`for (int[] row : g) { row = new int[3]; }`', 1, 'Only the local arrow moves.'], ['`g[r][c] = 0;` in an indexed loop', 0]], why: 'The same rules as before: a copied `int` is harmless, and a copied reference still reaches the array.' }] },

    { h: 'Paint patterns', b: [
      { run: `String[][] g = new String[6][8];
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        g[r][c] = "W";
    }
}
show(g);`, pre: SHOW, pixels: 1, goal: 'KKKKKKKK\nKWWWWWWK\nKWWWWWWK\nKWWWWWWK\nKWWWWWWK\nKKKKKKKK', out: 'KKKKKKKK\nKWWWWWWK\nKWWWWWWK\nKWWWWWWK\nKWWWWWWK\nKKKKKKKK', q: 'Paint a black frame (`K`). One `if` inside the loops is enough.', hint: ['A cell is on the frame if it is in the first or last row, or in the first or last column.', '`if (r == 0 || r == g.length - 1 || c == 0 || c == g[0].length - 1)`'],
        sol: `String[][] g = new String[6][8];
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        if (r == 0 || r == g.length - 1 || c == 0 || c == g[0].length - 1) {
            g[r][c] = "K";
        } else {
            g[r][c] = "W";
        }
    }
}
show(g);`, win: 'Four conditions joined with ||. Change the grid size: the frame still fits.' },
      { run: `String[][] g = new String[6][8];
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        g[r][c] = "W";
    }
}
show(g);`, pre: SHOW, pixels: 1, goal: 'KWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK', out: 'KWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK\nKWKWKWKW\nWKWKWKWK', q: 'Now the chessboard. What do all black cells have in common?', hint: ['Add the row and the column of a few black cells.', '`(r + c) % 2 == 0`'],
        sol: `String[][] g = new String[6][8];
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[0].length; c++) {
        if ((r + c) % 2 == 0) {
            g[r][c] = "K";
        } else {
            g[r][c] = "W";
        }
    }
}
show(g);`, win: 'One condition paints 48 cells. Try `r % 2`, `c % 3`, or `r == c`.' }] },

    { h: 'How the exam asks it', rest: ['The bounds trap'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `int[][] g = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
for (int c = 2; c >= 0; c--) {
    for (int r = 0; r < 3; r++) {
        System.out.print(g[r][c] + " ");
    }
}`, t: '4.12', sk: '3.B', look: ['Column by column', 'Choose your path'], o: ['`3 6 9 2 5 8 1 4 7 `', '`3 2 1 6 5 4 9 8 7 `', '`9 6 3 8 5 2 7 4 1 `', '`7 8 9 4 5 6 1 2 3 `'], why: 'The outer loop takes the last column first, and the inner loop goes from top to bottom.', no: ['That is each row from right to left: the row loop would be outside.', 'The inner loop goes down the column, not up.', 'That is the rows from bottom to top.'], v: 'out' },
      { ask: 'Consider the following code segment. How many times is `"x"` printed?', code: `int[][] g = new int[4][7];
for (int[] row : g) {
    for (int i = 1; i < row.length; i += 2) {
        System.out.print("x");
    }
}`, t: '4.12', sk: '3.B', look: ['Enhanced loops see rows first', 'u2-8/6 Count the passes'], o: ['12', '16', '28', '14'], why: 'In each of the 4 rows, `i` is 1, 3, 5. That is 3 prints per row.', no: ['There are 4 odd positions only if the row has 8 or more columns.', 'That would be every cell: 4 * 7.', 'That would be 7 rows with 2 prints each.'], v: { count: 'x' } },
      { ask: '`grid` is an `int[][]` with at least one row. Which code segment prints every element in row-major order?', t: '4.12', sk: '2.B', look: ['Enhanced loops see rows first', 'Row by row'], pre: 'int[][] grid = {{1, 2, 3}, {4, 5, 6}};', o: ['```\nfor (int[] a : grid) {\n    for (int b : a) {\n        System.out.print(b);\n    }\n}', '```\nfor (int a : grid) {\n    for (int b : a) {\n        System.out.print(b);\n    }\n}', '```\nfor (int[] a : grid) {\n    for (int b : grid) {\n        System.out.print(b);\n    }\n}', '```\nfor (int a = 0; a < grid[0].length; a++) {\n    for (int[] b : grid) {\n        System.out.print(b[a]);\n    }\n}'], why: 'The outer variable is a row (`int[]`), and the inner loop walks along that row.', no: ['Each element of `grid` is a row, and a row is not an `int`.', 'The inner loop must walk along `a`, not along `grid`.', 'This prints column by column.'], v: { x: '123456' } }] }
  ]
});
})();
