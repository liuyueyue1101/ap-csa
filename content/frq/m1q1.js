APCSA.frq('m1q1', {
  exam: 1, type: 1, title: 'Luggage',
  b: ['The `Luggage` class represents the bags that are loaded into an airplane.', { code: `public class Luggage {
    private String flight;    // for example "LH-0455"

    /**
     * Takes the next bag from the belt and returns its weight in
     * kilograms. Every call takes another bag from the belt.
     */
    public int nextBag() { /* implementation not shown */ }

    /** To be implemented in part (a) */
    public int countLoaded(int limit) { /* part a */ }

    /** To be implemented in part (b) */
    public String getShortFlight() { /* part b */ }

    /* There may be instance variables, constructors, and methods
       that are not shown. */
}` },
  '**Part A.** Write the method `countLoaded`. Bags are taken from the belt one after the other and loaded, as long as the total weight of all loaded bags does not exceed `limit`. The first bag that would make the total greater than `limit` is not loaded, and loading stops. The method returns the number of bags that were loaded.\n\nFor example, if the next bags weigh 20, 15, 23, 9 and 30 kilograms, `countLoaded(60)` should return 3, because 20 + 15 + 23 is 58, and the fourth bag would make it 67.\n\nPreconditions: `limit >= 0`. There are always enough bags on the belt. You must use `nextBag` appropriately to receive full credit.',
  '**Part B.** Write the method `getShortFlight`. It returns `flight` without the zeros that come directly after the hyphen. All other characters stay.', { table: [['flight', 'getShortFlight()'], ['`"LH-0455"`', '`"LH-455"`'], ['`"BA-0070"`', '`"BA-70"`'], ['`"KL-1207"`', '`"KL-1207"`'], ['`"AF-07C"`', '`"AF-7C"`']], ck: 'System.out.println(new Luggage(#, new int[] {1}).getShortFlight());' }, 'Preconditions: `flight` contains exactly one hyphen. At least one character after the hyphen is not a zero. Postcondition: `flight` is unchanged.'],
  pre: `public class Luggage {
    private String flight;
    private int[] bags;
    private int pos;
    public Luggage(String f, int[] b) { flight = f; bags = b; pos = 0; }
    public int nextBag() { pos++; return bags[pos - 1]; }
    public String peek() { return flight; }
/*CODE*/
}
public static String fl(String s) { Luggage x = new Luggage(s, new int[] {1}); String a = x.getShortFlight(); String b = x.getShortFlight(); return a + " " + b; }`,
  start: `// Part A
public int countLoaded(int limit)
{

}

// Part B
public String getShortFlight()
{

}`,
  sol: `public int countLoaded(int limit) {
    int count = 0;
    int total = nextBag();
    while (total <= limit) {
        count++;
        total += nextBag();
    }
    return count;
}

public String getShortFlight() {
    int i = flight.indexOf("-") + 1;
    String front = flight.substring(0, i);
    String number = flight.substring(i);
    while (number.substring(0, 1).equals("0")) {
        number = number.substring(1);
    }
    return front + number;
}`,
  tests: [['A: example from the text', 'System.out.println(new Luggage("X-1", new int[] {20, 15, 23, 9, 30, 5}).countLoaded(60));'], ['A: exactly the limit', 'System.out.println(new Luggage("X-1", new int[] {20, 15, 25, 9, 30}).countLoaded(60));'], ['A: first bag too heavy', 'System.out.println(new Luggage("X-1", new int[] {70, 1, 1, 1}).countLoaded(60));'], ['A: many small bags', 'System.out.println(new Luggage("X-1", new int[] {5, 6, 7, 8, 9, 10, 11, 12, 13}).countLoaded(50));'], ['B: one zero', 'System.out.println(fl("LH-0455"));'], ['B: several zeros', 'System.out.println(fl("BA-0070")); System.out.println(fl("X-0008"));'], ['B: no leading zero', 'System.out.println(fl("KL-1207")); System.out.println(fl("A0-300"));'], ['B: a letter in the number', 'System.out.println(fl("AF-07C"));'], ['B: the flight stays the same', 'Luggage x = new Luggage("BA-0070", new int[] {1}); x.getShortFlight(); System.out.println(x.peek());']],
  rubric: [{ t: '**A1.** Calls `nextBag()` to get the weight of a bag', see: ['calls', 'nextBag'] }, { t: '**A2.** Calls `nextBag` exactly once per bag', by: ['A: example from the text'] }, { t: '**A3.** Compares a total that includes the next bag with `limit`', by: ['A: exactly the limit', 'A: first bag too heavy'] }, { t: '**A4.** Adds the weights, stops at the right bag and returns the count (algorithm)', by: ['A: example from the text', 'A: exactly the limit', 'A: first bag too heavy', 'A: many small bags'] }, { t: '**B1.** Uses the hyphen (`indexOf` or `split`) to reach the characters after it', by: ['B: no leading zero'] }, { t: '**B2.** Checks whether a zero follows the hyphen, as often as needed and within bounds', by: ['B: one zero'] }, { t: '**B3.** Removes only the zeros directly after the hyphen and returns the whole code, without changing `flight` (algorithm)', by: ['B: one zero', 'B: several zeros', 'B: no leading zero', 'B: a letter in the number', 'B: the flight stays the same'] }],
  slips: ['Calling `nextBag()` in the condition **and** in the body takes two bags per loop.', 'Counting the bag that is too heavy.', 'Removing every zero turns "BA-0070" into "BA-7".', '`==` with a substring compares references.'],
  wrong: [['calls nextBag twice', `public int countLoaded(int limit) {
    int count = 0;
    int total = 0;
    while (total + nextBag() <= limit) {
        total += nextBag();
        count++;
    }
    return count;
}
public String getShortFlight() {
    return flight;
}`], ['changes the flight', `public int countLoaded(int limit) {
    int count = 0;
    int total = nextBag();
    while (total <= limit) {
        count++;
        total += nextBag();
    }
    return count;
}
public String getShortFlight() {
    int i = flight.indexOf("-") + 1;
    while (flight.substring(i, i + 1).equals("0")) {
        flight = flight.substring(0, i) + flight.substring(i + 1);
    }
    return flight;
}`]]
});
