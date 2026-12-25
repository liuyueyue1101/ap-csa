APCSA.frq('m3q2', {
  exam: 1, type: 2, title: 'Elevator',
  b: ['The `Elevator` class, which you will write, represents an elevator in a building.\n\nAn `Elevator` object is created with an `int` parameter, the number of the highest floor. This number is at least 2. Floors are numbered from 1. A new elevator is on floor 1 and has not traveled yet.\n\nThe `Elevator` class contains the method `goTo`. It has an `int` parameter, the floor that is requested. If this floor exists in the building, the elevator moves there, up or down. If the floor does not exist, the elevator stays where it is. In both cases, the method returns the **total** number of floors that the elevator has traveled since it was created.\n\nThe following table shows a sample sequence. The statements appear in a class other than `Elevator`.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`Elevator e = new Elevator(40);`', '', 'The floors are 1 to 40. The elevator is on floor 1.'], ['`e.goTo(31);`', '`30`', '30 floors up.'], ['`e.goTo(41);`', '`30`', 'There is no floor 41. The elevator stays on floor 31.'], ['`e.goTo(21);`', '`40`', '10 floors down. The total is 30 + 10.'], ['`e.goTo(21);`', '`40`', 'The elevator is already on floor 21.'], ['`e.goTo(40);`', '`59`', '19 floors up.'], ['`Elevator f = new Elevator(5);`', '', 'An elevator in a smaller building.'], ['`f.goTo(6);`', '`0`', 'There is no floor 6.'], ['`f.goTo(5);`', '`4`', '4 floors up.'], ['`e.goTo(1);`', '`98`', 'The first elevator goes 39 floors down.']] },
  'Write the complete `Elevator` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class Elevator {
    private int top;
    private int floor;
    private int total;

    public Elevator(int highest) {
        top = highest;
        floor = 1;
        total = 0;
    }

    public int goTo(int target) {
        if (target >= 1 && target <= top) {
            total += Math.abs(target - floor);
            floor = target;
        }
        return total;
    }
}`,
  tests: [['one ride up', 'Elevator e = new Elevator(40); System.out.println(e.goTo(31));'], ['up and down', 'Elevator e = new Elevator(40); System.out.println(e.goTo(31)); System.out.println(e.goTo(11)); System.out.println(e.goTo(11)); System.out.println(e.goTo(12));'], ['floors that do not exist', 'Elevator e = new Elevator(40); e.goTo(31); System.out.println(e.goTo(41) + " " + e.goTo(0) + " " + e.goTo(-5)); System.out.println(e.goTo(30));'], ['highest and lowest floor', 'Elevator e = new Elevator(5); System.out.println(e.goTo(5)); System.out.println(e.goTo(1));'], ['two elevators', 'Elevator a = new Elevator(10); Elevator b = new Elevator(300); b.goTo(250); System.out.println(a.goTo(5) + " " + b.goTo(11) + " " + a.goTo(11));']],
  rubric: [{ t: '**1.** Class header `public class Elevator` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables: the highest floor, the current floor and the total', see: ['fields'] }, { t: '**3.** Constructor header `public Elevator(int ...)` without a return type (a missing `public` costs nothing here)', see: ['ctor'] }, { t: '**4.** The constructor stores the highest floor and starts on floor 1', by: ['one ride up'] }, { t: '**5.** Method header `public int goTo(int ...)`', see: ['method', 'goTo'] }, { t: '**6.** Rejects floors that do not exist, adds the distance in both directions and stores the new floor (algorithm)' }, { t: '**7.** Returns the total from within the method, also when the elevator does not move, without printing it', by: ['one ride up', 'floors that do not exist'] }],
  slips: ['Storing the new floor **before** computing the distance always gives 0.', '`target - floor` is negative on the way down.', 'Testing only `target > top` and forgetting floor 0.', 'Starting on floor 0, because an `int` instance variable starts at 0 by itself.'],
  wrong: [['negative distance', `public class Elevator {
    private int top;
    private int floor;
    private int total;
    public Elevator(int h) { top = h; floor = 1; }
    public int goTo(int t) { if (t >= 1 && t <= top) { total += t - floor; floor = t; } return total; }
}`], ['floor stored too early', `public class Elevator {
    private int top;
    private int floor;
    private int total;
    public Elevator(int h) { top = h; floor = 1; }
    public int goTo(int t) { if (t >= 1 && t <= top) { floor = t; total += Math.abs(t - floor); } return total; }
}`], ['forgets floor 0', `public class Elevator {
    private int top;
    private int floor;
    private int total;
    public Elevator(int h) { top = h; floor = 1; }
    public int goTo(int t) { if (t <= top) { total += Math.abs(t - floor); floor = t; } return total; }
}`], ['returns only this ride', `public class Elevator {
    private int top;
    private int floor = 1;
    public Elevator(int h) { top = h; }
    public int goTo(int t) { if (t < 1 || t > top) { return 0; } int d = Math.abs(t - floor); floor = t; return d; }
}`]]
});
