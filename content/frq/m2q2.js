APCSA.frq('m2q2', {
  exam: 1, type: 2, title: 'ReadingStreak',
  b: ['The `ReadingStreak` class, which you will write, keeps track of how many days in a row a person has read a book.\n\nDays are given as whole numbers: day 1, day 2, and so on. A `ReadingStreak` object is created with an `int` parameter, the first day on which the person reads. On this day the streak has length 1.\n\nThe `ReadingStreak` class contains the method `read`. It has an `int` parameter, a day on which the person reads. It is never smaller than the day of the previous reading.\n- If it is the day directly after the previous reading, the streak grows by 1.\n- If it is the same day as the previous reading, the streak does not change.\n- Otherwise at least one day was missed, and a new streak of length 1 begins.\n\nThe method returns the length of the current streak.\n\nThe following table shows a sample sequence. The statements appear in a class other than `ReadingStreak`.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`ReadingStreak s = new ReadingStreak(10);`', '', 'The person reads on day 10. The streak has length 1.'], ['`s.read(11);`', '`2`', 'The next day.'], ['`s.read(11);`', '`2`', 'The same day again.'], ['`s.read(12);`', '`3`', 'The next day.'], ['`s.read(15);`', '`1`', 'Days 13 and 14 were missed. A new streak begins.'], ['`s.read(16);`', '`2`', 'The next day.'], ['`ReadingStreak t = new ReadingStreak(4);`', '', 'Another person starts on day 4.'], ['`t.read(4);`', '`1`', 'The same day as the first reading.'], ['`s.read(17);`', '`3`', 'The first person reads again.']] },
  'Write the complete `ReadingStreak` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class ReadingStreak {
    private int lastDay;
    private int streak;

    public ReadingStreak(int day) {
        lastDay = day;
        streak = 1;
    }

    public int read(int day) {
        if (day == lastDay + 1) {
            streak++;
        } else if (day != lastDay) {
            streak = 1;
        }
        lastDay = day;
        return streak;
    }
}`,
  tests: [['the first day counts', 'ReadingStreak s = new ReadingStreak(10); System.out.println(s.read(11));'], ['days in a row', 'ReadingStreak s = new ReadingStreak(10); System.out.println(s.read(11) + " " + s.read(12) + " " + s.read(13));'], ['same day', 'ReadingStreak s = new ReadingStreak(10); s.read(11); System.out.println(s.read(11)); System.out.println(s.read(12)); ReadingStreak t = new ReadingStreak(4); System.out.println(t.read(4));'], ['missed days', 'ReadingStreak s = new ReadingStreak(10); s.read(11); System.out.println(s.read(15)); System.out.println(s.read(16)); System.out.println(s.read(18));'], ['two readers', 'ReadingStreak s = new ReadingStreak(3); ReadingStreak t = new ReadingStreak(8); s.read(4); System.out.println(t.read(9) + " " + s.read(5) + " " + t.read(10));']],
  rubric: [{ t: '**1.** Class header `public class ReadingStreak` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables, for example the day of the last reading and the length of the streak', see: ['fields'] }, { t: '**3.** Constructor header `public ReadingStreak(int ...)` without a return type (a missing `public` costs nothing here)', see: ['ctor'] }, { t: '**4.** The constructor stores the first day, and the streak has length 1 at the start', by: ['the first day counts'] }, { t: '**5.** Method header `public int read(int ...)`', see: ['method', 'read'] }, { t: '**6.** Handles the next day, the same day and a gap correctly, and updates the instance variables in every case (algorithm)' }, { t: '**7.** Returns the length of the streak from within the method, without printing it', by: ['the first day counts', 'days in a row'] }],
  slips: ['Two separate `if` statements, the second one with `day != lastDay`, before the new day is stored: after the streak was increased, it is set back to 1.', 'Forgetting to store the new day, so every later comparison uses the first day.', 'Starting the streak at 0 in the constructor. The first day already counts.', 'Treating the same day like a missed day.'],
  wrong: [['last day never updated', `public class ReadingStreak {
    private int lastDay;
    private int streak;
    public ReadingStreak(int d) { lastDay = d; streak = 1; }
    public int read(int d) {
        if (d == lastDay + streak) { streak++; } else if (d != lastDay) { streak = 1; }
        return streak;
    }
}`], ['two separate ifs', `public class ReadingStreak {
    private int lastDay;
    private int streak;
    public ReadingStreak(int d) { lastDay = d; streak = 1; }
    public int read(int d) {
        if (d == lastDay + 1) { streak++; }
        if (d != lastDay) { streak = 1; }
        lastDay = d;
        return streak;
    }
}`], ['same day starts again', `public class ReadingStreak {
    private int lastDay;
    private int streak;
    public ReadingStreak(int d) { lastDay = d; streak = 1; }
    public int read(int d) {
        if (d == lastDay + 1) { streak++; } else { streak = 1; }
        lastDay = d;
        return streak;
    }
}`]]
});
