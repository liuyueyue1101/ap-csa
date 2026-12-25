APCSA.frq('m3q4', {
  exam: 1, type: 4, title: 'RaceResults',
  b: ['The `Result` class stores the result of one runner in one race.', { code: `public class Result {
    /** Returns the time in seconds */
    public double getTime() { /* implementation not shown */ }

    /** Returns true if the runner reached the finish line */
    public boolean isFinished() { /* implementation not shown */ }
}` }, 'The `RaceResults` class keeps the results in a two-dimensional array. Every **row** belongs to one runner, every **column** to one race.', { code: `public class RaceResults {
    private Result[][] results;

    /**
     * Returns an array with the winner of each race, as described below
     * Preconditions: results has at least one row and one column.
     *                No element of results is null.
     *                At least one runner finished each race.
     *                No two runners have the same time in the same race.
     * Postcondition: results is unchanged.
     */
    public int[] getWinners() { /* to be implemented */ }
}` }, 'Write the `RaceResults` method `getWinners`. It returns an array with one element for each race. The element at index `c` is the row index of the runner who won race `c`: the runner with the lowest time among all runners who finished this race.\n\nFor example, suppose `results` contains the following times. An X marks a runner who did not finish.', { table: [['', 'race 0', 'race 1', 'race 2', 'race 3'], ['runner 0', '61.5', '58.2', '60.0', '59.1'], ['runner 1', '60.9', '55.0 X', '61.2', '58.8'], ['runner 2', '62.0', '57.9', '59.4', '40.0 X']] }, 'The method should return `{1, 2, 2, 1}`.'],
  pre: `public class Result {
    private double time;
    public Result(double t) { time = t; }
    public double getTime() { return Math.abs(time); }
    public boolean isFinished() { return time > 0; }
}
public class RaceResults {
    private Result[][] results;
    public RaceResults(double[][] t) { results = new Result[t.length][t[0].length]; for (int r = 0; r < t.length; r++) { for (int c = 0; c < t[0].length; c++) { results[r][c] = new Result(t[r][c]); } } }
/*CODE*/
}
public static void show(int[] a) { for (int x : a) { System.out.print(x + " "); } System.out.println(); }`,
  start: `public int[] getWinners()
{

}`,
  sol: `public int[] getWinners() {
    int[] winners = new int[results[0].length];
    for (int c = 0; c < results[0].length; c++) {
        int best = -1;
        for (int r = 0; r < results.length; r++) {
            if (results[r][c].isFinished()) {
                if (best == -1 || results[r][c].getTime() < results[best][c].getTime()) {
                    best = r;
                }
            }
        }
        winners[c] = best;
    }
    return winners;
}`,
  tests: [['example from the text', 'show(new RaceResults(new double[][] {{61.5, 58.2, 60.0, 59.1}, {60.9, -55.0, 61.2, 58.8}, {62.0, 57.9, 59.4, -40.0}}).getWinners());'], ['more races than runners', 'show(new RaceResults(new double[][] {{10, 9, 8, 7, 6}, {9, 10, 7, 8, 5}}).getWinners());'], ['more runners than races', 'show(new RaceResults(new double[][] {{10}, {9}, {8}, {9.5}}).getWinners());'], ['first runner did not finish', 'show(new RaceResults(new double[][] {{-5, 9}, {12, -3}, {11, 10}}).getWinners());'], ['long races', 'show(new RaceResults(new double[][] {{9000, 9500}, {8000, 9900}}).getWinners());']],
  rubric: [{ t: '**1.** Creates an `int` array with one element per column', by: ['more races than runners', 'more runners than races'] }, { t: '**2.** Visits all rows for each column without leaving the bounds', by: ['more races than runners', 'more runners than races'] }, { t: '**3.** Calls `isFinished` and `getTime` on elements of `results`', see: ['calls', 'isFinished', 'getTime'] }, { t: '**4.** Compares the times of finished runners only', by: ['first runner did not finish'] }, { t: '**5.** Starts the search for every column with a value that works for any time', by: ['long races'] }, { t: '**6.** Stores the row index of the winner for each race and returns the array (algorithm)' }],
  slips: ['Building the array with `results.length` elements.', 'Looking for the lowest time in each **row** finds the best race of each runner, not the winner of each race.', 'Storing the best **time** instead of the row index.', 'Starting with row 0 although runner 0 did not finish.'],
  wrong: [['starts with row 0', `public int[] getWinners() {
    int[] winners = new int[results[0].length];
    for (int c = 0; c < results[0].length; c++) {
        int best = 0;
        for (int r = 1; r < results.length; r++) {
            if (results[r][c].isFinished() && results[r][c].getTime() < results[best][c].getTime()) {
                best = r;
            }
        }
        winners[c] = best;
    }
    return winners;
}`]]
});
