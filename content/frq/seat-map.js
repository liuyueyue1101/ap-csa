APCSA.frq('seat-map', {
  type: 4, title: 'Two seats together', about: 'Compare neighbors in every row of a grid',
  b: ['The `Seat` class represents one seat in a theater.', { code: `public class Seat {
    /** Returns true if the seat is free, false if it is sold */
    public boolean isFree() { /* implementation not shown */ }

    /** Returns the price of the seat in dollars */
    public int getPrice() { /* implementation not shown */ }
}` }, 'The `Theater` class keeps all seats in a two-dimensional array.', { code: `public class Theater {
    private Seat[][] seats;

    /**
     * Returns the lowest total price of two free seats next to each
     * other in the same row, or -1 if there is no such pair
     * Preconditions: seats has at least one row and two columns.
     *                No element of seats is null.
     * Postcondition: seats is unchanged.
     */
    public int cheapestPair() { /* to be implemented */ }
}` }, 'Write the `Theater` method `cheapestPair`. Two seats are a pair if they are in the same row, in neighboring columns, and both are free.\n\nFor example, suppose `seats` contains the following. An X marks a seat that is sold.', { table: [['', '0', '1', '2', '3'], ['0', '40', '45 X', '45', '40'], ['1', '30', '35', '35 X', '30'], ['2', '20 X', '20', '20 X', '15']] }, 'The pairs are 45 + 40 = 85 in row 0 and 30 + 35 = 65 in row 1. The method should return 65.'],
  pre: `public class Seat {
    private int price;
    private boolean free;
    public Seat(int p) { price = Math.abs(p); free = p > 0; }
    public boolean isFree() { return free; }
    public int getPrice() { return price; }
}
public class Theater {
    private Seat[][] seats;
    public Theater(int[][] p) { seats = new Seat[p.length][p[0].length]; for (int r = 0; r < p.length; r++) { for (int c = 0; c < p[0].length; c++) { seats[r][c] = new Seat(p[r][c]); } } }
/*CODE*/
}`,
  start: `public int cheapestPair()
{

}`,
  sol: `public int cheapestPair() {
    int best = -1;
    for (int r = 0; r < seats.length; r++) {
        for (int c = 0; c < seats[0].length - 1; c++) {
            if (seats[r][c].isFree() && seats[r][c + 1].isFree()) {
                int total = seats[r][c].getPrice() + seats[r][c + 1].getPrice();
                if (best == -1 || total < best) {
                    best = total;
                }
            }
        }
    }
    return best;
}`,
  tests: [['example from the text', 'System.out.println(new Theater(new int[][] {{40, -45, 45, 40}, {30, 35, -35, 30}, {-20, 20, -20, 15}}).cheapestPair());'], ['pair at the right end', 'System.out.println(new Theater(new int[][] {{50, 50, -10, 5, 6}}).cheapestPair());'], ['no pair', 'System.out.println(new Theater(new int[][] {{10, -10, 10}, {-10, 10, -10}}).cheapestPair());'], ['pairs do not go around the corner', 'System.out.println(new Theater(new int[][] {{90, 90, 1}, {1, -9, 9}}).cheapestPair());'], ['a sold seat is cheaper', 'System.out.println(new Theater(new int[][] {{-5, 5, 50, 60}}).cheapestPair());'], ['expensive seats', 'System.out.println(new Theater(new int[][] {{5000, 7000}, {6000, 6500}}).cheapestPair());']],
  rubric: [{ t: '**1.** Visits every row and every neighboring pair without leaving the bounds', by: ['pair at the right end', 'pairs do not go around the corner'] }, { t: '**2.** Calls `isFree` on both seats of a pair', by: ['example from the text'] }, { t: '**3.** Adds the prices of the two seats', by: ['example from the text'] }, { t: '**4.** Compares the sum with the lowest sum so far', by: ['example from the text'] }, { t: '**5.** Starts with a value that works for any price', by: ['expensive seats'] }, { t: '**6.** Returns the lowest sum or -1 (algorithm)' }],
  slips: ['The inner loop up to `seats[0].length` reads one column too far at `c + 1`.', 'Starting the minimum at 0: nothing is ever smaller.', 'Starting at 1000 works for the example but not for higher prices.', 'Returning -1 inside the loop ends the search after the first bad pair.'],
  wrong: [['minimum starts at 1000', `public int cheapestPair() {
    int best = 1000;
    for (int r = 0; r < seats.length; r++) {
        for (int c = 0; c < seats[0].length - 1; c++) {
            if (seats[r][c].isFree() && seats[r][c + 1].isFree()) {
                best = Math.min(best, seats[r][c].getPrice() + seats[r][c + 1].getPrice());
            }
        }
    }
    if (best == 1000) {
        return -1;
    }
    return best;
}`], ['misses the last column', `public int cheapestPair() {
    int best = -1;
    for (int r = 0; r < seats.length; r++) {
        for (int c = 0; c < seats[0].length - 2; c++) {
            if (seats[r][c].isFree() && seats[r][c + 1].isFree()) {
                int t = seats[r][c].getPrice() + seats[r][c + 1].getPrice();
                if (best == -1 || t < best) {
                    best = t;
                }
            }
        }
    }
    return best;
}`]]
});
