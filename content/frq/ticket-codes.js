APCSA.frq('ticket-codes', {
  type: 1, title: 'Ticket codes', about: 'Sell until enough winners are found, then shorten a code',
  b: ['The `TicketRoll` class represents a roll of numbered raffle tickets for a school fair.', { code: `public class TicketRoll {
    private String code;    // for example "SPRING-2027-A"

    public TicketRoll(String c) { code = c; }

    /** Returns true if the ticket with the number num wins a prize */
    public static boolean isWinner(int num) { /* implementation not shown */ }

    /** To be implemented in part (a) */
    public int lastTicketSold(int first, int wins) { /* part a */ }

    /** To be implemented in part (b) */
    public String getShortCode() { /* part b */ }
}` },
  '**Part A.** Tickets are sold in order, starting with the number `first`. Selling stops as soon as `wins` winning tickets have been sold. Write the method `lastTicketSold`, which returns the number of the last ticket sold.\n\nFor example, if the winning numbers are 3, 7, 13, 14 and 21, then `lastTicketSold(5, 2)` should return 13, because 7 and 13 are the first two winners from number 5 on.\n\nPrecondition: `wins > 0`. At least `wins` tickets from number `first` on win a prize. You must use `isWinner` appropriately to receive full credit.',
  '**Part B.** The method `getShortCode` returns the part of `code` before the **first** hyphen, a hyphen, and the part after the **last** hyphen. If `code` contains no hyphen, `code` is returned unchanged.', { table: [['code', 'getShortCode()'], ['`"SPRING-2027-A"`', '`"SPRING-A"`'], ['`"FAIR-3-B-17"`', '`"FAIR-17"`'], ['`"GOLD-5"`', '`"GOLD-5"`'], ['`"DAY"`', '`"DAY"`']], ck: 'System.out.println(new TicketRoll(#).getShortCode());' }, 'Precondition: `code` does not begin or end with a hyphen. Postcondition: `code` is unchanged.'],
  pre: `public class TicketRoll {
    private String code;
    public TicketRoll(String c) { code = c; }
    public static boolean isWinner(int num) { return num % 7 == 0 || num % 10 == 3; }
    public String peek() { return code; }
/*CODE*/
}`,
  start: `// Part A
public int lastTicketSold(int first, int wins)
{

}

// Part B
public String getShortCode()
{

}`,
  sol: `public int lastTicketSold(int first, int wins) {
    int num = first - 1;
    int found = 0;
    while (found < wins) {
        num++;
        if (isWinner(num)) {
            found++;
        }
    }
    return num;
}

public String getShortCode() {
    int i = code.indexOf("-");
    if (i == -1) {
        return code;
    }
    String rest = code;
    while (rest.indexOf("-") >= 0) {
        rest = rest.substring(rest.indexOf("-") + 1);
    }
    return code.substring(0, i) + "-" + rest;
}`,
  tests: [['A: example from the text', 'TicketRoll t = new TicketRoll("X"); System.out.println(t.lastTicketSold(5, 2));'], ['A: the first ticket wins', 'TicketRoll t = new TicketRoll("X"); System.out.println(t.lastTicketSold(7, 1));'], ['A: many winners', 'TicketRoll t = new TicketRoll("X"); System.out.println(t.lastTicketSold(1, 9));'], ['B: several hyphens', 'System.out.println(new TicketRoll("SPRING-2027-A").getShortCode()); System.out.println(new TicketRoll("FAIR-3-B-17").getShortCode());'], ['B: one hyphen or none', 'System.out.println(new TicketRoll("GOLD-5").getShortCode()); System.out.println(new TicketRoll("DAY").getShortCode());'], ['B: code stays unchanged', 'TicketRoll t = new TicketRoll("A-B-C"); t.getShortCode(); System.out.println(t.peek());']],
  rubric: [{ t: '**A1.** Calls `isWinner` with a ticket number', see: ['calls', 'isWinner'] }, { t: '**A2.** Loops until enough winners are found', by: ['A: example from the text'] }, { t: '**A3.** Counts a ticket only if it wins', by: ['A: example from the text'] }, { t: '**A4.** Returns the number of the last ticket sold, starting at `first` (algorithm)', by: ['A: example from the text', 'A: the first ticket wins', 'A: many winners'] }, { t: '**B1.** Finds where the hyphens are (`indexOf`, `split`, or a loop over single characters) and handles a code without one', by: ['B: one hyphen or none'] }, { t: '**B2.** Takes the part before the first hyphen and the part after the last one, within bounds', by: ['B: several hyphens'] }, { t: '**B3.** Builds and returns the right String without changing `code` (algorithm)', by: ['B: several hyphens', 'B: one hyphen or none', 'B: code stays unchanged'] }],
  slips: ['The loop ends one step late, and `num` is one too large.', '`indexOf` finds only the **first** hyphen. For the last one you need a loop, or `split("-")` and the last element of the array.', 'Shortening `code` itself instead of a local copy destroys the object.'],
  wrong: [['returns one too many', `public int lastTicketSold(int first, int wins) {
    int num = first;
    int found = 0;
    while (found < wins) {
        if (isWinner(num)) {
            found++;
        }
        num++;
    }
    return num;
}
public String getShortCode() {
    return code;
}`], ['changes the instance variable', `public int lastTicketSold(int first, int wins) {
    int num = first - 1;
    for (int k = 0; k < wins; k++) {
        num++;
        while (!isWinner(num)) {
            num++;
        }
    }
    return num;
}
public String getShortCode() {
    if (code.indexOf("-") == -1) {
        return code;
    }
    String a = code.substring(0, code.indexOf("-") + 1);
    while (code.indexOf("-") >= 0) {
        code = code.substring(code.indexOf("-") + 1);
    }
    return a + code;
}`]]
});
