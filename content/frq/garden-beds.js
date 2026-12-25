APCSA.frq('garden-beds', {
  type: 4, title: 'Garden beds', about: 'Add up part of each row and find the best row',
  b: ['The `Plant` class stores information about one plant.', { code: `public class Plant {
    /** Returns the kind of the plant, for example "bean" */
    public String getKind() { /* implementation not shown */ }

    /** Returns the height of the plant in centimeters */
    public int getHeight() { /* implementation not shown */ }
}` }, 'The `Garden` class keeps the plants in a two-dimensional array. Every row is one bed.', { code: `public class Garden {
    private Plant[][] beds;

    /**
     * Returns the index of the bed with the greatest total height of
     * plants of the given kind, as described below
     * Preconditions: beds has at least one row and one column.
     *                No element of beds is null.
     *                At least one plant of the given kind is in the garden.
     * Postcondition: beds is unchanged.
     */
    public int bestBed(String kind) { /* to be implemented */ }
}` }, 'Write the `Garden` method `bestBed`. For each row of `beds`, it adds the heights of all plants of the given kind. It returns the index of the row with the greatest total. If several rows have the same greatest total, the smallest of their indices is returned.\n\nFor example, suppose `beds` contains the following plants.', { table: [['', '0', '1', '2', '3'], ['0', 'bean 30', 'corn 90', 'bean 25', 'kale 12'], ['1', 'corn 80', 'bean 70', 'kale 20', 'kale 15'], ['2', 'bean 20', 'bean 20', 'bean 20', 'corn 60']] }, 'The totals for `"bean"` are 55, 70 and 60, so `bestBed("bean")` should return 1. The totals for `"corn"` are 90, 80 and 60, so `bestBed("corn")` should return 0.'],
  pre: `public class Plant {
    private String kind;
    private int height;
    public Plant(String k, int h) { kind = new String(k); height = h; }
    public String getKind() { return kind; }
    public int getHeight() { return height; }
}
public class Garden {
    private Plant[][] beds;
    public Garden(String[][] k, int[][] h) { beds = new Plant[k.length][k[0].length]; for (int r = 0; r < k.length; r++) { for (int c = 0; c < k[0].length; c++) { beds[r][c] = new Plant(k[r][c], h[r][c]); } } }
/*CODE*/
}
public static Garden sample() { return new Garden(new String[][] {{"bean", "corn", "bean", "kale"}, {"corn", "bean", "kale", "kale"}, {"bean", "bean", "bean", "corn"}}, new int[][] {{30, 90, 25, 12}, {80, 70, 20, 15}, {20, 20, 20, 60}}); }`,
  start: `public int bestBed(String kind)
{

}`,
  sol: `public int bestBed(String kind) {
    int best = 0;
    int bestTotal = -1;
    for (int r = 0; r < beds.length; r++) {
        int total = 0;
        for (int c = 0; c < beds[0].length; c++) {
            if (beds[r][c].getKind().equals(kind)) {
                total += beds[r][c].getHeight();
            }
        }
        if (total > bestTotal) {
            bestTotal = total;
            best = r;
        }
    }
    return best;
}`,
  tests: [['beans', 'System.out.println(sample().bestBed("bean"));'], ['corn', 'System.out.println(sample().bestBed("corn"));'], ['kale', 'System.out.println(sample().bestBed("kale"));'], ['best row is the last one', 'Garden g = new Garden(new String[][] {{"a", "b"}, {"b", "b"}, {"b", "a"}}, new int[][] {{5, 9}, {9, 9}, {9, 6}}); System.out.println(g.bestBed("a"));'], ['more rows than columns', 'Garden g = new Garden(new String[][] {{"a"}, {"a"}, {"a"}, {"a"}}, new int[][] {{1}, {4}, {9}, {2}}); System.out.println(g.bestBed("a"));'], ['many small plants beat a tall one', 'Garden g = new Garden(new String[][] {{"a", "b", "b"}, {"a", "a", "b"}}, new int[][] {{9, 1, 1}, {5, 6, 1}}); System.out.println(g.bestBed("a"));'], ['tie', 'Garden g = new Garden(new String[][] {{"a", "b"}, {"a", "a"}, {"b", "a"}}, new int[][] {{3, 9}, {4, 2}, {9, 6}}); System.out.println(g.bestBed("a"));']],
  rubric: [{ t: '**1.** Visits every element of `beds` without leaving the bounds', by: ['more rows than columns', 'best row is the last one'] }, { t: '**2.** Calls `getKind` and `getHeight` on elements of `beds`', see: ['calls', 'getKind', 'getHeight'] }, { t: '**3.** Compares the kind with `equals` or `compareTo`, not with `==`', by: ['corn'] }, { t: '**4.** Adds up each row separately, starting from 0', by: ['beans', 'many small plants beat a tall one'] }, { t: '**5.** Compares the row total with the best total so far', by: ['best row is the last one'] }, { t: '**6.** Returns the **index** of the best row, the smallest index in a tie (algorithm)' }],
  slips: ['Declaring `total` outside the outer loop adds all rows together.', 'Returning the best total instead of the row index.', 'Swapping rows and columns: `beds[c][r]` crashes when the grid is not square.', 'Using `>=` returns the last of several equally good rows instead of the first.'],
  wrong: [['total never reset', `public int bestBed(String kind) {
    int best = 0;
    int bestTotal = -1;
    int total = 0;
    for (int r = 0; r < beds.length; r++) {
        for (int c = 0; c < beds[0].length; c++) {
            if (beds[r][c].getKind().equals(kind)) {
                total += beds[r][c].getHeight();
            }
        }
        if (total > bestTotal) {
            bestTotal = total;
            best = r;
        }
    }
    return best;
}`], ['returns the total', `public int bestBed(String kind) {
    int bestTotal = 0;
    for (Plant[] row : beds) {
        int total = 0;
        for (Plant p : row) {
            if (p.getKind().equals(kind)) {
                total += p.getHeight();
            }
        }
        if (total > bestTotal) {
            bestTotal = total;
        }
    }
    return bestTotal;
}`]]
});
