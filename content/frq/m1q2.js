APCSA.frq('m1q2', {
  exam: 1, type: 2, title: 'PunchCard',
  b: ['The `PunchCard` class, which you will write, represents a customer card of a smoothie bar. For a certain number of paid drinks, the customer gets one drink for free.\n\nA `PunchCard` object is created with an `int` parameter, the number of paid drinks that are needed for one free drink. This number is at least 2. A new card has no punches.\n\nThe `PunchCard` class contains the method `buy`. It has an `int` parameter, the number of drinks that the customer pays for. This number is at least 1. Each paid drink adds one punch to the card. Whenever the needed number of punches is reached, the customer earns a free drink, and those punches are used up. All other punches stay on the card for the next purchase. The method returns the number of free drinks earned **by this purchase**.\n\nThe following table shows a sample sequence. The statements appear in a class other than `PunchCard`.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`PunchCard c = new PunchCard(5);`', '', 'Five paid drinks for one free drink. The card has no punches.'], ['`c.buy(3);`', '`0`', 'The card has 3 punches.'], ['`c.buy(4);`', '`1`', '7 punches: one free drink, 2 punches stay.'], ['`c.buy(13);`', '`3`', '15 punches: three free drinks, no punches stay.'], ['`c.buy(2);`', '`0`', 'The card has 2 punches.'], ['`PunchCard d = new PunchCard(2);`', '', 'A second card with its own rule.'], ['`d.buy(1);`', '`0`', 'This card has 1 punch.'], ['`c.buy(3);`', '`1`', 'The first card had 2 punches. Now it has 5: one free drink.']] },
  'Write the complete `PunchCard` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class PunchCard {
    private int needed;
    private int punches;

    public PunchCard(int n) {
        needed = n;
        punches = 0;
    }

    public int buy(int drinks) {
        punches += drinks;
        int free = punches / needed;
        punches = punches % needed;
        return free;
    }
}`,
  tests: [['not enough punches yet', 'PunchCard c = new PunchCard(5); System.out.println(c.buy(3)); System.out.println(c.buy(1));'], ['one free drink, the rest stays', 'PunchCard c = new PunchCard(5); c.buy(3); System.out.println(c.buy(4)); System.out.println(c.buy(3));'], ['several free drinks', 'PunchCard c = new PunchCard(5); c.buy(2); System.out.println(c.buy(13)); System.out.println(c.buy(4)); System.out.println(c.buy(1));'], ['only this purchase counts', 'PunchCard c = new PunchCard(3); System.out.println(c.buy(3) + " " + c.buy(3) + " " + c.buy(1) + " " + c.buy(2));'], ['two cards', 'PunchCard c = new PunchCard(5); PunchCard d = new PunchCard(2); c.buy(4); System.out.println(d.buy(1) + " " + c.buy(1) + " " + d.buy(1));']],
  rubric: [{ t: '**1.** Class header `public class PunchCard` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables, for example the needed number and the punches on the card', see: ['fields'] }, { t: '**3.** Constructor header `public PunchCard(int ...)` without a return type (a missing `public` costs nothing here)', see: ['ctor'] }, { t: '**4.** The constructor stores the parameter in an instance variable, and the card starts without punches', by: ['only this purchase counts'] }, { t: '**5.** Method header `public int buy(int ...)`', see: ['method', 'buy'] }, { t: '**6.** Adds the paid drinks, counts the free drinks of this purchase and keeps what the next purchase needs, for example the remaining punches, in every case (algorithm)' }, { t: '**7.** Returns the computed number of free drinks from within the method, without printing it', by: ['not enough punches yet', 'only this purchase counts'] }],
  slips: ['An `if` with `punches -= needed` gives at most one free drink. Use a loop, or `/` and `%`.', 'Adding all drinks at once and then setting `punches` to 0 loses the punches that are left over.', 'Returning all free drinks ever earned instead of those of this purchase.', '`int needed = n;` in the constructor creates a local variable. The instance variable stays 0.'],
  wrong: [['at most one free drink', `public class PunchCard {
    private int needed;
    private int punches;
    public PunchCard(int n) { needed = n; }
    public int buy(int d) { punches += d; if (punches >= needed) { punches -= needed; return 1; } return 0; }
}`], ['the rest is lost', `public class PunchCard {
    private int needed;
    private int punches;
    public PunchCard(int n) { needed = n; }
    public int buy(int d) { punches += d; int free = punches / needed; if (free > 0) { punches = 0; } return free; }
}`], ['all free drinks so far', `public class PunchCard {
    private int needed;
    private int punches;
    public PunchCard(int n) { needed = n; }
    public int buy(int d) { punches += d; return punches / needed; }
}`], ['static punches', `public class PunchCard {
    private int needed;
    private static int punches;
    public PunchCard(int n) { needed = n; punches = 0; }
    public int buy(int d) { punches += d; int free = punches / needed; punches %= needed; return free; }
}`]]
});
