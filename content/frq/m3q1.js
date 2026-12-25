APCSA.frq('m3q1', {
  exam: 1, type: 1, title: 'GameShow',
  b: ['The `GameShow` class represents a game in which a player spins a wheel and guesses a phrase.', { code: `public class GameShow {
    private String phrase;    // for example "code is fun"

    /**
     * Spins the wheel and returns the number of points. The result 0
     * means "lose everything". Every call spins the wheel again.
     */
    public int spin() { /* implementation not shown */ }

    /** To be implemented in part (a) */
    public int playRound(int goal, int maxSpins) { /* part a */ }

    /** To be implemented in part (b) */
    public String reveal(String letter) { /* part b */ }

    /* There may be instance variables, constructors, and methods
       that are not shown. */
}` },
  '**Part A.** Write the method `playRound`. The player spins the wheel and adds up the points. The round ends\n- when a spin returns 0: the player loses everything, and the method returns 0,\n- when the total is at least `goal`: the method returns the total,\n- after `maxSpins` spins: the method returns the total so far.\n\nFor example, if the next spins are 20, 35, 10, 40 and 0, then `playRound(60, 5)` should return 65 after three spins. With the same spins, `playRound(100, 3)` should return 65, and `playRound(200, 9)` should return 0.\n\nPreconditions: `goal > 0` and `maxSpins > 0`. You must use `spin` appropriately to receive full credit.',
  '**Part B.** Write the method `reveal`. It returns `phrase` with every character replaced by a hyphen, except for spaces and for characters that are equal to `letter`.', { table: [['phrase', 'letter', 'reveal(letter)'], ['`"code is fun"`', '`"o"`', '`"-o-- -- ---"`'], ['`"banana"`', '`"a"`', '`"-a-a-a"`'], ['`"to be"`', '`"x"`', '`"-- --"`']], ck: 'System.out.println(say(#));' }, 'Preconditions: `phrase` contains only lowercase letters and spaces. `letter` is one lowercase letter. Postcondition: `phrase` is unchanged.'],
  pre: `public class GameShow {
    private String phrase;
    private int[] wheel;
    private int pos;
    public GameShow(String p, int[] w) { phrase = p; wheel = w; pos = 0; }
    public int spin() { pos++; return wheel[pos - 1]; }
    public int used() { return pos; }
    public String peek() { return phrase; }
/*CODE*/
}
public static GameShow g() { return new GameShow("x", new int[] {20, 35, 10, 40, 0, 50, 5, 5, 5}); }
public static String say(String p, String l) { return new GameShow(p, new int[] {1}).reveal(l); }`,
  start: `// Part A
public int playRound(int goal, int maxSpins)
{

}

// Part B
public String reveal(String letter)
{

}`,
  sol: `public int playRound(int goal, int maxSpins) {
    int total = 0;
    int spins = 0;
    while (total < goal && spins < maxSpins) {
        int points = spin();
        if (points == 0) {
            return 0;
        }
        total += points;
        spins++;
    }
    return total;
}

public String reveal(String letter) {
    String result = "";
    for (int i = 0; i < phrase.length(); i++) {
        String c = phrase.substring(i, i + 1);
        if (c.equals(" ") || c.equals(letter)) {
            result += c;
        } else {
            result += "-";
        }
    }
    return result;
}`,
  tests: [['A: goal reached', 'GameShow s = g(); System.out.println(s.playRound(60, 5)); System.out.println(s.used());'], ['A: no spins left', 'GameShow s = g(); System.out.println(s.playRound(100, 3)); System.out.println(s.used());'], ['A: lose everything', 'GameShow s = g(); System.out.println(s.playRound(200, 9)); System.out.println(s.used());'], ['A: goal reached exactly', 'GameShow s = g(); System.out.println(s.playRound(55, 9)); System.out.println(s.used());'], ['B: several words', 'System.out.println(say("code is fun", "o"));'], ['B: several hits', 'System.out.println(say("banana", "a"));'], ['B: no hit', 'System.out.println(say("to be", "x"));'], ['B: the phrase stays the same', 'GameShow s = new GameShow("code is fun", new int[] {1}); s.reveal("o"); System.out.println(s.peek());']],
  rubric: [{ t: '**A1.** Calls `spin()` exactly once per turn and uses the result', by: ['A: goal reached'] }, { t: '**A2.** Stops after `maxSpins` spins', by: ['A: no spins left'] }, { t: '**A3.** Returns 0 as soon as a spin is 0', by: ['A: lose everything'] }, { t: '**A4.** Adds the points and stops at the goal (algorithm)', by: ['A: goal reached', 'A: no spins left', 'A: lose everything', 'A: goal reached exactly'] }, { t: '**B1.** Visits every character of `phrase` within bounds', by: ['B: several hits'] }, { t: '**B2.** Compares a single character with `" "` and with `letter` (Strings with `equals` or `indexOf`, not with `==`)', by: ['B: several words'] }, { t: '**B3.** Builds and returns the new String without changing `phrase` (algorithm)', by: ['B: several words', 'B: several hits', 'B: no hit', 'B: the phrase stays the same'] }],
  slips: ['`if (spin() == 0) { ... } total += spin();` spins twice.', 'A `for` loop to `maxSpins` that does not stop at the goal.', 'Using `!c.equals(" ") || !c.equals(letter)`, which is always true.'],
  wrong: [['spins twice', `public int playRound(int goal, int maxSpins) {
    int total = 0;
    for (int i = 0; i < maxSpins && total < goal; i++) {
        if (spin() == 0) {
            return 0;
        }
        total += spin();
    }
    return total;
}
public String reveal(String letter) {
    return phrase;
}`], ['changes the phrase', `public int playRound(int goal, int maxSpins) {
    int total = 0;
    for (int i = 0; i < maxSpins && total < goal; i++) {
        int points = spin();
        if (points == 0) {
            return 0;
        }
        total += points;
    }
    return total;
}
public String reveal(String letter) {
    for (int i = 0; i < phrase.length(); i++) {
        String c = phrase.substring(i, i + 1);
        if (!c.equals(" ") && !c.equals(letter)) {
            phrase = phrase.substring(0, i) + "-" + phrase.substring(i + 1);
        }
    }
    return phrase;
}`]]
});
