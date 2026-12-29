APCSA.lesson('u4-2', {
  topic: '4.2', title: 'One value at a time', full: 'Introduction to Using Data Sets', mins: 35,
  goal: 'Plan how to answer a question about a data set by looking at **one value at a time**.',
  art: { viz: 'cards', mini: 1 },
  recap: ['How many values does a loop look at in one pass?', 'What do you have to remember while searching for the largest value?', 'What is a trace table for?', 'When can two data sets be combined?'],
  home: 'Write the numbered steps, in English, for finding the **shortest** word in a list. Trace them with five words.',
  sum: ['A **data set** is a collection of specific pieces of information. A program sees **one value at a time** and knows only what it stored in a variable.', 'A plan has three parts: what to store before the loop, what to do with each value, and what to answer at the end.', 'Largest value: store the first one, compare each new one, replace when the new one is larger.', 'A **trace table** shows what the variables hold after each value.', 'Check first whether the data can answer the question at all. Two data sets can be combined when they share a column, for example an ID.'],
  scenes: [
    { b: ['You can glance at eight numbers and see the biggest. A program cannot glance. It sees **one value at a time**, and it knows only what it chose to remember.'], n: 'Pairs with 4.1 in one session. No arrays yet: this lesson is about the idea behind every loop in Unit 4.' },

    { h: 'Find the largest without looking back', ek: ['4.2.A.2'], b: [
      { viz: 'cards', q: 'Each card is shown once. You may remember **one** number. At each card, decide: keep your number, or replace it?' },
      'You just ran the maximum algorithm. Remember the first value, compare each new one, replace when the new one is larger.'] },

    { h: 'Plan it with a table', ek: ['4.2.A.1', '4.2.A.3'], b: [
      'A **data set** is a collection of specific pieces of information. A small table shows what your variables hold after each value.',
      { viz: 'filltable', q: 'Daily steps, in thousands: 6, 11, 4, 12, 9. Count the days with 10 or more, and keep a running total. Fill in the table.', head: ['value', 'count', 'total'], rows: [['start', '0', '0'], ['6', '«0»', '«6»'], ['11', '«1»', '«17»'], ['4', '«1»', '«21»'], ['12', '«2»', '«33»'], ['9', '«2»', '«42»']], ck: `int c = 0;
int t = 0;
for (int x : new int[] {6, 11, 4, 12, 9}) {
    if (x >= 10) {
        c++;
    }
    t += x;
    System.out.println(c + "\\n" + t);
}`, why: 'The last row holds the answers: 2 days and 42 thousand steps. Every trace in this unit works like this.' }] },

    { h: 'From a question to a plan', ek: ['4.2.A.2'], b: [
      { order: ['set best to the first time', 'for each time in the data set {', 'if this time is smaller than best {', 'set best to this time', '}', '}', 'report best'], extra: ['set best to 0'], frag: 1, q: 'Build the plan for finding the **fastest** (smallest) race time. One line is a trap.', why: 'Starting at 0 would be wrong: no real time is below 0, so 0 would win. Start with the **first real value**.' }],
      n: 'Ask what happens with "set best to 0" for the times 24, 26, 25. This exact mistake appears in a sample question of the course description.' },

    { h: 'Can this data answer it?', ek: ['4.2.A.3'], b: [
      { side: [[{ table: [['Song ID', 'Title', 'Seconds', 'Plays'], ['S1', 'Neon Rain', '201', '5400'], ['S2', 'Paper Moon', '188', '12050'], ['S3', 'Low Tide', '340', '760'], ['S4', 'Rocket Dog', '175', '9900']] }], [{ sort: ['Yes', 'Needs more data'], q: 'Can a program answer it with this table alone?', items: [['Which song was played most?', 0], ['What is the average length?', 0], ['Which artist has the most songs?', 1, 'There is no artist column.'], ['How many songs are longer than 200 seconds?', 0], ['Was Neon Rain played more this month than last month?', 1, 'The plays are not split by month.']], why: 'Before coding, point at the column each step will read. No column, no algorithm.' }]] },
      'Two data sets can be combined when they **share a column**, for example a song ID. The ID in one set leads you to the matching entry in the other.'] },

    { h: 'How the exam asks it', rest: ['Plan it with a table'], b: [
      { ask: 'A shop has two data sets. Data set 1 has one entry per sale: product ID and date. Data set 2 has one entry per product: product ID, name and price. Which question needs **both** data sets?', t: '4.2', sk: '1.B', look: ['Can this data answer it?'], o: ['What was the total income on March 3?', 'On which date were the most products sold?', 'What is the name of the most expensive product?', 'How many different products does the shop offer?'], why: 'The sales on March 3 come from data set 1 and their prices from data set 2, linked by product ID.', no: ['Data set 1 is enough: count its entries for each date.', 'Names and prices are both in data set 2.', 'Counting the entries of data set 2 is enough.'], v: 'man' },
      { ask: 'The steps below are applied to the values 7, 3, 9, 4 in that order.\n\n1. Set `x` to the first value.\n2. For each remaining value, if the value is less than `x`, set `x` to the value.\n3. Report `x`.\n\nWhat is reported?', t: '4.2', sk: '1.B', look: ['From a question to a plan', 'Find the largest without looking back'], o: ['3', '4', '7', '9'], why: '`x` goes 7, 3, 3, 3. The steps find the minimum.', no: ['4 is the last value, but it is not less than 3.', '7 is replaced as soon as 3 is seen.', '9 would be reported if step 2 said "greater".'], v: { code: 'int x = 7; for (int v : new int[] {3, 9, 4}) { if (v < x) { x = v; } } System.out.print(x);' } }] }
  ]
});
