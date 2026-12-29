(function () {
APCSA.lesson('u4-15', {
  topic: '4.15', title: 'Two ways to tidy up', full: 'Sorting Algorithms', mins: 60,
  goal: 'Show the array after every pass of **selection sort** and **insertion sort**, and tell the two apart.',
  art: { viz: 'sorter', mini: 1, algo: 'selection' },
  recap: ['What does selection sort search for in every pass?', 'After 3 passes of selection sort, what is certain about the first 3 elements?', 'After 3 passes of insertion sort, what is certain about the first 4 elements?', 'Which one is fast when the data is almost sorted?'],
  home: 'Take 8 playing cards. Sort them once by selection and once by insertion. Say each pass aloud.',
  sum: ['**Selection sort**: each pass finds the smallest value of the unsorted part and swaps it to the front of that part.', 'After pass k of a selection sort, the first k elements are the k smallest, in their final places. (If it selects the **largest** value and puts it at the end, the last k are final.)', '**Insertion sort**: each pass slides the next element left into the sorted part. Larger elements move over.', 'After pass k of an insertion sort, the first k + 1 elements are in order, but a smaller value may still come.', 'A selection sort always makes the same number of comparisons. An insertion sort is fast when the data is almost sorted.'],
  scenes: [
    { b: ['Sorted data is easier to search, to read and to compare. The exam never asks you to invent a sort. It shows you one and asks: **what does the array look like after pass 3?**'], n: 'Real cards on the table make this lesson. Do each algorithm with cards first, then on the screen.' },

    { h: 'Selection sort: find the smallest', ek: ['4.15.A.1', '4.15.A.2'], b: [
      { viz: 'sorter', algo: 'selection' },
      'Each pass **selects** the smallest value of the unsorted part and **swaps** it to the front of that part. After the swap, that place is final.'] },

    { h: 'Selection sort, pass by pass', ek: ['4.15.A.2'], b: [
      { side: [[{ code: `for (int j = 0; j < a.length - 1; j++) {
    int min = j;
    for (int k = j + 1; k < a.length; k++) {
        if (a[k] < a[min]) {
            min = k;
        }
    }
    int temp = a[j];
    a[j] = a[min];
    a[min] = temp;
}`, frag: 1, cap: 'The inner loop finds the position of the smallest. The last three lines swap.' }], [{ viz: 'filltable', q: 'Sort `{7, 3, 9, 1, 5}` by selection.', head: ['after pass', 'array'], rows: [['1', '«{1, 3, 9, 7, 5}»'], ['2', '«{1, 3, 9, 7, 5}»'], ['3', '«{1, 3, 5, 7, 9}»'], ['4', '«{1, 3, 5, 7, 9}»']], ck: `int[] a = {7, 3, 9, 1, 5};
for (int j = 0; j < a.length - 1; j++) {
    int min = j;
    for (int k = j + 1; k < a.length; k++) {
        if (a[k] < a[min]) {
            min = k;
        }
    }
    int temp = a[j];
    a[j] = a[min];
    a[min] = temp;
    String s = "{" + a[0];
    for (int i = 1; i < a.length; i++) {
        s += ", " + a[i];
    }
    System.out.println(s + "}");
}`, why: 'In pass 2 the smallest value of the rest is already in place, so nothing moves. The pass still counts.' }]] }] },

    { h: 'Insertion sort: slide it in', ek: ['4.15.A.1', '4.15.A.3'], b: [
      { viz: 'sorter', algo: 'insertion' },
      'Each pass takes the **next** element and slides it left into the sorted part. Larger elements move over. The place is correct for now, but not final: a smaller value may still come.'] },

    { h: 'Insertion sort, pass by pass', ek: ['4.15.A.3'], b: [
      { side: [[{ code: `for (int j = 1; j < a.length; j++) {
    int temp = a[j];
    int k = j - 1;
    while (k >= 0 && a[k] > temp) {
        a[k + 1] = a[k];
        k--;
    }
    a[k + 1] = temp;
}`, frag: 1, cap: 'The while loop shifts larger elements right. The last line drops temp into the gap.' }], [{ viz: 'filltable', q: 'Sort `{7, 3, 9, 1, 5}` by insertion.', head: ['after pass', 'array'], rows: [['1', '«{3, 7, 9, 1, 5}»'], ['2', '«{3, 7, 9, 1, 5}»'], ['3', '«{1, 3, 7, 9, 5}»'], ['4', '«{1, 3, 5, 7, 9}»']], ck: `int[] a = {7, 3, 9, 1, 5};
for (int j = 1; j < a.length; j++) {
    int temp = a[j];
    int k = j - 1;
    while (k >= 0 && a[k] > temp) {
        a[k + 1] = a[k];
        k--;
    }
    a[k + 1] = temp;
    String s = "{" + a[0];
    for (int i = 1; i < a.length; i++) {
        s += ", " + a[i];
    }
    System.out.println(s + "}");
}`, why: 'After pass 1 the first **two** elements are in order. Pass 2 looks at 9, which already fits.' }]] }] },

    { h: 'Which one is it?', ek: ['4.15.A.2', '4.15.A.3'], b: [
      { sort: ['Selection sort', 'Insertion sort'], q: 'The start is always `{6, 4, 8, 2, 5}`. Which algorithm produced each line?', items: [['after pass 1: `{2, 4, 8, 6, 5}`', 0, 'The smallest value of all is already in front.'], ['after pass 1: `{4, 6, 8, 2, 5}`', 1, 'Only the first two have been put in order.'], ['after pass 3: `{2, 4, 6, 8, 5}`', 1, 'The last element has not been looked at yet.'], ['after pass 2: `{2, 4, 8, 6, 5}`', 0]], why: 'Look at the end of the array. In insertion sort it stays untouched until its turn. In selection sort, the front holds the smallest values of the **whole** array.' },
      { exam: 'Quick test after pass `k`, if the selection sort looks for the **smallest** value: look at the first `k` elements. Does a value that is smaller than one of them still stand further back? Then it is insertion sort. Are they the `k` smallest of **all**? Then it fits selection sort.' },
      { tip: 'Both sorts work on an `ArrayList`, too: `a[k]` becomes `list.get(k)`, and `a[j] = x;` becomes `list.set(j, x);`. A selection sort may also select the **largest** value in each pass. Then the **last** `k` elements are the `k` largest, and the quick test above does not work.' }] },

    { h: 'Count the work', b: [
      { run: `int[] a = {1, 2, 3, 4, 5, 6, 7, 8};
int compares = 0;
for (int j = 1; j < a.length; j++) {
    int temp = a[j];
    int k = j - 1;
    while (k >= 0 && a[k] > temp) {
        a[k + 1] = a[k];
        k--;
        compares++;
    }
    if (k >= 0) {
        compares++;
    }
    a[k + 1] = temp;
}
System.out.println(compares);`, q: 'This insertion sort counts its comparisons. Run it, then reverse the numbers in line 1 and run it again. What do you notice?' },
      { think: 'Selection sort would make 28 comparisons for 8 elements, no matter how they are arranged. Why?', a: 'Every pass must look at the whole unsorted part to be sure which value is smallest: 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28. Insertion sort stops as soon as the element fits, so sorted data costs it only 7.' }],
      n: 'Reversed data costs 28 comparisons, as many as selection sort. Sorted data costs only 7.' },

    { h: 'How the exam asks it', rest: ['Count the work'], b: [
      { ask: 'An `int` array contains `{40, 10, 30, 50, 20}`. Selection sort is used to sort it from least to greatest. What are the contents after **two** passes of the outer loop?', t: '4.15', sk: '3.B', look: ['Selection sort, pass by pass', 'Which one is it?'], o: ['`{10, 20, 30, 50, 40}`', '`{10, 30, 40, 50, 20}`', '`{10, 20, 30, 40, 50}`', '`{10, 40, 30, 50, 20}`'], why: 'Pass 1 swaps 40 and 10. Pass 2 swaps 40 and 20.', no: ['This is insertion sort after two passes.', 'The array is not completely sorted yet.', 'This is after only one pass.'], v: { lib: 1, e: 'System.out.print(select(new int[] {40, 10, 30, 50, 20}, 2));' } },
      { ask: 'Insertion sort is applied to `{5, 8, 2, 9, 1}`. Which of the following shows the array after the third element has been inserted into the sorted part?', t: '4.15', sk: '3.B', look: ['Insertion sort, pass by pass', 'Which one is it?'], o: ['`{2, 5, 8, 9, 1}`', '`{1, 2, 5, 8, 9}`', '`{1, 8, 2, 9, 5}`', '`{5, 8, 2, 9, 1}`'], why: 'The third element is 2. It slides past 8 and 5 to the front. 9 and 1 have not been touched.', no: ['That is the finished array.', 'That is selection sort after one pass.', 'That is the array before 2 is inserted.'], v: { lib: 1, e: 'System.out.print(insert(new int[] {5, 8, 2, 9, 1}, 2));' } },
      { ask: 'The code below sorts `a` from least to greatest. Which change makes it sort from **greatest to least**?', code: `for (int j = 0; j < a.length - 1; j++) {
    int m = j;
    for (int k = j + 1; k < a.length; k++) {
        if (a[k] < a[m]) {
            m = k;
        }
    }
    int temp = a[j];
    a[j] = a[m];
    a[m] = temp;
}`, pre: 'int[] a = {4, 1, 3};', t: '4.15', sk: '3.D', look: ['Selection sort, pass by pass'], o: ['Change the condition to `a[k] > a[m]`.', 'Change the header of the outer loop to `for (int j = a.length - 1; j > 0; j--)`.', 'Change `m = k;` to `k = m;`.', 'Exchange the lines `int temp = a[j];` and `a[m] = temp;`.'], why: 'The inner loop then finds the **largest** remaining value and puts it in front.', no: ['The inner loop would still look for the smallest, and some elements would be missed.', 'Then `m` would never change.', 'Then `temp` would be used before it is declared, and the code would not compile.'], v: { lib: 1, own: 1, b: 'int[] a = {40, 10, 30, 50, 20};', mod: [['a[k] < a[m]', 'a[k] > a[m]'], ['int j = 0; j < a.length - 1; j++', 'int j = a.length - 1; j > 0; j--'], ['m = k;', 'k = m;'], ['int temp = a[j];', 'a[m] = TEMP;', 'a[m] = temp;', 'int temp = a[j];', 'TEMP', 'temp']], w: 'System.out.print(show(a));', x: '{50, 40, 30, 20, 10}' } }] }
  ]
});
})();
