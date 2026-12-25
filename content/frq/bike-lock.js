APCSA.frq('bike-lock', {
  type: 2, title: 'Bike lock', about: 'A class that counts wrong tries and compares Strings. Two methods, too',
  b: ['The `BikeLock` class, which you will write, represents an electronic lock for a bicycle.\n\nA `BikeLock` object is created with a `String` parameter, the secret code.\n\nThe method `open` has a `String` parameter, the code that somebody enters. It returns `true` if the lock opens and `false` otherwise. After **three wrong codes in a row** the lock is blocked. A blocked lock never opens, not even with the right code. A right code entered before that sets the number of wrong codes back to 0.\n\nThe method `triesLeft` has no parameters. It returns the number of wrong codes that can still be entered before the lock is blocked, or 0 if it is blocked.\n\nThe following table shows a sample sequence.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`BikeLock b = new BikeLock("K7-22");`', '', 'A new lock with the secret code K7-22.'], ['`b.triesLeft();`', '`3`', 'No wrong codes yet.'], ['`b.open("K7-20");`', '`false`', 'First wrong code.'], ['`b.triesLeft();`', '`2`', ''], ['`b.open("K7-22");`', '`true`', 'Right. The count goes back to 0.'], ['`b.triesLeft();`', '`3`', ''], ['`b.open("a");`', '`false`', ''], ['`b.open("b");`', '`false`', ''], ['`b.open("c");`', '`false`', 'Third wrong code in a row: blocked.'], ['`b.open("K7-22");`', '`false`', 'The code is right, but the lock is blocked.'], ['`b.triesLeft();`', '`0`', '']] },
  'Write the complete `BikeLock` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class BikeLock {
    private String code;
    private int wrong;

    public BikeLock(String secret) {
        code = secret;
        wrong = 0;
    }

    public boolean open(String entered) {
        if (wrong >= 3) {
            return false;
        }
        if (entered.equals(code)) {
            wrong = 0;
            return true;
        }
        wrong++;
        return false;
    }

    public int triesLeft() {
        return 3 - wrong;
    }
}`,
  tests: [['right and wrong codes', 'BikeLock b = new BikeLock("K7-22"); System.out.println(b.open("K7-20")); System.out.println(b.open(new String("K7-22")));'], ['counting tries', 'BikeLock b = new BikeLock("x"); System.out.println(b.triesLeft()); b.open("a"); System.out.println(b.triesLeft()); b.open("b"); System.out.println(b.triesLeft());'], ['a right code resets the count', 'BikeLock b = new BikeLock("x"); b.open("a"); b.open("b"); System.out.println(b.open("x")); System.out.println(b.triesLeft());'], ['blocked after three', 'BikeLock b = new BikeLock("x"); b.open("a"); b.open("b"); b.open("c"); System.out.println(b.open("x")); System.out.println(b.triesLeft());'], ['blocked stays at 0', 'BikeLock b = new BikeLock("x"); for (int i = 0; i < 6; i++) { b.open("a"); } System.out.println(b.triesLeft());'], ['two locks', 'BikeLock a = new BikeLock("x"); BikeLock b = new BikeLock("y"); a.open("q"); System.out.println(b.triesLeft() + " " + a.triesLeft()); System.out.println(b.open("x") + " " + a.open("x"));']],
  rubric: [{ t: '**1.** Class header `public class BikeLock` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables: the code and the count', see: ['fields'] }, { t: '**3.** Constructor `public BikeLock(String ...)` that stores the code (a missing `public` costs nothing here)', by: ['right and wrong codes'], see: ['ctor'] }, { t: '**4.** Method headers `public boolean open(String ...)` and `public int triesLeft()`', see: ['method', 'open', 'triesLeft'] }, { t: '**5.** Compares the codes with `equals` or `compareTo`, not with `==`', by: ['right and wrong codes'] }, { t: '**6.** Counts wrong codes in a row and resets the count after a right one', by: ['counting tries', 'a right code resets the count'] }, { t: '**7.** A blocked lock returns `false` and 0 tries (algorithm)' }],
  slips: ['`entered == code` compares references. The test creates a new String to catch this.', 'Counting past 3 makes `triesLeft` negative.', 'Checking the code first and the block afterwards opens a blocked lock.'],
  wrong: [['uses ==', `public class BikeLock {
    private String code;
    private int wrong;
    public BikeLock(String s) { code = s; }
    public boolean open(String e) { if (wrong >= 3) { return false; } if (e == code) { wrong = 0; return true; } wrong++; return false; }
    public int triesLeft() { return 3 - wrong; }
}`], ['opens when blocked', `public class BikeLock {
    private String code;
    private int wrong;
    public BikeLock(String s) { code = s; }
    public boolean open(String e) { if (e.equals(code)) { wrong = 0; return true; } wrong++; return false; }
    public int triesLeft() { return Math.max(0, 3 - wrong); }
}`]]
});
