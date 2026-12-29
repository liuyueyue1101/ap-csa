(function () {
APCSA.lesson('u4-17', {
  topic: '4.17', title: 'Cut the problem in half', full: 'Recursive Searching and Sorting', mins: 70,
  goal: 'Trace **binary search** and **merge sort**, and explain why halving is so fast.',
  art: { viz: 'guess', mini: 1 },
  recap: ['What must be true about the data before you use binary search?', 'How do you compute `mid`?', 'How many steps does binary search need at most for 1000 elements?', 'What does merge sort do until every piece has one element?', 'What happens in one merge step?'],
  home: 'This was the last new topic of the course. Do practice set 4F, then take the Unit 4 test on the Practice page.',
  sum: ['**Binary search** needs **sorted** data. Look at the middle, then drop the half that cannot hold the target.', '`mid = (low + high) / 2`. Middle too small: `low = mid + 1`. Middle too large: `high = mid - 1`. When `low > high`, the target is not there.', 'At most 10 steps for 1,000 elements, and 20 for a million. Twice the data costs one more step.', 'Binary search can be written with a loop or with recursion.', 'Recursion can also walk through a String, an array or a list: each call looks at one element and leaves the rest to the next call, as in `count(s.substring(1))`.', '**Merge sort** is recursive. It splits until every piece has one element, then merges two sorted pieces at a time by comparing their first elements.'],
  scenes: [
    { b: ['Guess a number between 1 and 100. "Too high." "Too low." A clever player needs at most **7** guesses. For a million numbers, 20.\n\nThe trick is always the same: cut the problem in half.'], n: 'Play the guessing game first. Ask for the first guess and the reason. That reason is binary search.' },

    { h: 'Seven guesses', ek: ['4.17.B.1'], b: [
      { viz: 'guess' }] },

    { h: 'Binary search in code', ek: ['4.17.B.1', '4.17.B.3'], b: [
      { step: `public static int search(int[] a, int target) {
    int low = 0;
    int high = a.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (a[mid] == target) {
            return mid;
        } else if (a[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}

int[] a = {3, 8, 12, 17, 25, 31, 40};
System.out.println(search(a, 31));`, q: '`low` and `high` mark the part that is still possible. Each pass throws away half of it.', quiz: [{ line: 9, hit: 1, v: 'low' }, { line: 5, hit: 2, v: 'mid' }, { line: 18, out: 1 }] },
      { trap: 'Binary search works **only on sorted data**. On unsorted data it runs without an error and may miss a value that is there.' },
      { tip: 'It works on a sorted `ArrayList`, too: write `list.get(mid)` instead of `a[mid]`, and start with `high = list.size() - 1`.' }] },

    { h: 'Trace the three numbers', ek: ['4.17.B.1'], b: [
      { viz: 'filltable', q: 'Search for 9 in `{1, 4, 6, 9, 13, 20, 22, 30}`. The indices go from 0 to 7.', head: ['pass', 'low', 'high', 'mid', 'a[mid]'], rows: [['1', '0', '7', '«3»', '«9»']], ck: `int[] a = {1, 4, 6, 9, 13, 20, 22, 30};
int low = 0;
int high = 7;
int pass = 1;
int mid = -1;
while (mid < 0 || a[mid] != 9) {
    mid = (low + high) / 2;
    if (pass >= 1) {
        System.out.println(mid + "\\n" + a[mid]);
    }
    if (a[mid] < 9) {
        low = mid + 1;
    } else {
        high = mid - 1;
    }
    pass++;
}`, why: '`(0 + 7) / 2` is 3 in integer division, and `a[3]` is 9. Found in one step.' },
      { viz: 'filltable', q: 'Same array, search for 22.', head: ['pass', 'low', 'high', 'mid', 'a[mid]'], rows: [['1', '0', '7', '3', '9'], ['2', '«4»', '«7»', '«5»', '«20»'], ['3', '«6»', '«7»', '«6»', '«22»']], ck: `int[] a = {1, 4, 6, 9, 13, 20, 22, 30};
int low = 0;
int high = 7;
int pass = 1;
int mid = -1;
while (mid < 0 || a[mid] != 22) {
    mid = (low + high) / 2;
    if (pass >= 2) {
        System.out.println(low + "\\n" + high);
        System.out.println(mid + "\\n" + a[mid]);
    }
    if (a[mid] < 22) {
        low = mid + 1;
    } else {
        high = mid - 1;
    }
    pass++;
}`, why: '9 is too small, so `low` becomes `mid + 1`. Three passes instead of seven with linear search.' }] },

    { h: 'Why halving wins', ek: ['4.17.B.2'], b: [
      { table: [['Elements', 'Linear search, worst case', 'Binary search, worst case'], ['7', '7', '3'], ['15', '15', '4'], ['1,000', '1,000', '10'], ['1,000,000', '1,000,000', '20']] },
      { ask: 'A sorted array has 100 elements. What is the greatest number of elements a binary search needs to look at?', t: '4.17', sk: '4.A', o: ['7', '10', '50', '100'], why: '100, 50, 25, 12, 6, 3, 1. Seven halvings leave nothing to check.', no: ['10 looks are enough for more than 1000 elements.', 'The part is halved again and again, not only once.', 'That is linear search.'], v: { lib: 1, e: 'System.out.print(most(100));' } }] },

    { h: 'Binary search calls itself', ek: ['4.17.A.1', '4.17.B.3'], b: [
      { fill: `public static int search(int[] a, int low, int high, int target) {
    if (low > high) {
        return «-1»;
    }
    int mid = (low + high) / 2;
    if (a[mid] == target) {
        return «mid»;
    }
    if (a[mid] < target) {
        return search(a, «mid + 1», high, target);
    }
    return search(a, low, «mid - 1», target);
}`, q: 'The recursive version. There are two base cases: not found, and found.', why: 'Each call searches one half. The recursion passes the borders as parameters, where the loop version changes variables.' },
      { predict: `public static int count(String s) {
    if (s.length() == 0) {
        return 0;
    }
    int rest = count(s.substring(1));
    if (s.substring(0, 1).equals("a")) {
        return 1 + rest;
    }
    return rest;
}

System.out.println(count("banana"));`, q: 'Recursion can also walk along a String, an array or a list. What does this one do?', why: 'Look at the first letter, let the recursive call handle the rest: it counts the letter a.' }] },

    { h: 'Merge sort: split, then zip', ek: ['4.17.C.1', '4.17.C.2'], b: [
      { viz: 'merge' },
      'Merge sort **splits** until every piece has one element. One element is always sorted. Then it **merges** two sorted pieces at a time by comparing their first elements.'] },

    { h: 'One merge by hand', ek: ['4.17.C.2'], b: [
      { viz: 'filltable', q: 'Merge `{2, 7, 9}` and `{3, 4, 8}`. Always take the smaller of the two front values. Write the value that is taken in each step.', head: ['step', 'fronts', 'taken'], rows: [['1', '2 and 3', '«2»'], ['2', '7 and 3', '«3»'], ['3', '7 and 4', '«4»'], ['4', '7 and 8', '«7»'], ['5', '9 and 8', '«8»'], ['6', '9 alone', '«9»']], ck: `int[] a = {2, 7, 9};
int[] b = {3, 4, 8};
int x = 0;
int y = 0;
while (x < 3 || y < 3) {
    if (y == 3 || x < 3 && a[x] < b[y]) {
        System.out.println(a[x]);
        x++;
    } else {
        System.out.println(b[y]);
        y++;
    }
}`, why: 'Six elements, five comparisons, one straight walk. That is why merging is cheap.' },
      { sort: ['Selection', 'Insertion', 'Merge'], q: 'Which sort is described?', items: [['is recursive', 2], ['swaps the smallest remaining value into place', 0], ['needs extra space for the merged pieces', 2], ['is quick when the array is almost sorted', 1], ['is much faster than the other two for a million random values', 2]], why: 'Merge sort is the only recursive sort in the course.' }] },

    { h: 'How the exam asks it', rest: ['Why halving wins', 'Binary search calls itself'], b: [
      { ask: 'The array `{2, 5, 8, 11, 14, 17, 20, 23, 26}` is searched for 20 with binary search, using `mid = (low + high) / 2`. Which elements are compared with 20, in order?', t: '4.17', sk: '3.C', look: ['Trace the three numbers', 'Binary search in code'], o: ['14, 20', '14, 23, 20', '14, 17, 20', '2, 5, 8, 11, 14, 17, 20'], why: 'Indices 0 to 8: `mid` is 4 (value 14). Then 5 to 8: `mid` is 6 (value 20).', no: ['`(5 + 8) / 2` is 6, not 7. Integer division rounds down.', 'The second `mid` is 6, not 5.', 'That is linear search.'], v: { lib: 1, e: 'System.out.print(probes(new int[] {2, 5, 8, 11, 14, 17, 20, 23, 26}, 20));' } },
      { ask: 'Merge sort is applied to `{6, 3, 8, 1, 7, 2, 5, 4}`. The array is always split in the middle. What are the two sorted halves just before the **final** merge?', t: '4.17', sk: '3.C', look: ['Merge sort: split, then zip'], o: ['`{1, 3, 6, 8}` and `{2, 4, 5, 7}`', '`{3, 6, 1, 8}` and `{2, 7, 4, 5}`', '`{1, 2, 3, 4}` and `{5, 6, 7, 8}`', '`{6, 3, 8, 1}` and `{7, 2, 5, 4}`'], why: 'The left half contains 6, 3, 8, 1 and the right half 7, 2, 5, 4. Each half is completely sorted before the last merge.', no: ['These are the pairs after the first round of merging.', 'Values change halves only in the final merge.', 'These are the halves before any sorting.'], v: { lib: 1, e: 'System.out.print(halves(new int[] {6, 3, 8, 1, 7, 2, 5, 4}));' } },
      { ask: 'Consider the following code segment. The value 2 is in the array, but the search does not find it. What is the reason?', code: `int[] a = {4, 2, 9, 7, 5};
int low = 0;
int high = a.length - 1;
int found = -1;
while (low <= high && found == -1) {
    int mid = (low + high) / 2;
    if (a[mid] == 2) {
        found = mid;
    } else if (a[mid] < 2) {
        low = mid + 1;
    } else {
        high = mid - 1;
    }
}
System.out.println(found);`, t: '4.17', sk: '4.B', look: ['Binary search in code'], o: ['The array is not sorted, so the search throws away the part that contains 2.', 'The array has an odd number of elements.', 'The loop should run while `low < high`.', '2 is smaller than the value at index 0, and binary search cannot find such values.'], why: 'It looks at 9, goes left, looks at 4, and goes left again. The 2 at index 1 is never compared.', no: ['Binary search works for any length.', 'With `low < high`, this search still looks only at 9 and 4 and prints -1. The `<=` is right, because a part with one element must be checked, too.', 'In a sorted array, every value smaller than `a[0]` is really missing.'], v: 'man' }] }
  ]
});
})();
