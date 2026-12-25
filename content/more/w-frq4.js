(function () {
const CAVE = `private int[][] ice;

    public Cave(int[][] start) {
        ice = start;
    }`;
const SHOW = `public String show() {
        String s = "";
        for (int[] row : ice) {
            for (int x : row) {
                s += x;
            }
            s += "/";
        }
        return s;
    }`;
const G = 'new Cave(new int[][] {{3, 0, 2, 2}, {1, 4, 0, 5}, {0, 6, 1, 1}})';
APCSA.lesson('w-frq4', {
  topic: 'FRQ 4', title: 'Question 4: walk the grid', mins: 70,
  goal: 'Read a grid question, choose the right two loops, and check neighbors without ever leaving the grid.',
  art: { pixels: 'BWBBWBBW\nWBWWBWWB\nBWBBWBBW\nWBWWBWWB\nBWBBWBBW\nWBWWBWWB', cap: 'rows first, then columns' },
  recap: ['Which expression gives the number of rows, and which the number of columns?', 'What must be true before you may look at the element on the right?', 'When does the outer loop go through the columns?', 'Which points can you earn even if the idea does not work?'],
  home: 'Do the FRQ "Garden beds" in the FRQ lab. Draw a 3 by 4 grid on paper before you start.',
  scenes: [
    { b: ['The last question is always a **2D array**. It is worth 6 points, and many of them are the same every year.'] },

    { h: 'Where the points are', b: [
      { table: [['Point', 'What readers look for'], ['1', 'two loops that visit all the elements that are asked for, without leaving the grid'], ['2', '`grid[r][c]`, with the row first'], ['3 and 4', 'the right conditions, often with a neighbor'], ['5', 'the elements or the result are changed correctly'], ['6', 'everything together works']] },
      { exam: 'The points 1 and 2 need no idea at all. Write the two loops and `grid[r][c]` first, even if you do not know yet what goes inside.' }] },

    { h: 'Rows or columns?', b: [
      { sort: ['Outer loop: rows', 'Outer loop: columns'], q: 'What does the text ask for?', items: [['the sum of each row', 0], ['the largest value in each column', 1], ['for each row: does it contain only zeros?', 0], ['let each column fall down to the bottom', 1], ['the average of each row', 0]], why: 'The outer loop goes through the thing that the text says "each" about.' },
      { fill: `for (int c = 0; c < «grid[0].length»; c++) {
    int max = grid[«0»][«c»];
    for (int r = 1; r < «grid.length»; r++) {
        if (grid[r][c] > max) {
            max = grid[r][c];
        }
    }
    // max is the largest value of column c
}`, frag: 1, q: 'Column by column. Fill in the limits.', why: '`grid.length` counts rows and `grid[0].length` counts columns, whatever the order of the loops is.' }] },

    { h: 'The task', b: [
      'On the exam, question 4 asks for **one** method. Here you practice two short ones.\n\nThe class `Cave` stores the thickness of the ice in `int[][] ice`. 0 means a hole.',
      { code: `public class Cave {
    ${CAVE}

    /** Returns the number of holes that have ice
     *  directly to the right of them. */
    public int openHoles() { /* to be written */ }

    /** All ice in column c melts by 1. Holes stay holes.
     *  Returns the number of new holes. */
    public int melt(int c) { /* to be written */ }
}`, frag: 1 },
      { table: [['', '0', '1', '2', '3'], ['0', '3', '0', '2', '2'], ['1', '1', '4', '0', '5'], ['2', '0', '6', '1', '1']] },
      { think: 'Count by hand first: how many holes have ice directly to the right?', a: 'Three: (0, 1), (1, 2) and (2, 0). A hole in the last column has nothing to the right, so it never counts.' }] },

    { h: 'Neighbors at the edge', b: [
      { bug: `public class Cave {
    ${CAVE}

    public int openHoles() {
        int n = 0;
        for (int r = 0; r < ice.length; r++) {
            for (int c = 0; c < ice[0].length; c++) {
                if (ice[r][c] == 0 && ice[r][c + 1] > 0) {
                    n++;
                }
            }
        }
        return n;
    }
}`, line: 11, q: 'It works for this cave, but it crashes when there is a hole in the last column. Which line should stop one step earlier?', why: 'If the body looks at `c + 1`, then `c` may only go to the second to last column: `c < ice[0].length - 1`.', clue: 'The crash comes from `c + 1`. Which loop produces `c`?', not: { 12: 'This is where it crashes. The cause is one line above.', 10: 'The rows are fine. The neighbor is in the same row.' } },
      { table: [['Neighbor', 'Loop limit'], ['right: `[r][c + 1]`', '`c < grid[0].length - 1`'], ['left: `[r][c - 1]`', '`c = 1` at the start'], ['below: `[r + 1][c]`', '`r < grid.length - 1`'], ['above: `[r - 1][c]`', '`r = 1` at the start']] }] },

    { h: 'Write both methods', b: [
      { run: `public class Cave {
    ${CAVE}

    // the number of holes that have ice directly to the right of them
    public int openHoles() {

    }

    // the ice in column c melts by 1; returns the number of new holes
    public int melt(int c) {

    }

    ${SHOW}
}`, q: 'Write `openHoles` and run. Then write `melt`.', tests: [['openHoles: the cave from the text', `System.out.println(${G}.openHoles());`], ['openHoles: a hole at the right edge', 'System.out.println(new Cave(new int[][] {{1, 0}, {0, 1}}).openHoles());'], ['openHoles: two holes side by side', 'System.out.println(new Cave(new int[][] {{0, 0, 2}, {3, 0, 0}}).openHoles());'], ['melt: column 0', `Cave x = ${G}; System.out.println(x.melt(0) + " " + x.show());`], ['melt: column 3', `Cave x = ${G}; System.out.println(x.melt(3) + " " + x.show());`], ['melt: twice', `Cave x = ${G}; x.melt(2); System.out.println(x.melt(2) + " " + x.show());`]], hint: ['`openHoles`: two loops, and the column stops one earlier.', '`melt`: only **one** loop, over the rows. The column is given.', 'A new hole is an element that was 1.'],
        sol: `public class Cave {
    ${CAVE}

    public int openHoles() {
        int n = 0;
        for (int r = 0; r < ice.length; r++) {
            for (int c = 0; c < ice[0].length - 1; c++) {
                if (ice[r][c] == 0 && ice[r][c + 1] > 0) {
                    n++;
                }
            }
        }
        return n;
    }

    public int melt(int c) {
        int holes = 0;
        for (int r = 0; r < ice.length; r++) {
            if (ice[r][c] > 0) {
                ice[r][c]--;
                if (ice[r][c] == 0) {
                    holes++;
                }
            }
        }
        return holes;
    }

    ${SHOW}
}`, win: 'One grid loop, one column loop: the two shapes that question 4 likes.' }] },

    { h: 'Make a new grid', b: [
      'Sometimes you have to **create** a grid and fill it. In 2025, creating the array earned only 33 percent of the possible points: the `new` was missing, or the new array was stored in the wrong variable.',
      { bug: `public class Board {
    private int[][] cells;

    public Board(int rows, int cols) {
        int[][] cells = new int[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                cells[r][c] = (int) (Math.random() * 6) + 1;
            }
        }
    }
}`, line: 5, q: 'The numbers are right, but the object forgets all of them. Which line is it?', why: 'With the type in front, this is a **new local variable**. The instance variable stays `null`. It must be `cells = new int[rows][cols];`', clue: 'Which variable is filled: the one in line 2 or another one?', not: { 8: 'This gives random numbers from 1 to 6, and it is correct.' } }] },

    { h: 'Your 24 minutes', b: [
      { table: [['Minutes', 'What to do'], ['0 to 5', 'Read. Draw the example. Mark the elements that are visited.'], ['5 to 8', 'Write the loops and `grid[r][c]`. Check: rows with `grid.length`.'], ['8 to 18', 'Conditions and changes. For each neighbor, adjust the loop limit.'], ['18 to 24', 'Trace the first row and the last column of the example.']] },
      { key: 'Four questions, 90 minutes: 22 + 22 + 20 + 24 leaves 2 minutes for a last look.' }] }
  ]
});
})();
