APCSA.frq('m2q1', {
  exam: 1, type: 1, title: 'WeatherStation',
  b: ['The `WeatherStation` class represents a station that records the weather. You will write a constructor and a method of this class.', { code: `public class WeatherStation {
    private String name;       // to be initialized in part (a)
    private int longestDry;    // to be initialized in part (a)

    /**
     * Initializes name with stationName, and longestDry with the
     * greatest number of days in a row without rain,
     * as described in part (a)
     * Precondition: days >= 1
     */
    public WeatherStation(String stationName, int days) { /* part a */ }

    /**
     * Returns true if it rained at the given station on the given
     * day, and false otherwise. Days are numbered from 1.
     */
    public static boolean hadRain(String station, int day) { /* implementation not shown */ }

    /**
     * Returns the first letters of all words in name,
     * as described in part (b)
     * Preconditions: name contains at least one word.
     *                The words are separated by single spaces.
     *                There are no other spaces.
     * Postcondition: name is unchanged.
     */
    public String getInitials() { /* part b */ }

    /* There may be instance variables, constructors, and methods
       that are not shown. */
}` },
  '**Part A.** Write the `WeatherStation` constructor. It assigns `stationName` to `name`. It assigns to `longestDry` the greatest number of days in a row without rain at this station, from day 1 to day `days`, inclusive. If it rained every day, `longestDry` is 0.\n\nFor example, suppose it rained at the station "Harbor" on days 3, 4 and 9 only. After `new WeatherStation("Harbor", 12)`, the value of `longestDry` should be 4, for the days 5 to 8. After `new WeatherStation("Harbor", 7)` it should be 3, for the days 5 to 7.\n\nYou must use `hadRain` appropriately to receive full credit.',
  '**Part B.** Write the method `getInitials`. It returns a String made of the first letter of each word in `name`.', { table: [['name', 'getInitials()'], ['`"North Ridge Station"`', '`"NRS"`'], ['`"Harbor"`', '`"H"`'], ['`"Port of Call"`', '`"PoC"`']], ck: 'System.out.println(WeatherStation.named(#).getInitials());' }],
  pre: `public class WeatherStation {
    private String name;
    private int longestDry;
    private static String place;
    private static String log;
    private WeatherStation(int hidden, String n) { name = n; }
    public static WeatherStation named(String n) { return new WeatherStation(0, n); }
    public static void record(String station, String days) { place = station; log = days; }
    public static boolean hadRain(String station, int day) { return !station.equals(place) || day <= log.length() && log.substring(day - 1, day).equals("R"); }
    public int dry() { return longestDry; }
    public String called() { return name; }
/*CODE*/
}`,
  start: `// Part A
public WeatherStation(String stationName, int days)
{

}

// Part B
public String getInitials()
{

}`,
  sol: `public WeatherStation(String stationName, int days) {
    name = stationName;
    longestDry = 0;
    int dry = 0;
    for (int d = 1; d <= days; d++) {
        if (hadRain(stationName, d)) {
            dry = 0;
        } else {
            dry++;
            if (dry > longestDry) {
                longestDry = dry;
            }
        }
    }
}

public String getInitials() {
    String result = name.substring(0, 1);
    String rest = name;
    while (rest.indexOf(" ") >= 0) {
        rest = rest.substring(rest.indexOf(" ") + 1);
        result += rest.substring(0, 1);
    }
    return result;
}`,
  tests: [['A: example from the text', 'WeatherStation.record("Harbor", "--RR----R---"); System.out.println(new WeatherStation("Harbor", 12).dry());'], ['A: longest period at the end', 'WeatherStation.record("Harbor", "--RR----R---"); System.out.println(new WeatherStation("Harbor", 7).dry());'], ['A: rain every day but one', 'WeatherStation.record("Harbor", "RRRRR-RR"); System.out.println(new WeatherStation("Harbor", 5).dry()); System.out.println(new WeatherStation("Harbor", 8).dry());'], ['A: no rain, one day', 'WeatherStation.record("Peak", "------"); System.out.println(new WeatherStation("Peak", 5).dry()); System.out.println(new WeatherStation("Peak", 1).dry());'], ['A: the name is stored', 'WeatherStation.record("Peak", "-R-"); System.out.println(new WeatherStation("Peak", 3).called());'], ['B: three words', 'System.out.println(WeatherStation.named("North Ridge Station").getInitials());'], ['B: one word', 'System.out.println(WeatherStation.named("Harbor").getInitials());'], ['B: four words, called twice', 'WeatherStation w = WeatherStation.named("Old Mill Pond West"); System.out.println(w.getInitials() + " " + w.getInitials());'], ['B: capital letter inside a word', 'System.out.println(WeatherStation.named("Lake McCoy Park").getInitials());'], ['B: word with small letters', 'System.out.println(WeatherStation.named("Bay of Pines").getInitials());'], ['B: last word with one letter', 'System.out.println(WeatherStation.named("Harbor B").getInitials());']],
  rubric: [{ t: '**A1.** Calls `hadRain` with the name of the station and a day number', see: ['calls', 'hadRain'] }, { t: '**A2.** Loops over the days 1 to `days`, inclusive', by: ['A: no rain, one day'] }, { t: '**A3.** Finds the length of the dry periods, for example with a count that goes back to 0 when it rains', by: ['A: example from the text'] }, { t: '**A4.** Assigns the right values to **both** instance variables: `name`, and the greatest count to `longestDry` (algorithm)', by: ['A: example from the text', 'A: longest period at the end', 'A: rain every day but one', 'A: no rain, one day', 'A: the name is stored'] }, { t: '**B1.** Finds the beginning of every word', by: ['B: three words', 'B: capital letter inside a word'] }, { t: '**B2.** Takes single letters within bounds, for example with `substring`', by: ['B: one word', 'B: last word with one letter'] }, { t: '**B3.** Builds and returns the initials in order, without changing `name` (algorithm)', by: ['B: three words', 'B: one word', 'B: four words, called twice', 'B: capital letter inside a word', 'B: word with small letters', 'B: last word with one letter'] }],
  slips: ['`int longestDry = 0;` in the constructor creates a local variable. The instance variable stays 0.', 'Updating the maximum only when it rains misses a dry period at the end.', 'Starting the loop at day 0.', 'A constructor has no return type and returns nothing. It stores its results.', 'Forgetting the first word, or the last one.', 'Collecting all capital letters. "Port of Call" has a word with small letters.'],
  wrong: [['misses the end', `public WeatherStation(String stationName, int days) {
    name = stationName;
    int dry = 0;
    for (int d = 1; d <= days; d++) {
        if (hadRain(name, d)) {
            longestDry = Math.max(longestDry, dry);
            dry = 0;
        } else {
            dry++;
        }
    }
}
public String getInitials() {
    String[] w = name.split(" ");
    String s = "";
    for (String x : w) {
        s += x.substring(0, 1);
    }
    return s;
}`], ['local variables', `public WeatherStation(String stationName, int days) {
    String name = stationName;
    int longestDry = 0;
    int dry = 0;
    for (int d = 1; d <= days; d++) {
        if (hadRain(name, d)) {
            dry = 0;
        } else {
            dry++;
            longestDry = Math.max(longestDry, dry);
        }
    }
}
public String getInitials() {
    String s = name.substring(0, 1);
    for (int i = 1; i < name.length(); i++) {
        if (name.substring(i - 1, i).equals(" ")) {
            s += name.substring(i, i + 1);
        }
    }
    return s;
}`], ['shortens the instance variable', `public WeatherStation(String stationName, int days) {
    name = stationName;
    int dry = 0;
    for (int d = 1; d <= days; d++) {
        if (hadRain(name, d)) {
            dry = 0;
        } else {
            dry++;
            longestDry = Math.max(longestDry, dry);
        }
    }
}
public String getInitials() {
    String s = name.substring(0, 1);
    while (name.indexOf(" ") >= 0) {
        name = name.substring(name.indexOf(" ") + 1);
        s += name.substring(0, 1);
    }
    return s;
}`], ['collects capital letters', `public WeatherStation(String stationName, int days) {
    name = stationName;
    int day = 1;
    while (day <= days) {
        int start = day;
        while (day <= days && !hadRain(stationName, day)) {
            day++;
        }
        longestDry = Math.max(longestDry, day - start);
        day++;
    }
}
public String getInitials() {
    String s = "";
    for (int i = 0; i < name.length(); i++) {
        String c = name.substring(i, i + 1);
        if ("ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(c) >= 0) {
            s += c;
        }
    }
    return s;
}`], ['misses a last word with one letter', `public WeatherStation(String stationName, int days) {
    name = stationName;
    for (int start = 1; start <= days; start++) {
        int day = start;
        while (!hadRain(stationName, day) && day <= days) {
            day++;
        }
        if (day - start > longestDry) {
            longestDry = day - start;
        }
    }
}
public String getInitials() {
    String s = name.substring(0, 1);
    for (int i = 0; i < name.length() - 2; i++) {
        if (name.substring(i, i + 1).equals(" ")) {
            s += name.substring(i + 1, i + 2);
        }
    }
    return s;
}`]]
});
