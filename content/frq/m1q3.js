APCSA.frq('m1q3', {
  exam: 1, type: 3, title: 'CardTrader',
  b: ['The `Card` class stores how many copies of a trading card a person owns.', { code: `public class Card {
    /** Returns the name of the card */
    public String getName() { /* implementation not shown */ }

    /** Returns the number of copies; the number is at least 1 */
    public int getCopies() { /* implementation not shown */ }
}` }, 'The `CardTrader` class keeps two lists of cards, one for each of two friends.', { code: `public class CardTrader {
    private ArrayList<Card> mine;
    private ArrayList<Card> yours;

    /**
     * Returns a list of the names of all cards that I can offer,
     * as described below
     * Preconditions: No name appears more than once in mine.
     *                No name appears more than once in yours.
     *                The lists contain no null elements.
     * Postcondition: mine and yours are unchanged.
     */
    public ArrayList<String> getOffers() { /* to be implemented */ }
}` }, 'Write the `CardTrader` method `getOffers`. I can offer a card if `mine` contains **at least two** copies of it and the card does **not** appear in `yours` at all. The names are returned in the order in which the cards appear in `mine`. If there is nothing to offer, the returned list is empty.\n\nFor example, suppose the lists have the following contents.', { table: [['mine', 'Fox 3', 'Owl 1', 'Bear 2', 'Wolf 4', 'Lynx 2'], ['yours', 'Bear 1', 'Owl 2', 'Seal 1', '', '']] }, 'I have at least two copies of Fox, Bear, Wolf and Lynx, but Bear already appears in `yours`. The method should return `["Fox", "Wolf", "Lynx"]`.'],
  pre: `public class Card {
    private String name;
    private int copies;
    public Card(String n, int c) { name = new String(n); copies = c; }
    public String getName() { return name; }
    public int getCopies() { return copies; }
}
public class CardTrader {
    private ArrayList<Card> mine;
    private ArrayList<Card> yours;
    private ArrayList<Card> list(String s) { ArrayList<Card> l = new ArrayList<Card>(); if (s.length() > 0) { for (String p : s.split(" ")) { l.add(new Card(p.substring(1), Integer.parseInt(p.substring(0, 1)))); } } return l; }
    public CardTrader(String a, String b) { mine = list(a); yours = list(b); }
    public String sizes() { return mine.size() + " " + yours.size(); }
/*CODE*/
}`,
  start: `public ArrayList<String> getOffers()
{

}`,
  sol: `public ArrayList<String> getOffers() {
    ArrayList<String> offers = new ArrayList<String>();
    for (Card c : mine) {
        if (c.getCopies() >= 2) {
            boolean found = false;
            for (Card d : yours) {
                if (c.getName().equals(d.getName())) {
                    found = true;
                }
            }
            if (!found) {
                offers.add(c.getName());
            }
        }
    }
    return offers;
}`,
  tests: [['example from the text', 'System.out.println(new CardTrader("3Fox 1Owl 2Bear 4Wolf 2Lynx", "1Bear 2Owl 1Seal").getOffers());'], ['nothing to offer', 'System.out.println(new CardTrader("1Fox 2Owl", "2Owl 1Bear").getOffers());'], ['the friend has no cards', 'System.out.println(new CardTrader("2Fox 1Owl 3Bear", "").getOffers());'], ['match at the end of the list', 'System.out.println(new CardTrader("2Fox 2Owl", "1Bear 1Seal 1Owl").getOffers());'], ['lists unchanged', 'CardTrader t = new CardTrader("3Fox 2Bear", "1Bear 2Owl"); t.getOffers(); System.out.println(t.sizes());']],
  rubric: [{ t: '**1.** Creates an `ArrayList<String>`, adds names and returns it', by: ['the friend has no cards'] }, { t: '**2.** Visits the elements of both lists without leaving the bounds (stopping at a match is fine)', by: ['match at the end of the list'] }, { t: '**3.** Calls `getCopies` on a card and checks for at least two copies', by: ['the friend has no cards'] }, { t: '**4.** Compares two names with `equals` or `compareTo`, not with `==`', by: ['nothing to offer'] }, { t: '**5.** The list contains exactly the names that can be offered, each once, in the order of `mine` (algorithm)' }],
  slips: ['Adding the name inside the inner loop, in an `else`, adds it once for every card that does **not** match.', 'Declaring the flag outside the outer loop: after the first match it stays `true`.', 'Comparing `Card` objects instead of their names.'],
  wrong: [['adds in the inner else', `public ArrayList<String> getOffers() {
    ArrayList<String> offers = new ArrayList<String>();
    for (Card c : mine) {
        for (Card d : yours) {
            if (c.getCopies() >= 2 && !c.getName().equals(d.getName())) {
                offers.add(c.getName());
            }
        }
    }
    return offers;
}`]]
});
