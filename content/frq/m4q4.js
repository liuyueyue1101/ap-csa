APCSA.frq('m4q4', {
  exam: 1, type: 4, title: 'Photo',
  b: ['The `Photo` class represents a black-and-white photo. Every element of the two-dimensional array `pixels` is the brightness of one pixel, from 0 (black) to 255 (white).', { code: `public class Photo {
    private int[][] pixels;

    /**
     * Returns a smaller copy of the photo, as described below
     * Preconditions: pixels has an even number of rows and an even
     *                number of columns, at least two of each.
     * Postcondition: pixels is unchanged.
     */
    public int[][] shrink() { /* to be implemented */ }
}` }, 'Write the `Photo` method `shrink`. It returns a new two-dimensional array with **half as many rows and half as many columns** as `pixels`. Each element of the new array is computed from a block of four pixels, two rows by two columns: it is the average of the four values, cut off to an integer.\n\nFor example, suppose `pixels` contains the following.', { table: [['', '0', '1', '2', '3', '4', '5'], ['0', '10', '20', '200', '200', '0', '1'], ['1', '30', '40', '200', '204', '1', '1'], ['2', '255', '255', '50', '60', '9', '9'], ['3', '255', '255', '70', '81', '9', '9']] }, 'The method should return an array with 2 rows and 3 columns: `{{25, 201, 0}, {255, 65, 9}}`. The element in row 1 and column 1 is the average of 50, 60, 70 and 81, which is 65.25, cut off to 65.'],
  pre: `public class Photo {
    private int[][] pixels;
    public Photo(int[][] p) { pixels = p; }
/*CODE*/
}
public static void show(int[][] g) { System.out.println(g.length + " by " + g[0].length); for (int[] r : g) { for (int x : r) { System.out.print(x + " "); } System.out.println(); } }`,
  start: `public int[][] shrink()
{

}`,
  sol: `public int[][] shrink() {
    int[][] small = new int[pixels.length / 2][pixels[0].length / 2];
    for (int r = 0; r < small.length; r++) {
        for (int c = 0; c < small[0].length; c++) {
            int sum = pixels[2 * r][2 * c] + pixels[2 * r][2 * c + 1];
            sum += pixels[2 * r + 1][2 * c] + pixels[2 * r + 1][2 * c + 1];
            small[r][c] = sum / 4;
        }
    }
    return small;
}`,
  tests: [['example from the text', 'show(new Photo(new int[][] {{10, 20, 200, 200, 0, 1}, {30, 40, 200, 204, 1, 1}, {255, 255, 50, 60, 9, 9}, {255, 255, 70, 81, 9, 9}}).shrink());'], ['smallest photo', 'show(new Photo(new int[][] {{1, 2}, {3, 5}}).shrink());'], ['more rows than columns', 'show(new Photo(new int[][] {{4, 4}, {4, 4}, {8, 8}, {8, 8}, {0, 0}, {0, 4}}).shrink());'], ['rounding down once', 'show(new Photo(new int[][] {{3, 3, 7, 7}, {3, 3, 7, 7}}).shrink());'], ['photo unchanged', 'int[][] p = {{8, 6}, {4, 2}}; new Photo(p).shrink(); show(p);']],
  rubric: [{ t: '**1.** Creates a new 2D array with half the rows and half the columns', by: ['smallest photo'] }, { t: '**2.** Visits every block without leaving the bounds', by: ['more rows than columns', 'example from the text'] }, { t: '**3.** Reads the four pixels of a block', by: ['smallest photo'] }, { t: '**4.** Computes the average of the four values as an integer', by: ['rounding down once', 'smallest photo'] }, { t: '**5.** Stores each result in the right row and column of the new array', by: ['more rows than columns'] }, { t: '**6.** Returns the new array and leaves `pixels` unchanged (algorithm)' }],
  slips: ['`new int[pixels.length][pixels[0].length]` has the wrong size.', 'Dividing each value by 4 before adding cuts off four times.', 'Using `small[r][c]` while `r` and `c` move in steps of 2.', 'Exchanging the numbers of rows and columns.'],
  wrong: [['divides too early', `public int[][] shrink() {
    int[][] s = new int[pixels.length / 2][pixels[0].length / 2];
    for (int r = 0; r < pixels.length; r++) {
        for (int c = 0; c < pixels[0].length; c++) {
            s[r / 2][c / 2] += pixels[r][c] / 4;
        }
    }
    return s;
}`]]
});
