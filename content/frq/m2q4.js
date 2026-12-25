APCSA.frq('m2q4', {
  exam: 1, type: 4, title: 'Mosaic',
  b: ['The `Tile` class represents one tile of a mosaic.', { code: `public class Tile {
    /** Returns the color of the tile, for example "red" */
    public String getColor() { /* implementation not shown */ }

    /** Returns true if the tile is broken */
    public boolean isBroken() { /* implementation not shown */ }
}` }, 'The `Mosaic` class keeps the tiles in a two-dimensional array.', { code: `public class Mosaic {
    private Tile[][] tiles;

    /**
     * Returns the length of the longest line of the given color,
     * as described below
     * Preconditions: tiles has at least one row and one column.
     *                No element of tiles is null.
     * Postcondition: tiles is unchanged.
     */
    public int longestLine(String color) { /* to be implemented */ }
}` }, 'Write the `Mosaic` method `longestLine`. A **line** is a group of neighboring tiles in the same row that all have the given color and are not broken. A line cannot continue in the next row. The method returns the number of tiles in the longest line, or 0 if there is no such tile.\n\nFor example, suppose `tiles` contains the following. An X marks a broken tile.', { table: [['', '0', '1', '2', '3', '4'], ['0', 'red', 'blue', 'red', 'red', 'red'], ['1', 'red', 'red', 'red', 'red X', 'red'], ['2', 'blue', 'red', 'blue', 'blue', 'blue']] }, '`longestLine("red")` should return 3, `longestLine("blue")` should return 3, and `longestLine("gold")` should return 0.'],
  pre: `public class Tile {
    private String color;
    public Tile(String c) { color = c; }
    public String getColor() { return color.substring(0, 1); }
    public boolean isBroken() { return color.length() > 1; }
}
public class Mosaic {
    private Tile[][] tiles;
    public Mosaic(String[] rows) { tiles = new Tile[rows.length][rows[0].split(" ").length]; for (int r = 0; r < rows.length; r++) { String[] w = rows[r].split(" "); for (int c = 0; c < w.length; c++) { tiles[r][c] = new Tile(w[c]); } } }
/*CODE*/
}
public static Mosaic sample() { return new Mosaic(new String[] {"r b r r r", "r r r rX r", "b r b b b"}); }`,
  start: `public int longestLine(String color)
{

}`,
  sol: `public int longestLine(String color) {
    int best = 0;
    for (int r = 0; r < tiles.length; r++) {
        int line = 0;
        for (int c = 0; c < tiles[0].length; c++) {
            if (tiles[r][c].getColor().equals(color) && !tiles[r][c].isBroken()) {
                line++;
                if (line > best) {
                    best = line;
                }
            } else {
                line = 0;
            }
        }
    }
    return best;
}`,
  tests: [['red', 'System.out.println(sample().longestLine("r"));'], ['blue', 'System.out.println(sample().longestLine("b"));'], ['color does not exist', 'System.out.println(sample().longestLine("g"));'], ['a line ends with the row', 'System.out.println(new Mosaic(new String[] {"b r r", "r r b", "r b b"}).longestLine("r"));'], ['a broken tile cuts the line', 'System.out.println(new Mosaic(new String[] {"r r rX r r r rX"}).longestLine("r"));'], ['more rows than columns', 'System.out.println(new Mosaic(new String[] {"r", "r", "b", "r"}).longestLine("r"));']],
  rubric: [{ t: '**1.** Visits every element in row-major order without leaving the bounds', by: ['more rows than columns', 'red'] }, { t: '**2.** Calls `getColor` and `isBroken` on elements of `tiles`', see: ['calls', 'getColor', 'isBroken'] }, { t: '**3.** Compares the color with `equals` or `compareTo`, not with `==`', by: ['blue'] }, { t: '**4.** Counts neighboring tiles and resets the count at another color or a broken tile', by: ['a broken tile cuts the line'] }, { t: '**5.** Starts a new count for every row', by: ['a line ends with the row', 'more rows than columns'] }, { t: '**6.** Returns the greatest count (algorithm)' }],
  slips: ['Declaring the counter before the outer loop lets lines continue in the next row.', 'Counting **all** red tiles of a row instead of neighbors.', 'Comparing with the maximum only in the `else` part misses lines at the end of a row.'],
  wrong: [['line continues in the next row', `public int longestLine(String color) {
    int best = 0;
    int line = 0;
    for (Tile[] row : tiles) {
        for (Tile t : row) {
            if (t.getColor().equals(color) && !t.isBroken()) {
                line++;
                best = Math.max(best, line);
            } else {
                line = 0;
            }
        }
    }
    return best;
}`]]
});
