APCSA.frq('m4q1', {
  exam: 1, type: 1, title: 'Trail',
  b: ['The `Trail` class represents a hiking trail with markers at equal distances. You will write a constructor and a method of this class.', { code: `public class Trail {
    private String name;     // to be initialized in part (a)
    private int climb;       // to be initialized in part (a)
    private int steepest;    // to be initialized in part (a)

    /**
     * Initializes all three instance variables,
     * as described in part (a)
     * Precondition: The trail has at least two markers.
     */
    public Trail(String trailName) { /* part a */ }

    /** Returns the number of markers on the given trail */
    public static int getMarkers(String trail) { /* implementation not shown */ }

    /**
     * Returns the height at the given marker of the given trail,
     * in meters. Markers are numbered from 0.
     */
    public static int getHeight(String trail, int marker) { /* implementation not shown */ }

    /**
     * Returns name without its vowels, as described in part (b)
     * Postcondition: name is unchanged.
     */
    public String getCode() { /* part b */ }

    /* There may be instance variables, constructors, and methods
       that are not shown. */
}` },
  '**Part A.** Write the `Trail` constructor. It initializes the three instance variables:\n- `name` gets the value of `trailName`.\n- `climb` gets the total climb in meters. This is the sum of all height differences between neighboring markers where the trail goes **up**.\n- `steepest` gets the greatest change of height between two neighboring markers, up **or** down. It is never negative.\n\nFor example, suppose the heights at the markers of the trail "Eagle Peak" are 200, 230, 215, 260 and 250. After `new Trail("Eagle Peak")`, the value of `climb` should be 75, because the trail goes up by 30 and by 45. The value of `steepest` should be 45.\n\nYou must use `getMarkers` and `getHeight` appropriately to receive full credit.',
  '**Part B.** Write the method `getCode`. It returns `name` without vowels. The vowels are a, e, i, o and u, in lowercase and in uppercase. All other characters stay, including spaces.', { table: [['name', 'getCode()'], ['`"Eagle Peak"`', '`"gl Pk"`'], ['`"Old Mill"`', '`"ld Mll"`'], ['`"Sky"`', '`"Sky"`']], ck: 'System.out.println(Trail.named(#).getCode());' }],
  pre: `public class Trail {
    private String name;
    private int climb;
    private int steepest;
    private static String place;
    private static int[] map;
    private Trail(int hidden, String n) { name = n; }
    public static Trail named(String n) { return new Trail(0, n); }
    public static void record(String trail, int[] heights) { place = trail; map = heights; }
    public static int getMarkers(String trail) { return trail.equals(place) ? map.length : 0; }
    public static int getHeight(String trail, int marker) { return trail.equals(place) ? map[marker] : 0; }
    public String show() { return "climb " + climb + ", steepest " + steepest; }
    public String called() { return name; }
/*CODE*/
}`,
  start: `// Part A
public Trail(String trailName)
{

}

// Part B
public String getCode()
{

}`,
  sol: `public Trail(String trailName) {
    name = trailName;
    climb = 0;
    steepest = 0;
    for (int i = 1; i < getMarkers(trailName); i++) {
        int change = getHeight(trailName, i) - getHeight(trailName, i - 1);
        if (change > 0) {
            climb += change;
        }
        if (Math.abs(change) > steepest) {
            steepest = Math.abs(change);
        }
    }
}

public String getCode() {
    String code = "";
    for (int i = 0; i < name.length(); i++) {
        String c = name.substring(i, i + 1);
        if ("aeiouAEIOU".indexOf(c) == -1) {
            code += c;
        }
    }
    return code;
}`,
  tests: [['A: example from the text', 'Trail.record("Eagle Peak", new int[] {200, 230, 215, 260, 250}); System.out.println(new Trail("Eagle Peak").show());'], ['A: only up', 'Trail.record("Hill", new int[] {10, 30, 40}); System.out.println(new Trail("Hill").show());'], ['A: steepest on the way down', 'Trail.record("Hill", new int[] {500, 410, 420}); System.out.println(new Trail("Hill").show());'], ['A: largest change at the last marker', 'Trail.record("Hill", new int[] {1, 2, 3, 99}); System.out.println(new Trail("Hill").show());'], ['A: only down', 'Trail.record("Hill", new int[] {90, 60, 50}); System.out.println(new Trail("Hill").show());'], ['A: flat trail', 'Trail.record("Lake", new int[] {80, 80, 80}); Trail t = new Trail("Lake"); System.out.println(t.called() + " " + t.show());'], ['A: the name is stored', 'Trail.record("Hill", new int[] {1, 2}); System.out.println(new Trail("Hill").called());'], ['B: vowels at the start and inside', 'System.out.println(Trail.named("Eagle Peak").getCode());'], ['B: vowels next to each other', 'System.out.println(Trail.named("Old Mill").getCode()); System.out.println(Trail.named("Queue Road").getCode());'], ['B: no vowels, called twice', 'Trail t = Trail.named("Sky"); System.out.println(t.getCode()); Trail u = Trail.named("Ibex"); System.out.println(u.getCode() + " " + u.getCode());'], ['B: capital vowels', 'System.out.println(Trail.named("Up Area").getCode());'], ['B: digits and signs stay', 'System.out.println(Trail.named("Route 7-B").getCode());'], ['B: the name stays the same', 'Trail t = Trail.named("Eagle Peak"); t.getCode(); System.out.println(t.called());']],
  rubric: [{ t: '**A1.** Calls `getHeight` with the name of the trail and the number of a marker', see: ['calls', 'getHeight'] }, { t: '**A2.** Visits all pairs of neighboring markers within bounds, using `getMarkers`', by: ['A: only up'] }, { t: '**A3.** Finds the greatest change, up or down', by: ['A: steepest on the way down', 'A: only down'] }, { t: '**A4.** Adds only the climbs and assigns the right values to **all three** instance variables (algorithm)', by: ['A: example from the text', 'A: only up', 'A: steepest on the way down', 'A: largest change at the last marker', 'A: only down', 'A: flat trail', 'A: the name is stored'] }, { t: '**B1.** Visits every character of `name` within bounds', by: ['B: no vowels, called twice'] }, { t: '**B2.** Tests a character against all vowels in both cases', by: ['B: vowels at the start and inside', 'B: capital vowels'] }, { t: '**B3.** Builds and returns the new String without changing `name` (algorithm)', by: ['B: vowels at the start and inside', 'B: vowels next to each other', 'B: no vowels, called twice', 'B: capital vowels', 'B: digits and signs stay', 'B: the name stays the same'] }],
  slips: ['`int climb = 0;` in the constructor creates a local variable. The instance variable stays 0.', 'Adding `Math.abs(change)` counts the way down as a climb.', 'Forgetting `Math.abs` for `steepest` misses the steep ways down.', '`getHeight(trailName, i + 1)` leaves the bounds if the loop runs to the last marker.', 'Forgetting uppercase vowels.', '`indexOf(c) > 0` misses the first vowel of the list. `indexOf` returns 0 for it.', 'Cutting the vowels out of `name` itself. The instance variable must not change.'],
  wrong: [['counts the way down', `public Trail(String trailName) {
    name = trailName;
    for (int i = 1; i < getMarkers(name); i++) {
        int change = Math.abs(getHeight(name, i) - getHeight(name, i - 1));
        climb += change;
        steepest = Math.max(steepest, change);
    }
}
public String getCode() {
    return name;
}`], ['local variables', `public Trail(String trailName) {
    String name = trailName;
    int climb = 0;
    int steepest = 0;
    for (int i = 1; i < getMarkers(name); i++) {
        int change = getHeight(name, i) - getHeight(name, i - 1);
        if (change > 0) {
            climb += change;
        }
        steepest = Math.max(steepest, Math.abs(change));
    }
}
public String getCode() {
    String s = "";
    for (int i = 0; i < name.length(); i++) {
        String c = name.substring(i, i + 1);
        if (!(c.equals("a") || c.equals("e") || c.equals("i") || c.equals("o") || c.equals("u"))) {
            s += c;
        }
    }
    return s;
}`], ['steepest only up', `public Trail(String trailName) {
    name = trailName;
    for (int i = 0; i < getMarkers(name) - 1; i++) {
        int change = getHeight(name, i + 1) - getHeight(name, i);
        if (change > 0) {
            climb += change;
        }
        if (change > steepest) {
            steepest = change;
        }
    }
}
public String getCode() {
    String s = name;
    String v = "aeiouAEIOU";
    for (int k = 0; k < v.length(); k++) {
        String x = v.substring(k, k + 1);
        while (s.indexOf(x) >= 0) {
            s = s.substring(0, s.indexOf(x)) + s.substring(s.indexOf(x) + 1);
        }
    }
    return s;
}`], ['changes the instance variable', `public Trail(String trailName) {
    name = trailName;
    steepest = 1;
    for (int i = 0; i < getMarkers(name) - 1; i++) {
        int change = getHeight(name, i + 1) - getHeight(name, i);
        climb += Math.max(change, 0);
        steepest = Math.max(steepest, Math.abs(change));
    }
}
public String getCode() {
    int i = 0;
    while (i < name.length()) {
        if ("aeiouAEIOU".indexOf(name.substring(i, i + 1)) >= 0) {
            name = name.substring(0, i) + name.substring(i + 1);
        } else {
            i++;
        }
    }
    return name;
}`], ['misses the first vowel of the list', `public Trail(String trailName) {
    name = trailName;
    for (int i = 0; i < getMarkers(name) - 1; i++) {
        int change = getHeight(name, i + 1) - getHeight(name, i);
        climb += Math.max(change, 0);
        steepest = Math.max(steepest, Math.abs(change));
    }
}
public String getCode() {
    String s = "";
    for (int i = 0; i < name.length(); i++) {
        String c = name.substring(i, i + 1);
        if (!("AEIOUaeiou".indexOf(c) > 0)) {
            s += c;
        }
    }
    return s;
}`]]
});
