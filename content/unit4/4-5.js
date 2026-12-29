(function () {
APCSA.lesson('u4-5', {
  topic: '4.5', title: 'The algorithm gym', full: 'Implementing Array Algorithms', mins: 100,
  goal: 'Know the standard array algorithms so well that you can write any of them in two minutes.',
  art: { code: 'sum     average\nmax     position of max\ncount   any   all\npairs   duplicates\nshift   rotate   reverse', frag: 1, nonum: 1, plain: 1 },
  recap: ['Why should `max` start at `a[0]` and not at 0?', 'In "any" and "all", which `return` stands inside the loop and which one after it?', 'What is the loop condition when you compare `a[i]` with `a[i + 1]`?', 'Why does the inner loop for duplicates start at `i + 1`?', 'In which direction must you copy when you shift elements to the right?'],
  half: 5,
  home: 'Write "all", "position of max" and "rotate left" on paper, without help. Then type them into the playground and see if they run.',
  sum: ['Sum: start at 0 before the loop, add inside. Average: `(double) sum / a.length`.', 'Largest: start with `a[0]`, not with 0. Otherwise an array of negative numbers gives a wrong answer.', 'Count: look at everything. At least one: `return true;` inside the loop. All: `return false;` inside, for the **opposite** condition.', 'Neighbors: if you use `a[i + 1]`, go on only while `i < a.length - 1`.', 'Every pair once: the inner loop starts at `j = i + 1`.', 'Shift right: go from the end to the start. Shift left: go from the start to the end.', 'Reverse: `a[i]` and `a[a.length - 1 - i]` trade places, up to the middle.'],
  scenes: [
    { b: ['Exam questions look different every year. The loops inside them do not. There are about ten patterns, and you will train each one here.'], n: 'Two sessions of about 50 minutes. Part A: scenes 2 to 5. Part B: scenes 6 to 11. Each pattern gets read, broken, then written.' },

    { h: 'Sum and average', ek: ['4.5.A.1'], b: [
      { side: [[{ code: `public static double average(int[] a) {
    int sum = 0;
    for (int x : a) {
        sum += x;
    }
    return (double) sum / a.length;
}`, hl: [2, 6] }], [{ ask: 'This method once ended with `return (double) sum / a.length;`. Now the cast is gone, as shown below. What does it return for `{1, 2}`?', t: '4.5', sk: '3.C', code: `public static double average(int[] a) {
    int sum = 0;
    for (int x : a) {
        sum += x;
    }
    return sum / a.length;
}`, o: ['1.0', '1.5', '1', '2.0'], why: '`3 / 2` is integer division and gives 1. Only then is it converted to `1.0`.', no: ['Without the cast, two `int` values are divided, and the .5 is lost.', 'The return type is `double`, so the result is `1.0`.', 'Java cuts off the decimal part. It does not round.'], v: { e: 'System.out.println(average(new int[] {1, 2}));' } }]] },
      { key: 'Accumulator before the loop. Update inside. Cast **before** dividing.' }] },

    { h: 'Largest and smallest', ek: ['4.5.A.1'], b: [
      { bug: `public static int max(int[] a) {
    int best = 0;
    for (int x : a) {
        if (x > best) {
            best = x;
        }
    }
    return best;
}`, line: 2, q: 'For `{-7, -3, -9}` this returns 0. Which line is to blame?', why: '0 is not in the array, and no value beats it. Start with a **real element**: `int best = a[0];`' },
      { step: `int[] a = {14, 9, 22, 22, 5};
int pos = 0;
for (int i = 1; i < a.length; i++) {
    if (a[i] > a[pos]) {
        pos = i;
    }
}
System.out.println("position " + pos + ", value " + a[pos]);`, q: 'When you need the **position**, remember the index instead of the value. There are two 22s. Which one wins?', quiz: [{ line: 8, out: 1 }] },
      { think: 'What single character would you add to make the **last** 22 win?', a: '`=`. With `a[i] >= a[pos]`, an equal value that comes later replaces the earlier one.' }] },

    { h: 'Count, any, all', ek: ['4.5.A.1'], b: [
      { cmp: [{ h: 'How many?', code: `int count = 0;
for (int x : a) {
    if (x > 90) {
        count++;
    }
}
return count;`, frag: 1, p: 'Look at everything. Answer at the end.' }, { h: 'At least one?', code: `for (int x : a) {
    if (x > 90) {
        return true;
    }
}
return false;`, frag: 1, p: 'One good example is enough: `true` inside.' }, { h: 'All of them?', code: `for (int x : a) {
    if (x <= 90) {
        return false;
    }
}
return true;`, frag: 1, p: 'One bad example is enough: `false` inside.' }] },
      { trap: 'For "all", test the **opposite** condition. The opposite of `x > 90` is `x <= 90`, not `x < 90`.' }] },

    { h: 'Part A: write them', b: [
      { run: `// returns the position of the smallest value; the first one if there are several
public static int indexOfMin(int[] a) {

}

// returns true if every value is between low and high, inclusive
public static boolean allBetween(int[] a, int low, int high) {

}

// returns the average of the positive values, or 0.0 if there are none
public static double averagePositive(int[] a) {

}`, q: 'Three patterns, no template. Every array has at least one element.', tests: [['indexOfMin', 'System.out.println(indexOfMin(new int[] {5, 2, 8, 2}) + " " + indexOfMin(new int[] {-1}));'], ['allBetween, borders count', 'System.out.println(allBetween(new int[] {3, 5, 7}, 3, 7) + " " + allBetween(new int[] {3, 8}, 3, 7) + " " + allBetween(new int[] {2, 5}, 3, 7));'], ['averagePositive', 'System.out.println(averagePositive(new int[] {4, -10, 1, 0}));'], ['averagePositive, none', 'System.out.println(averagePositive(new int[] {-4, 0}));']], hint: ['indexOfMin: remember a position, compare `a[i]` with `a[pos]`.', 'allBetween: return `false` when `x < low || x > high`.', 'averagePositive: you need a sum **and** a count. Check the count before dividing.'],
        sol: `// returns the position of the smallest value; the first one if there are several
public static int indexOfMin(int[] a) {
    int pos = 0;
    for (int i = 1; i < a.length; i++) {
        if (a[i] < a[pos]) {
            pos = i;
        }
    }
    return pos;
}

// returns true if every value is between low and high, inclusive
public static boolean allBetween(int[] a, int low, int high) {
    for (int x : a) {
        if (x < low || x > high) {
            return false;
        }
    }
    return true;
}

// returns the average of the positive values, or 0.0 if there are none
public static double averagePositive(int[] a) {
    int sum = 0;
    int count = 0;
    for (int x : a) {
        if (x > 0) {
            sum += x;
            count++;
        }
    }
    if (count == 0) {
        return 0.0;
    }
    return (double) sum / count;
}`, win: 'Part A done. Come back for Part B on another day.' }],
      n: 'End of session one.' },

    { h: 'Neighbors', ek: ['4.5.A.1'], b: [
      { fill: `// counts how often a value is larger than the one before it
public static int rises(int[] a) {
    int count = 0;
    for (int i = 0; i < «a.length - 1»; i++) {
        if («a[i + 1]|a[i+1]» > a[i]) {
            count++;
        }
    }
    return count;
}`, q: 'Compare each element with the next one. Where must the loop stop?', why: 'The last pair is `a[length - 2]` and `a[length - 1]`. With `i < a.length`, the expression `a[i + 1]` would fall off the end.' },
      { key: 'An array with n elements has n - 1 neighboring pairs. If you use `i + 1`, stop one earlier. If you use `i - 1`, start at 1.' },
      '**Strictly increasing** means that every value is larger than the one before it. Two equal neighbors such as 4, 4 already break the rule.'] },

    { h: 'Duplicates: every pair once', ek: ['4.5.A.1'], b: [
      { step: `int[] a = {4, 7, 9, 7};
boolean found = false;
for (int i = 0; i < a.length; i++) {
    for (int j = i + 1; j < a.length; j++) {
        if (a[i] == a[j]) {
            found = true;
        }
    }
}
System.out.println(found);`, q: 'Watch `i` and `j`. They never point at the same box.', quiz: [{ line: 5, hit: 5, cond: 1, q: '`i` is 1 and `j` is 3. True or false?' }] },
      { ask: 'What goes wrong if the inner loop starts at `j = 0` instead of `j = i + 1`?', t: '4.5', sk: '3.D', code: `int[] a = {4, 7, 9};
boolean found = false;
for (int i = 0; i < a.length; i++) {
    for (int j = 0; j < a.length; j++) {
        if (a[i] == a[j]) {
            found = true;
        }
    }
}`, o: ['`found` becomes `true` even without any duplicates.', '`found` stays `false` for every array.', 'An `ArrayIndexOutOfBoundsException` is thrown.', 'Nothing changes. The loop is only slower.'], why: 'When `i` and `j` are equal, the test compares a box with itself, and that is always true.', no: ['The test is true whenever `i == j`.', 'Both loops stay inside the array.', 'It is slower, but it is also wrong.'], v: { same: ['true', 'false', null, 'false'], is: 'found' } },
      { exam: 'On the 2025 exam, only about 1 student in 8 earned the point for not pairing an element with itself. You now know the fix.' }] },

    { h: 'Shift without overwriting', ek: ['4.5.A.1'], b: [
      { step: `int[] a = {1, 2, 3, 4};
for (int i = 1; i < a.length; i++) {
    a[i] = a[i - 1];
}
System.out.println(a[3]);`, q: 'The plan was to move everything one place to the right. Watch what spreads instead.', quiz: [{ line: 5, out: 1 }] },
      { order: ['int last = a[a.length - 1];', 'for (int i = a.length - 1; i > 0; i--) {', 'a[i] = a[i - 1];', '}', 'a[0] = last;'], extra: ['for (int i = 0; i < a.length; i++) {'], frag: 1, q: 'Build **rotate right**: everything moves one place right, and the last element comes around to the front.', why: 'Moving right, start at the **right end**, so that each value is copied before it is overwritten. Save the one that falls off.' },
      { key: 'Moving right: go from the end to the start. Moving left: go from the start to the end.' }] },

    { h: 'Reverse', ek: ['4.5.A.1'], b: [
      { predict: `int[] a = {1, 2, 3, 4, 5};
for (int i = 0; i < a.length; i++) {
    int temp = a[i];
    a[i] = a[a.length - 1 - i];
    a[a.length - 1 - i] = temp;
}
System.out.println(a[0] + " " + a[4]);`, q: 'This is meant to reverse the array. It swaps each element with its mirror image. Predict.', why: 'It reverses the array and then reverses it back. Each pair is swapped twice. Stop at the middle: `i < a.length / 2`.' },
      { exam: 'The mirror of index `i` is `a.length - 1 - i`. Forgetting the `- 1` gives an index that is out of bounds when `i` is 0.' }] },

    { h: 'Part B: write them', b: [
      { run: `// moves every element one place to the left; the first element goes to the end
public static void rotateLeft(int[] a) {

}

// reverses the order of the elements: {1, 2, 3} becomes {3, 2, 1}
public static void reverse(int[] a) {

}

// returns true if the array contains the same value at least twice
public static boolean hasDuplicates(String[] a) {

}

// returns a new array with the differences between neighbors:
// {5, 9, 6} gives {4, -3}
public static int[] steps(int[] a) {

}`, q: 'Every array has at least two elements. Careful with `hasDuplicates`: it compares **Strings**.', tests: [['rotateLeft', 'int[] a = {1, 2, 3, 4}; rotateLeft(a); System.out.println(Arrays.toString(a));'], ['rotateLeft twice', 'int[] a = {8, 9, 10}; rotateLeft(a); rotateLeft(a); System.out.println(Arrays.toString(a));'], ['reverse, 5 elements', 'int[] a = {4, 1, 7, 2, 9}; reverse(a); System.out.println(Arrays.toString(a));'], ['reverse, 4 elements', 'int[] a = {1, 2, 3, 4}; reverse(a); System.out.println(Arrays.toString(a));'], ['hasDuplicates, yes', 'System.out.println(hasDuplicates(new String[] {"a", "b", new String("a")}));'], ['hasDuplicates, the last two', 'System.out.println(hasDuplicates(new String[] {"a", "b", new String("b")}));'], ['hasDuplicates, no', 'System.out.println(hasDuplicates(new String[] {"a", "b", "c"}));'], ['steps', 'System.out.println(Arrays.toString(steps(new int[] {5, 9, 6})) + Arrays.toString(steps(new int[] {3, 3})));']], hint: ['rotateLeft: save `a[0]`, copy from left to right, stop one early, put the saved value at the end.', 'reverse: swap `a[i]` with `a[a.length - 1 - i]`, and stop in the middle.', 'Compare Strings with `equals`.', 'The new array has `a.length - 1` elements.'],
        sol: `// moves every element one place to the left; the first element goes to the end
public static void rotateLeft(int[] a) {
    int first = a[0];
    for (int i = 0; i < a.length - 1; i++) {
        a[i] = a[i + 1];
    }
    a[a.length - 1] = first;
}

// reverses the order of the elements: {1, 2, 3} becomes {3, 2, 1}
public static void reverse(int[] a) {
    for (int i = 0; i < a.length / 2; i++) {
        int temp = a[i];
        a[i] = a[a.length - 1 - i];
        a[a.length - 1 - i] = temp;
    }
}

// returns true if the array contains the same value at least twice
public static boolean hasDuplicates(String[] a) {
    for (int i = 0; i < a.length; i++) {
        for (int j = i + 1; j < a.length; j++) {
            if (a[i].equals(a[j])) {
                return true;
            }
        }
    }
    return false;
}

// returns a new array with the differences between neighbors:
// {5, 9, 6} gives {4, -3}
public static int[] steps(int[] a) {
    int[] result = new int[a.length - 1];
    for (int i = 0; i < result.length; i++) {
        result[i] = a[i + 1] - a[i];
    }
    return result;
}`, win: 'You have now written every standard array algorithm at least once.' }] },

    { h: 'How the exam asks it', rest: ['Sum and average', 'Duplicates: every pair once', 'Reverse'], b: [
      { ask: 'Consider the following method. What is returned by `mystery(new int[] {3, 8, 5, 8, 1})`?', code: `public static int mystery(int[] a) {
    int m = 0;
    for (int i = 1; i < a.length; i++) {
        if (a[i] >= a[m]) {
            m = i;
        }
    }
    return m;
}`, t: '4.5', sk: '3.C', look: ['Largest and smallest'], o: ['3', '1', '8', '4'], why: 'The method returns the **position** of the largest value. Because of `>=`, the later 8 at index 3 wins.', no: ['Index 1 would win with `>`.', '8 is the value. The method returns the position.', 'Index 4 holds the last element, which is the smallest.'], v: { e: 'System.out.println(mystery(new int[] {3, 8, 5, 8, 1}));' } },
      { ask: 'The method below should return `true` if the values in `a` are in strictly increasing order. Which condition can replace the missing condition?', code: `public static boolean increasing(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        if (/* missing condition */) {
            return false;
        }
    }
    return true;
}`, t: '4.5', sk: '2.B', look: ['Count, any, all', 'Neighbors'], o: ['`a[i] >= a[i + 1]`', '`a[i] > a[i + 1]`', '`a[i] < a[i + 1]`', '`a[i] != a[i + 1]`'], why: 'Return `false` when a pair breaks the rule. Strictly increasing means `a[i] < a[i + 1]`, so the opposite includes equality.', no: ['This misses equal neighbors such as 4, 4.', 'This is the rule itself. It would reject every increasing array.', 'This rejects different neighbors, which are allowed.'], v: { x: 'true false false true', w: 'System.out.println(increasing(new int[] {1, 4, 9}) + " " + increasing(new int[] {1, 4, 4}) + " " + increasing(new int[] {5, 2}) + " " + increasing(new int[] {-3, 0}));' } },
      { ask: 'Consider the following code segment. What are the contents of `a` after it runs?', code: `int[] a = {10, 20, 30, 40, 50};
for (int i = 0; i < a.length - 2; i++) {
    a[i] = a[i + 2];
}`, t: '4.5', sk: '3.B', look: ['Shift without overwriting'], o: ['`{30, 40, 50, 40, 50}`', '`{30, 40, 50, 10, 20}`', '`{30, 40, 50, 0, 0}`', '`{30, 40, 30, 40, 50}`'], why: 'Three copies are made: indices 0, 1, 2. The last two boxes are never touched.', no: ['Nothing brings the first two values back. They were not saved.', 'Old values stay until something overwrites them.', 'Index 2 receives `a[4]`, which is 50.'], v: { lib: 1, e: 'System.out.print(show(a));' } }] }
  ]
});
})();
