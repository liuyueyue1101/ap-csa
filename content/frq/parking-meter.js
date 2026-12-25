APCSA.frq('parking-meter', {
  type: 2, title: 'Parking meter', about: 'A class with a limit, coins and passing time. Two methods: a little more than the exam asks for',
  b: ['The `ParkingMeter` class, which you will write, represents a parking meter that runs on coins.\n\nA `ParkingMeter` object is created with an `int` parameter, the greatest number of minutes that the meter can show. A new meter shows 0 minutes.\n\nThe method `insert` has an `int` parameter, the value of a coin in cents. Every 5 cents buy 2 minutes. The meter never shows more than its greatest number of minutes: extra time is lost. The method returns the number of minutes on the meter after the coin.\n\nThe method `passTime` has an `int` parameter, a number of minutes that go by. The meter counts down and stops at 0. The method returns `true` if the meter shows 0 afterwards, and `false` otherwise.\n\nThe values of coins are always positive multiples of 5. The following table shows a sample sequence. The statements appear in a class other than `ParkingMeter`.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`ParkingMeter m = new ParkingMeter(60);`', '', 'The meter can show at most 60 minutes. It shows 0.'], ['`m.insert(25);`', '`10`', '25 cents buy 10 minutes.'], ['`m.insert(100);`', '`50`', '40 more minutes.'], ['`m.insert(50);`', '`60`', '20 more would be 70, but the limit is 60.'], ['`m.passTime(45);`', '`false`', '15 minutes are left.'], ['`m.passTime(20);`', '`true`', 'The meter stops at 0.'], ['`m.insert(5);`', '`2`', 'It starts again from 0.'], ['`ParkingMeter n = new ParkingMeter(15);`', '', 'A second meter with its own limit.'], ['`n.insert(50);`', '`15`', '20 minutes, but the limit is 15.'], ['`n.passTime(15);`', '`true`', 'Exactly 0.']] },
  'Write the complete `ParkingMeter` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class ParkingMeter {
    private int max;
    private int minutes;

    public ParkingMeter(int maxMinutes) {
        max = maxMinutes;
        minutes = 0;
    }

    public int insert(int cents) {
        minutes += cents / 5 * 2;
        if (minutes > max) {
            minutes = max;
        }
        return minutes;
    }

    public boolean passTime(int m) {
        minutes -= m;
        if (minutes < 0) {
            minutes = 0;
        }
        return minutes == 0;
    }
}`,
  tests: [['coins add up', 'ParkingMeter m = new ParkingMeter(60); System.out.println(m.insert(25)); System.out.println(m.insert(100));'], ['the limit holds', 'ParkingMeter m = new ParkingMeter(60); m.insert(100); System.out.println(m.insert(100)); System.out.println(m.insert(5));'], ['time passes', 'ParkingMeter m = new ParkingMeter(60); m.insert(100); System.out.println(m.passTime(30)); System.out.println(m.insert(5)); System.out.println(m.passTime(12));'], ['never below zero', 'ParkingMeter m = new ParkingMeter(60); m.insert(25); System.out.println(m.passTime(45)); System.out.println(m.insert(5));'], ['two meters do not share data', 'ParkingMeter a = new ParkingMeter(60); ParkingMeter b = new ParkingMeter(15); a.insert(50); System.out.println(b.insert(50)); System.out.println(a.insert(25)); System.out.println(b.passTime(15));']],
  rubric: [{ t: '**1.** Class header `public class ParkingMeter` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables: the limit and the time', see: ['fields'] }, { t: '**3.** Constructor `public ParkingMeter(int ...)` that stores the limit and starts at 0 (a missing `public` costs nothing here)', by: ['the limit holds'], see: ['ctor'] }, { t: '**4.** Method headers `public int insert(int ...)` and `public boolean passTime(int ...)`', see: ['method', 'insert', 'passTime'] }, { t: '**5.** Computes 2 minutes for every 5 cents and adds them', by: ['coins add up'] }, { t: '**6.** Keeps the time between 0 and the limit', by: ['the limit holds', 'never below zero'] }, { t: '**7.** Both methods update the object and return the right value (algorithm)' }],
  slips: ['`int max = maxMinutes;` in the constructor creates a local variable. The instance variable stays 0.', 'Returning before the update, or updating a local copy only.', 'Forgetting `private` costs a point, although the program runs.', 'A class header with parentheses: `public class ParkingMeter()`.'],
  wrong: [['no upper limit', `public class ParkingMeter {
    private int max;
    private int minutes;
    public ParkingMeter(int m) { max = m; }
    public int insert(int c) { minutes += c / 5 * 2; return minutes; }
    public boolean passTime(int m) { minutes -= m; if (minutes < 0) { minutes = 0; } return minutes == 0; }
}`], ['static time shared by all meters', `public class ParkingMeter {
    private int max;
    private static int minutes = 0;
    public ParkingMeter(int m) { max = m; }
    public int insert(int c) { minutes = Math.min(max, minutes + c / 5 * 2); return minutes; }
    public boolean passTime(int m) { minutes -= m; if (minutes < 0) { minutes = 0; } return minutes == 0; }
}`]]
});
