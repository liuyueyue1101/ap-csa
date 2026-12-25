APCSA.frq('night-bus', {
  type: 1, title: 'Night bus', about: 'Simulate a bus ride with limited seats, then shorten a sign',
  b: ['The `NightBus` class represents one bus line at night.', { code: `public class NightBus {
    private String route;    // for example "Old Harbor Road"

    /** Returns the number of stops; stops are numbered from 0 */
    public int getStops() { /* implementation not shown */ }

    /** Returns the number of people who want to get off at this stop */
    public int getLeaving(int stop) { /* implementation not shown */ }

    /** Returns the number of people waiting at this stop */
    public int getWaiting(int stop) { /* implementation not shown */ }

    /* There may be constructors and methods that are not shown. */
}` },
  '**Part A.** Write the method `countLeftBehind`. The bus starts empty and has `seats` seats. At every stop, people get off first. Then the waiting people get on as long as there are free seats. The others are left behind. The method returns the total number of people left behind on the whole ride.\n\nFor example, with 10 seats:', { table: [['stop', 'leaving', 'waiting', 'get on', 'left behind', 'on the bus afterwards'], ['0', '0', '7', '7', '0', '7'], ['1', '2', '8', '5', '3', '10'], ['2', '6', '4', '4', '0', '8']] }, 'Here `countLeftBehind(10)` should return 3. Precondition: `seats > 0`. The number of people leaving is never greater than the number on the bus.',
  '**Part B.** Write the method `getSign`, which returns `route` with every word shortened to its first **three** letters. Words with three letters or fewer stay as they are. Words are separated by exactly one space.', { table: [['route', 'getSign()'], ['`"Old Harbor Road"`', '`"Old Har Roa"`'], ['`"Airport"`', '`"Air"`'], ['`"St Anna Park"`', '`"St Ann Par"`']], ck: 'System.out.println(line(#).getSign());' }, 'Postcondition: `route` is unchanged.'],
  pre: `public class NightBus {
    private String route;
    private int[] off;
    private int[] on;
    public NightBus(String r, int[] a, int[] b) { route = r; off = a; on = b; }
    public int getStops() { return on.length; }
    public int getLeaving(int stop) { return off[stop]; }
    public int getWaiting(int stop) { return on[stop]; }
    public String peek() { return route; }
/*CODE*/
}
public static NightBus line(String s) { return new NightBus(s, new int[] {0}, new int[] {1}); }`,
  start: `// Part A
public int countLeftBehind(int seats)
{

}

// Part B
public String getSign()
{

}`,
  sol: `public int countLeftBehind(int seats) {
    int riding = 0;
    int left = 0;
    for (int i = 0; i < getStops(); i++) {
        riding -= getLeaving(i);
        riding += getWaiting(i);
        if (riding > seats) {
            left += riding - seats;
            riding = seats;
        }
    }
    return left;
}

public String getSign() {
    String[] words = route.split(" ");
    String sign = "";
    for (int i = 0; i < words.length; i++) {
        if (i > 0) {
            sign += " ";
        }
        if (words[i].length() > 3) {
            sign += words[i].substring(0, 3);
        } else {
            sign += words[i];
        }
    }
    return sign;
}`,
  tests: [['A: example from the text', 'NightBus b = new NightBus("X", new int[] {0, 2, 6}, new int[] {7, 8, 4}); System.out.println(b.countLeftBehind(10));'], ['A: enough seats', 'NightBus b = new NightBus("X", new int[] {0, 2, 6}, new int[] {7, 8, 4}); System.out.println(b.countLeftBehind(30));'], ['A: full at several stops', 'NightBus b = new NightBus("X", new int[] {0, 1, 0, 3}, new int[] {9, 4, 2, 5}); System.out.println(b.countLeftBehind(6));'], ['B: three words', 'System.out.println(line("Old Harbor Road").getSign());'], ['B: one word', 'System.out.println(line("Airport").getSign());'], ['B: short words', 'System.out.println(line("St Anna Park").getSign()); System.out.println(line("Go").getSign());'], ['B: no space at the end', 'System.out.println("[" + line("Lake Road to Rio").getSign() + "]");'], ['B: the route stays the same', 'NightBus b = line("Old Harbor Road"); b.getSign(); System.out.println(b.peek());']],
  rubric: [{ t: '**A1.** Calls `getLeaving` and `getWaiting` with a stop number', see: ['calls', 'getLeaving', 'getWaiting'] }, { t: '**A2.** Loops over all stops from 0 to `getStops() - 1`', by: ['A: example from the text'] }, { t: '**A3.** Compares the number of people with the seats (all seats or only the free ones)', by: ['A: example from the text'] }, { t: '**A4.** Subtracts the leaving people before checking the seats and returns the total left behind (algorithm)', by: ['A: example from the text', 'A: enough seats', 'A: full at several stops'] }, { t: '**B1.** Finds the words of `route`', by: ['B: three words'] }, { t: '**B2.** Takes three letters without going out of bounds', by: ['B: short words'] }, { t: '**B3.** Builds and returns the sign with single spaces, without changing `route` (algorithm)', by: ['B: three words', 'B: one word', 'B: short words', 'B: no space at the end', 'B: the route stays the same'] }],
  slips: ['Checking the seats before the leaving people are subtracted gives 5 instead of 3 at stop 1.', 'After the bus is full, the number of riders must be set back to `seats`.', '`substring(0, 3)` throws an exception for "St".', 'A space at the end of the sign costs the algorithm point.'],
  wrong: [['boards before leaving', `public int countLeftBehind(int seats) {
    int riding = 0;
    int left = 0;
    for (int i = 0; i < getStops(); i++) {
        riding += getWaiting(i);
        if (riding > seats) {
            left += riding - seats;
            riding = seats;
        }
        riding -= getLeaving(i);
    }
    return left;
}
public String getSign() {
    return route.substring(0, 3);
}`], ['changes the route', `public int countLeftBehind(int seats) {
    int riding = 0;
    int left = 0;
    for (int i = 0; i < getStops(); i++) {
        riding += getWaiting(i) - getLeaving(i);
        if (riding > seats) {
            left += riding - seats;
            riding = seats;
        }
    }
    return left;
}
public String getSign() {
    String[] words = route.split(" ");
    route = "";
    for (String w : words) {
        route += w.substring(0, Math.min(3, w.length())) + " ";
    }
    route = route.trim();
    return route;
}`]]
});
