APCSA.frq('m1q4', {
  exam: 1, type: 4, title: 'Hills',
  b: ['The `Location` class stores information about one square on a hiking map.', { code: `public class Location {
    /** Returns the height of the location in meters */
    public int getHeight() { /* implementation not shown */ }

    /** Returns true if hikers may enter the location */
    public boolean isOpen() { /* implementation not shown */ }
}` }, 'The `HikingMap` class keeps the locations in a two-dimensional array.', { code: `public class HikingMap {
    private Location[][] map;

    /**
     * Returns the number of viewpoints on the map, as described below
     * Preconditions: map has at least one row and at least three columns.
     *                No element of map is null.
     * Postcondition: map is unchanged.
     */
    public int countViewpoints() { /* to be implemented */ }
}` }, 'Write the `HikingMap` method `countViewpoints`. A location is a **viewpoint** if it is open and its height is greater than the height of the location directly to its left **and** greater than the height of the location directly to its right in the same row. Locations in the first and in the last column are never viewpoints.\n\nFor example, suppose `map` contains the following heights. An X marks a location that is not open.', { table: [['', '0', '1', '2', '3', '4'], ['0', '210', '250', '240', '260', '255'], ['1', '300', '290', '310 X', '305', '320'], ['2', '180', '195', '195', '170', '190']] }, 'In row 0, the locations with 250 and 260 meters are viewpoints. In row 1, the location with 310 meters is higher than its neighbors but not open. In row 2, neither of the two locations with 195 meters is higher than both neighbors. The method should return 2.'],
  pre: `public class Location {
    private int height;
    public Location(int h) { height = h; }
    public int getHeight() { return Math.abs(height); }
    public boolean isOpen() { return height > 0; }
}
public class HikingMap {
    private Location[][] map;
    public HikingMap(int[][] h) { map = new Location[h.length][h[0].length]; for (int r = 0; r < h.length; r++) { for (int c = 0; c < h[0].length; c++) { map[r][c] = new Location(h[r][c]); } } }
/*CODE*/
}`,
  start: `public int countViewpoints()
{

}`,
  sol: `public int countViewpoints() {
    int count = 0;
    for (int r = 0; r < map.length; r++) {
        for (int c = 1; c < map[0].length - 1; c++) {
            int h = map[r][c].getHeight();
            if (map[r][c].isOpen() && h > map[r][c - 1].getHeight() && h > map[r][c + 1].getHeight()) {
                count++;
            }
        }
    }
    return count;
}`,
  tests: [['example from the text', 'System.out.println(new HikingMap(new int[][] {{210, 250, 240, 260, 255}, {300, 290, -310, 305, 320}, {180, 195, 195, 170, 190}}).countViewpoints());'], ['one row', 'System.out.println(new HikingMap(new int[][] {{1, 5, 2, 6, 3, 7, 1}}).countViewpoints());'], ['more rows than columns', 'System.out.println(new HikingMap(new int[][] {{1, 5, 2}, {4, 3, 9}, {2, 8, 7}, {1, 2, 1}}).countViewpoints());'], ['high edges do not count', 'System.out.println(new HikingMap(new int[][] {{9, 2, 9}, {9, 8, 7}}).countViewpoints());'], ['everything closed', 'System.out.println(new HikingMap(new int[][] {{1, -5, 2, -4, 1}}).countViewpoints());'], ['only the location itself must be open', 'System.out.println(new HikingMap(new int[][] {{-3, 5, 2}, {1, 4, -2}}).countViewpoints());']],
  rubric: [{ t: '**1.** Visits all rows and all inner columns without leaving the bounds', by: ['more rows than columns', 'one row'] }, { t: '**2.** Calls `getHeight` on elements of `map`', see: ['calls', 'getHeight'] }, { t: '**3.** Compares with the left neighbor **and** the right neighbor', by: ['high edges do not count'] }, { t: '**4.** Checks `isOpen` for the location itself', by: ['everything closed', 'only the location itself must be open'] }, { t: '**5.** Starts a counter at 0 and increases it for each viewpoint', by: ['one row'] }, { t: '**6.** Returns the right number (algorithm)' }],
  slips: ['Starting the inner loop at 0 leads to column -1.', 'Using `||` between the two comparisons.', '`map[r][c] > map[r][c - 1]` compares objects and does not compile.', 'Using `>=` counts plateaus.'],
  wrong: [['or instead of and', `public int countViewpoints() {
    int count = 0;
    for (int r = 0; r < map.length; r++) {
        for (int c = 1; c < map[0].length - 1; c++) {
            int h = map[r][c].getHeight();
            if (map[r][c].isOpen() && (h > map[r][c - 1].getHeight() || h > map[r][c + 1].getHeight())) {
                count++;
            }
        }
    }
    return count;
}`]]
});
