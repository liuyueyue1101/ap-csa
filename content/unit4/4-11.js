(function () {
const SHOW = 'public static void show(String[][] g) { for (String[] row : g) { for (String s : row) { System.out.print(s); } System.out.println(); } }';
APCSA.lesson('u4-11', {
  topic: '4.11', title: 'Rows, then columns', full: '2D Array Creation and Access', mins: 55,
  goal: 'Create a 2D array and reach any row, column or cell without mixing up the two indices.',
  art: { pixels: '..RR.RR..\n.RRRRRRR.\n.RRRRRRR.\n..RRRRR..\n...RRR...\n....R....', cap: 'A picture is a 2D array of colors.' },
  recap: ['In `g[a][b]`, which one is the row?', 'How do you get the number of rows? The number of columns?', 'What type is `g[2]` if `g` is an `int[][]`?', 'What are all elements after `new double[4][6]`?'],
  home: 'Draw a 3 by 5 grid on paper, label rows and columns from 0, and mark `g[2][4]`, `g[0][1]` and `g[1][1]`.',
  sum: ['`int[][] g = new int[3][4];` makes 3 rows and 4 columns, filled with the default value. `{{1, 2}, {3, 4}}` fills the grid at once.', '`g[row][col]`: down first, then across. Both indices start at 0.', '`g.length` is the number of rows, `g[0].length` the number of columns.', 'A 2D array is an array of arrays. `g[2]` is a whole row, of type `int[]`.', 'The last cell is `g[g.length - 1][g[0].length - 1]`.'],
  scenes: [
    { b: ['A seating chart, a chessboard, a screen full of pixels: data with **rows and columns**. In Java it is an array whose elements are arrays.'], n: 'Warm-up: neighbors in an array, where does the loop stop? Then: what if every element were itself an array?' },

    { h: 'An array of arrays', ek: ['4.11.A.1', '4.11.A.2', '4.11.A.4', '4.11.A.6'], b: [
      { step: `int[][] seats = new int[3][4];
seats[0][2] = 5;
seats[2][3] = 8;
seats[1][0] = seats[0][2] + seats[2][3];
System.out.println(seats.length);
System.out.println(seats[0].length);`, q: '`new int[3][4]` makes 3 rows with 4 columns each. Every number gets a default value, as in a 1D array.', quiz: [{ line: 4, v: 'seats.1.0', q: 'What will be stored in row 1, column 0?' }, { line: 5, out: 1 }, { line: 6, out: 1 }] },
      { key: '`g[row][col]`. Rows first. `g.length` counts the rows, `g[0].length` counts the columns. The size is fixed when the array is created.' }] },

    { h: 'Hit the cell', ek: ['4.11.A.4'], b: [
      { viz: 'gridpick', rows: 4, cols: 6, cells: ['[1][4]', '[3][0]', '[0][5]', '[2][2]', '[3][5]', '[1][1]'] },
      { trap: 'Math class says (x, y): across first, then up. Java says `[row][col]`: **down first, then across**.' }] },

    { h: 'Fill it at birth', ek: ['4.11.A.3', '4.11.A.5'], b: [
      { predict: `int[][] g = {{3, 1, 4, 1},
             {5, 9, 2, 6},
             {5, 3, 5, 8}};
int[] middle = g[1];
System.out.println(g[2][1] + g[0][3]);
System.out.println(middle[1]);
System.out.println(g[g.length - 1][g[0].length - 1]);`, q: 'An initializer list of initializer lists: one inner list per row.', why: '`g[1]` is one whole row, a 1D array. The last line reads the bottom right corner.' }] },

    { h: 'What does each expression give?', ek: ['4.11.A.5', '4.11.A.6'], b: [
      { sort: ['One element', 'One row', 'Number of rows', 'Number of columns', 'Error'], q: '`double[][] t = new double[7][24];` holds the temperature for 7 days and 24 hours.', items: [['`t[3][12]`', 0], ['`t[3]`', 1], ['`t.length`', 2], ['`t[0].length`', 3], ['`t[24][7]`', 4, 'The row index 24 is out of bounds. The order is day, then hour.'], ['`t[6][23]`', 0], ['`t[3, 12]`', 4, 'Java uses two pairs of brackets.']], why: 'Say it in words: "day 3, hour 12". Then write the brackets in the same order.' }] },

    { h: 'Paint by index', b: [
      { run: `String[][] g = new String[6][9];
for (int r = 0; r < 6; r++) {
    for (int c = 0; c < 9; c++) {
        g[r][c] = "B";
    }
}
// draw here, for example: g[0][0] = "Y";

show(g);`, pre: SHOW, pixels: 1, goal: 'BBBBBBBBB\nBBYBBBYBB\nBBBBBBBBB\nBYBBBBBYB\nBBYYYYYBB\nBBBBBBBBB', out: 'BBBBBBBBB\nBBYBBBYBB\nBBBBBBBBB\nBYBBBBBYB\nBBYYYYYBB\nBBBBBBBBB', q: 'Turn the blue screen into the smile. Letters are colors: `B` blue, `Y` yellow, `R` red, `G` green, `O` orange. The method `show` is already written: it prints the grid as a picture. The mouth is a good place for a loop.', hint: ['The eyes are `g[1][2]` and `g[1][6]`.', 'The mouth: `g[3][1]`, `g[3][7]`, and row 4, columns 2 to 6.'],
        sol: `String[][] g = new String[6][9];
for (int r = 0; r < 6; r++) {
    for (int c = 0; c < 9; c++) {
        g[r][c] = "B";
    }
}
g[1][2] = "Y";
g[1][6] = "Y";
g[3][1] = "Y";
g[3][7] = "Y";
for (int c = 2; c <= 6; c++) {
    g[4][c] = "Y";
}

show(g);`, win: 'Every pixel was addressed by row and column. Now change it into something of your own.' }],
      n: 'Free play is welcome here. A student who draws an initial or a game character has practiced indices thirty times.' },

    { h: 'How the exam asks it', rest: ['What does each expression give?'], b: [
      { ask: 'Consider the following code segment. What is printed?', code: `int[][] m = {{2, 7, 6}, {9, 5, 1}};
m[1][0] = m[0][1] + m[1][2];
System.out.println(m[1][0] + " " + m.length + " " + m[0].length);`, t: '4.11', sk: '3.B', look: ['An array of arrays', 'Fill it at birth'], o: ['`8 2 3`', '`8 3 2`', '`14 2 3`', '`10 2 3`'], why: '`m[0][1]` is 7 and `m[1][2]` is 1. There are 2 rows and 3 columns.', no: ['`m.length` is the number of rows, which is 2.', '`m[1][2]` is 1. Row 1 is `{9, 5, 1}`.', '10 is `m[1][0] + m[1][2]`, that is 9 + 1. The first value is `m[0][1]`, which is 7.'], v: 'out' },
      { ask: 'A grid has 5 rows and 8 columns. Which statement creates it and stores the value 3 in the bottom left corner?', t: '4.11', sk: '2.B', look: ['Hit the cell', 'An array of arrays'], o: ['`int[][] g = new int[5][8]; g[4][0] = 3;`', '`int[][] g = new int[8][5]; g[0][4] = 3;`', '`int[][] g = new int[5][8]; g[0][7] = 3;`', '`int[][] g = new int[5][8]; g[5][0] = 3;`'], why: 'Rows come first when creating and when reading. The bottom row is 4 and the left column is 0.', no: ['This creates 8 rows and 5 columns.', 'Row 0, column 7 is the top right corner.', 'Row 5 does not exist.'], v: { x: '3 5 8', w: 'System.out.println(g[4][0] + " " + g.length + " " + g[0].length);' } }] }
  ]
});
})();
