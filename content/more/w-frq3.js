(function () {
const TRIP = `class Trip {
    private String place;
    private double km;
    private int riders;
    public Trip(String p, double k, int r) { place = p; km = k; riders = r; }
    public String getPlace() { return place; }
    public double getKm() { return km; }
    public int getRiders() { return riders; }
}`;
const MK = 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Lake", 12.5, 3)); t.add(new Trip("Zoo", 4.0, 1)); t.add(new Trip(new String("Lake"), 11.0, 2)); t.add(new Trip("Hill", 20.0, 2)); ';
APCSA.lesson('w-frq3', {
  topic: 'FRQ 3', title: 'Question 3: one question about a list', mins: 65,
  goal: 'Recognize which of four patterns the question wants, and write it for an `ArrayList` of objects in 20 minutes.',
  art: { code: `for (Trip t : trips) {
    if (t.getKm() > 10) {
        ...
    }
}`, frag: 1, cap: 'five points hide in here' },
  recap: ['Name the four patterns.', 'How do you compare two objects of the same list, and where does the second loop start?', 'Which two lines belong to every method that returns a new list?', 'Why must you not remove elements if the question asks you to return something?'],
  home: 'Do the FRQ "Study group" in the FRQ lab. Decide on the pattern before you touch the keyboard.',
  scenes: [
    { b: ['Question 3 is short: **one method, 5 points**. You get a list of objects, and the method answers one question about it.\n\nThe hard part is not typing. It is seeing which pattern is hiding in the text.'] },

    { h: 'Where the points are', b: [
      { table: [['Point', 'What readers look for'], ['1', 'a loop that looks at every element that matters'], ['2', 'the element is taken from the list and its methods are called: `trips.get(i).getKm()`'], ['3', 'the right condition'], ['4', 'the result is started, updated or filled correctly'], ['5', 'everything together returns the right answer and leaves the list as it was']] },
      { exam: 'In 2025, the point for filling the result list was earned only 19 percent of the time, and the point for **not comparing an element with itself** only 12 percent. Both are small habits. Today you make them yours.' }] },

    { h: 'Four patterns', b: [
      { table: [['Pattern', 'The text says', 'Before the loop'], ['Count or sum', '"the total", "how many", "the average"', '`double sum = 0;`'], ['Best so far', '"the longest", "the first with the most"', '`Trip best = trips.get(0);`'], ['Collect', '"returns a list of all …"', '`new ArrayList<…>()`'], ['Compare', '"two different …", "the next …"', 'nothing (inside the loop: a second loop or `i + 1`)']] },
      { sort: ['Count or sum', 'Best so far', 'Collect', 'Compare'], q: 'Which pattern does each question need?', items: [['How many trips had more than 2 riders?', 0], ['Return the places of all trips over 10 km.', 2], ['Return `true` if two trips went to the same place.', 3], ['Return the trip with the most riders.', 1], ['Return the average distance.', 0], ['Return `true` if some trip was longer than the one directly before it.', 3, 'Each trip is compared with its neighbor.']], why: 'Find the pattern first. It tells you what to write before the loop, inside it, and after it.' }] },

    { h: 'Best so far', b: [
      { bug: `public static String farthest(ArrayList<Trip> trips) {
    double max = 0;
    String place = "";
    for (Trip t : trips) {
        if (t.getKm() > max) {
            place = t.getPlace();
        }
    }
    return place;
}`, pre: TRIP, line: 6, q: 'It returns the place of the **last** trip over 0 km. One line needs a partner next to it.', why: 'The place is saved, but `max` is not. After this line, `max = t.getKm();` is missing, so every trip looks like a new record.', clue: 'Which variable never changes?', not: { 2: '0 is a safe start here, because every distance is positive. What happens to `max` later?' } },
      'Keeping the whole **object** needs only one variable, and nothing can be forgotten:',
      { code: `public static String farthest(ArrayList<Trip> trips) {
    Trip best = trips.get(0);
    for (Trip t : trips) {
        if (t.getKm() > best.getKm()) {
            best = t;
        }
    }
    return best.getPlace();
}`, pre: TRIP }] },

    { h: 'Collect', b: [
      { order: ['ArrayList<String> result = new ArrayList<String>();', 'for (Trip t : trips) {', 'if (t.getKm() >= min) {', 'result.add(t.getPlace());', '}', '}', 'return result;'], extra: ['trips.remove(t);', 'ArrayList<String> result = trips;', 'return trips;'], frag: 1, q: 'Return the places of all trips with at least `min` kilometers. Three lines are traps.', why: 'Create a new list, fill it, return it. The old list stays as it was.' },
      { trap: '`result.add(t)` puts a `Trip` into a list of Strings. Look at the return type in the header, and add exactly this type.' }] },

    { h: 'Compare: never with yourself', b: [
      { step: `ArrayList<String> p = new ArrayList<String>();
p.add("Lake");
p.add("Zoo");
p.add("Lake");
int pairs = 0;
for (int i = 0; i < p.size(); i++) {
    for (int j = i + 1; j < p.size(); j++) {
        if (p.get(i).equals(p.get(j))) {
            pairs++;
        }
    }
}
System.out.println(pairs);`, q: 'Watch `j`. It always starts one place **after** `i`.', quiz: [{ line: 8, cond: 1, hit: 2, q: 'Now `i` is 0 and `j` is 2. Is the condition true?' }, { line: 13, out: 1 }] },
      { key: 'With `j = i + 1`, every pair is looked at exactly once, and no element meets itself. Starting at 0 finds every element equal to itself.' }] },

    { h: 'Write three answers', b: [
      { run: `${TRIP}

// 1. Returns the average number of kilometers of all trips
//    with at least minRiders riders, or 0 if there are none.
public static double averageKm(ArrayList<Trip> trips, int minRiders) {

}

// 2. Returns a list with the places of all trips that were
//    longer than the trip directly before them.
public static ArrayList<String> longerThanBefore(ArrayList<Trip> trips) {

}

// 3. Returns true if two different trips went to the same place.
public static boolean samePlace(ArrayList<Trip> trips) {

}`, q: 'One for each hard pattern. Run after each one.', tests: [['1. at least 2 riders', MK + 'System.out.println(averageKm(t, 2));'], ['1. nobody', MK + 'System.out.println(averageKm(t, 9));'], ['2. longer than before', MK + 'System.out.println(longerThanBefore(t) + " " + t.size());'], ['2. the second trip is longer', 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Zoo", 3, 1)); t.add(new Trip("Lake", 8, 1)); System.out.println(longerThanBefore(t));'], ['2. only one trip', 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Zoo", 3, 1)); System.out.println(longerThanBefore(t));'], ['2. equal lengths do not count', 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Zoo", 3, 1)); t.add(new Trip("Lake", 3, 1)); System.out.println(longerThanBefore(t));'], ['3. two trips to the lake', MK + 'System.out.println(samePlace(t));'], ['3. twice in a row', 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Hill", 5, 1)); t.add(new Trip("Zoo", 3, 1)); t.add(new Trip(new String("Zoo"), 8, 1)); System.out.println(samePlace(t));'], ['3. all different', 'ArrayList<Trip> t = new ArrayList<Trip>(); t.add(new Trip("Zoo", 3, 1)); t.add(new Trip("Lake", 3, 1)); System.out.println(samePlace(t));']], hint: ['1: sum **and** count inside the `if`. Test for 0 before you divide.', '2: start the loop at 1 and compare with `get(i - 1)`.', '3: two loops, `j = i + 1`, and `equals`.'],
        sol: `${TRIP}

// 1. Returns the average number of kilometers of all trips
//    with at least minRiders riders, or 0 if there are none.
public static double averageKm(ArrayList<Trip> trips, int minRiders) {
    double sum = 0;
    int count = 0;
    for (Trip t : trips) {
        if (t.getRiders() >= minRiders) {
            sum += t.getKm();
            count++;
        }
    }
    if (count == 0) {
        return 0;
    }
    return sum / count;
}

// 2. Returns a list with the places of all trips that were
//    longer than the trip directly before them.
public static ArrayList<String> longerThanBefore(ArrayList<Trip> trips) {
    ArrayList<String> result = new ArrayList<String>();
    for (int i = 1; i < trips.size(); i++) {
        if (trips.get(i).getKm() > trips.get(i - 1).getKm()) {
            result.add(trips.get(i).getPlace());
        }
    }
    return result;
}

// 3. Returns true if two different trips went to the same place.
public static boolean samePlace(ArrayList<Trip> trips) {
    for (int i = 0; i < trips.size(); i++) {
        for (int j = i + 1; j < trips.size(); j++) {
            if (trips.get(i).getPlace().equals(trips.get(j).getPlace())) {
                return true;
            }
        }
    }
    return false;
}` }] },

    { h: 'Your 20 minutes', b: [
      { table: [['Minutes', 'What to do'], ['0 to 5', 'Read. Name the pattern. Underline the return type.'], ['5 to 14', 'Write: before the loop, the loop, after the loop.'], ['14 to 20', 'Trace the example. Then test in your head: empty result, first element, last element.']] },
      { key: 'This is the shortest question. If you finish early, take the minutes to question 4.' }] }
  ]
});
})();
