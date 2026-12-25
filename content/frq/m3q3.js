APCSA.frq('m3q3', {
  exam: 1, type: 3, title: 'DanceClass',
  b: ['The `Dancer` class stores information about one dancer. The `Pair` class represents two dancers who dance together.', { code: `public class Dancer {
    /** Returns the height of the dancer in centimeters */
    public int getHeight() { /* implementation not shown */ }
}

public class Pair {
    /** Creates a pair of two dancers */
    public Pair(Dancer first, Dancer second) { /* implementation not shown */ }
}` }, 'The `DanceClass` class keeps a list of dancers.', { code: `public class DanceClass {
    private ArrayList<Dancer> dancers;

    /**
     * Forms pairs of neighbors and returns them, as described below
     * Preconditions: dancers contains no null elements.
     *                maxDiff >= 0
     * Postcondition: dancers is unchanged.
     */
    public ArrayList<Pair> formPairs(int maxDiff) { /* to be implemented */ }
}` }, 'Write the `DanceClass` method `formPairs`. It goes through `dancers` from the beginning and looks at two neighbors at a time.\n- If their heights differ by at most `maxDiff`, they form a pair. The dancer who comes first in the list is the first dancer of the pair. The search goes on with the two dancers **after** this pair.\n- Otherwise the first of the two stays without a partner, and the search goes on with the second one and the next dancer.\n\nEvery dancer is in at most one pair. The method returns the pairs in the order in which they were formed.\n\nFor example, suppose `dancers` contains dancers with these heights and `formPairs(5)` is called.', { table: [['Index', '0', '1', '2', '3', '4', '5', '6'], ['Height', '160', '170', '168', '171', '180', '178', '175']] }, '160 and 170 differ by 10, so the dancer at index 0 has no partner. 170 and 168 form a pair. 171 and 180 differ by 9. 180 and 178 form a pair. The dancer at index 6 is left over. The returned list contains two pairs.'],
  pre: `public class Dancer {
    private int height;
    public Dancer(int h) { height = h; }
    public int getHeight() { return height; }
}
public class Pair {
    private Dancer a;
    private Dancer b;
    public Pair(Dancer first, Dancer second) { a = first; b = second; }
    public String toString() { return a.getHeight() + "+" + b.getHeight(); }
}
public class DanceClass {
    private ArrayList<Dancer> dancers;
    public DanceClass(int[] h) { dancers = new ArrayList<Dancer>(); for (int x : h) { dancers.add(new Dancer(x)); } }
    public int size() { return dancers.size(); }
/*CODE*/
}`,
  start: `public ArrayList<Pair> formPairs(int maxDiff)
{

}`,
  sol: `public ArrayList<Pair> formPairs(int maxDiff) {
    ArrayList<Pair> pairs = new ArrayList<Pair>();
    int i = 0;
    while (i < dancers.size() - 1) {
        Dancer a = dancers.get(i);
        Dancer b = dancers.get(i + 1);
        if (Math.abs(a.getHeight() - b.getHeight()) <= maxDiff) {
            pairs.add(new Pair(a, b));
            i += 2;
        } else {
            i++;
        }
    }
    return pairs;
}`,
  tests: [['example from the text', 'System.out.println(new DanceClass(new int[] {160, 170, 168, 171, 180, 178, 175}).formPairs(5));'], ['everybody fits', 'System.out.println(new DanceClass(new int[] {150, 151, 152, 153}).formPairs(3));'], ['nobody fits', 'System.out.println(new DanceClass(new int[] {150, 170, 150, 170}).formPairs(10));'], ['exactly the greatest difference', 'System.out.println(new DanceClass(new int[] {150, 155, 160}).formPairs(5));'], ['one dancer or none', 'System.out.println(new DanceClass(new int[] {150}).formPairs(5)); System.out.println(new DanceClass(new int[] {}).formPairs(5));'], ['list unchanged', 'DanceClass d = new DanceClass(new int[] {150, 151, 152}); d.formPairs(5); System.out.println(d.size());']],
  rubric: [{ t: '**1.** Creates and returns an `ArrayList<Pair>`', by: ['nobody fits'] }, { t: '**2.** Visits neighboring dancers, for example `get(i)` and `get(i + 1)`, without leaving the bounds', by: ['one dancer or none', 'nobody fits'] }, { t: '**3.** Compares the difference of the heights in both directions with `maxDiff`', by: ['exactly the greatest difference', 'nobody fits'] }, { t: '**4.** Creates pairs with `new Pair(..., ...)`, the earlier dancer first, and adds them', by: ['exactly the greatest difference'] }, { t: '**5.** Uses every dancer at most once and leaves the list unchanged (algorithm)' }],
  slips: ['A loop that moves on by only 1 after a pair uses a dancer twice.', 'Always moving by 2 misses pairs after a dancer without a partner.', '`pairs.add(a, b)` does not create a `Pair`.', 'Forgetting `Math.abs`.'],
  wrong: [['dancers used twice', `public ArrayList<Pair> formPairs(int maxDiff) {
    ArrayList<Pair> pairs = new ArrayList<Pair>();
    for (int i = 0; i < dancers.size() - 1; i++) {
        if (Math.abs(dancers.get(i).getHeight() - dancers.get(i + 1).getHeight()) <= maxDiff) {
            pairs.add(new Pair(dancers.get(i), dancers.get(i + 1)));
        }
    }
    return pairs;
}`], ['no absolute value', `public ArrayList<Pair> formPairs(int maxDiff) {
    ArrayList<Pair> pairs = new ArrayList<Pair>();
    int i = 0;
    while (i < dancers.size() - 1) {
        if (dancers.get(i).getHeight() - dancers.get(i + 1).getHeight() <= maxDiff) {
            pairs.add(new Pair(dancers.get(i), dancers.get(i + 1)));
            i++;
        }
        i++;
    }
    return pairs;
}`]]
});
