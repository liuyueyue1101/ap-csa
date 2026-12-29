(function () {
APCSA.lesson('u4-16', {
  topic: '4.16', title: 'A method that calls itself', full: 'Recursion', mins: 60,
  goal: 'Trace a **recursive** method call by call, and say what it returns or prints.',
  art: { code: `public static int f(int n) {
    if (n == 0) {
        return 0;
    }
    return n + f(n - 1);
}`, hl: [2, 5], cap: 'an exit, and a smaller copy of the same problem' },
  recap: ['What are the two parts every recursive method needs?', 'What happens without a base case?', 'How many variables called `n` exist while `f(3)` is running at its deepest point?', 'Code after the recursive call: when does it run?'],
  home: 'Trace `f(5)` on paper: write one line per call, then fill in the return values from the bottom up. The exam never asks you to write recursion, only to read it.',
  sum: ['A **recursive** method calls itself. It needs a **base case**, which makes no further call, and a call with a smaller problem.', 'Every call has its own parameters and local variables. Trace them on paper, one line per call.', 'If the base case is never reached, the program ends with a `StackOverflowError`.', 'Code before the recursive call runs on the way down. Code after it runs on the way back, in reverse order.', 'What recursion can do, a loop can do, and the other way around.'],
  scenes: [
    { b: ['Stand in a long line and want to know your position? Ask the person in front of you: "What is your number?" They ask the next one. The first person says "1". Then the answers travel back, plus one each time.\n\nThat is **recursion**.'], n: 'Act it out with three people. The first person is the base case. Reading recursion is on the exam, writing it is not.' },

    { h: 'An exit and a smaller step', ek: ['4.16.A.1'], b: [
      { step: `public static int f(int n) {
    if (n == 0) {
        return 0;
    }
    return n + f(n - 1);
}

System.out.println(f(3));`, q: 'Watch the stack of calls grow, then shrink. Every call waits for the one above it.', quiz: [{ line: 8, out: 1 }] },
      '- **Base case**: the exit. Here `n == 0`. No further call.\n- **Recursive call**: the same method with a smaller problem, `f(n - 1)`.' ] },

    { h: 'Everyone has their own n', ek: ['4.16.A.2'], b: [
      { viz: 'filltable', q: 'Trace `f(4)` from the last scene. Go down first, then fill in the results from the bottom up.', head: ['call', 'returns', 'value'], rows: [['`f(4)`', '4 + f(3)', '«10»'], ['`f(3)`', '3 + f(2)', '«6»'], ['`f(2)`', '2 + f(1)', '«3»'], ['`f(1)`', '1 + f(0)', '«1»'], ['`f(0)`', 'base case', '«0»']], ck: `public static int f(int n) {
    if (n == 0) {
        return 0;
    }
    return n + f(n - 1);
}
for (int i = 4; i >= 0; i--) {
    System.out.println(f(i));
}`, why: 'Each call has its own `n`. The parameter plays the role that the loop variable plays in a loop.' },
      { trap: 'Do not try to hold it in your head. One line per call on paper is faster and safer.' }] },

    { h: 'No exit', ek: ['4.16.A.1'], b: [
      { sort: ['Ends', 'Never ends'], q: 'Which calls reach the base case `if (n == 0) { return 0; }`?', items: [['`f(n - 1)` started with `f(5)`', 0], ['`f(n - 2)` started with `f(5)`', 1, '5, 3, 1, -1, -3 and so on. It jumps over 0.'], ['`f(n / 2)` started with `f(100)`', 0, 'Integer division reaches 0.'], ['`f(n)` started with `f(1)`', 1], ['`f(n + 1)` started with `f(-3)`', 0]], why: 'A recursion that never reaches its base case ends with a `StackOverflowError`.' }] },

    { h: 'Before or after the call?', ek: ['4.16.A.2'], b: [
      { side: [[{ predict: `public static void down(int n) {
    if (n > 0) {
        System.out.print(n + " ");
        down(n - 1);
    }
}

down(4);`, why: 'Print first, then call: the numbers appear on the way **down**.' }], [{ predict: `public static void up(int n) {
    if (n > 0) {
        up(n - 1);
        System.out.print(n + " ");
    }
}

up(4);`, why: 'Call first, then print: every print waits until the smaller calls are finished. The numbers appear on the way **back**.' }]] },
      { key: 'Code before the recursive call runs on the way down. Code after it runs on the way back, in reverse order.' }] },

    { h: 'Recursion and loops', ek: ['4.16.A.3'], b: [
      { cmp: [{ h: 'Recursive', code: `public static int pow2(int n) {
    if (n == 0) {
        return 1;
    }
    return 2 * pow2(n - 1);
}` }, { h: 'With a loop', code: `public static int pow2(int n) {
    int result = 1;
    for (int i = 0; i < n; i++) {
        result = 2 * result;
    }
    return result;
}` }] },
      'Anything recursive can be written with a loop, and the other way around. Recursion is another form of repetition.' ] },

    { h: 'Two calls at once', ek: ['4.16.A.2'], b: [
      { viz: 'calltree', n: 5, q: '`fib(n)` returns `n` if `n < 2`, otherwise `fib(n - 1) + fib(n - 2)`. Open the calls one by one.' },
      { predict: `public static int fib(int n) {
    if (n < 2) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

System.out.println(fib(6));`, why: '0, 1, 1, 2, 3, 5, 8. With two calls, draw a **tree** instead of a list.' }] },

    { h: 'How the exam asks it', rest: ['Two calls at once'], b: [
      { ask: 'Consider the following method. What is returned by `mystery(17)`?', code: `public static int mystery(int n) {
    if (n < 5) {
        return n;
    }
    return 1 + mystery(n - 5);
}`, t: '4.16', sk: '3.C', look: ['Everyone has their own n', 'An exit and a smaller step'], o: ['5', '3', '2', '4'], why: '17, 12, 7, 2. Three calls add 1 each, and the base case returns 2: 3 + 2 is 5.', no: ['3 counts the added ones but forgets the 2 from the base case.', '2 is the value of the base case alone.', 'The base case returns `n`, which is 2, not 1.'], v: { e: 'System.out.println(mystery(17));' } },
      { ask: 'Consider the following method. What is printed by the call `show(1234)`?', code: `public static void show(int n) {
    if (n > 9) {
        show(n / 10);
    }
    System.out.print(n % 10);
}`, t: '4.16', sk: '3.C', look: ['Before or after the call?'], o: ['`1234`', '`4321`', '`1`', '`4`'], why: 'The print comes after the call, so the call with the fewest digits prints first: 1, then 2, 3, 4.', no: ['That would be the result with the print before the call.', 'The waiting calls still have to print.', 'The first call prints last, after all the others.'], v: { e: 'show(1234);' } },
      { ask: 'For which value of `n` does the call `g(n)` lead to infinite recursion?', code: `public static int g(int n) {
    if (n == 1) {
        return 0;
    }
    return 1 + g(n - 3);
}`, t: '4.16', sk: '4.B', look: ['No exit'], o: ['6', '1', '4', '10'], why: '6, 3, 0, -3 and so on. It never equals 1.', no: ['This is the base case itself.', '4, 1. It stops.', '10, 7, 4, 1. It stops.'], v: { each: 'g(#);', stops: 1 } }] }
  ]
});
})();
