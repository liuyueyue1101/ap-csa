(function () {
const RUNS = { 'runs.txt': 'Ana 24 5.0\nBo 31 5.0\nCy 12 2.5\n' };
const PLAY = { 'playlist.csv': 'Neon Rain,Kite,201\nPaper Moon,Vela,188\nLow Tide,Kite,340\n' };
APCSA.lesson('u4-6', {
  topic: '4.6', title: 'Data that outlives the program', full: 'Using Text Files', mins: 65,
  goal: 'Read a text file with `Scanner`, word by word or line by line, and turn the text into values.',
  art: { code: 'Scanner in = new Scanner(\n    new File("runs.txt"));\nwhile (in.hasNext()) {', frag: 1 },
  recap: ['What does `hasNext()` protect you from?', 'What is the difference between `next()` and `nextLine()`?', 'What does `"a,b,c".split(",")` give back?', 'Why does the header say `throws IOException`?', 'How do you turn the text `"201"` into an `int`?'],
  home: 'Write a five-line text file of your own on paper, for example game results. Write the loop that reads it and computes one total.',
  sum: ['`Scanner in = new Scanner(new File("runs.txt"));` opens a file. The method header needs `throws IOException`, and `in.close();` comes at the end.', '`while (in.hasNext())` stops before the program reads past the end.', '`next()` takes the next token, `nextLine()` the rest of the line. `nextInt()`, `nextDouble()` and `nextBoolean()` also convert the token.', 'Wrong type, or a number that is too large for an `int`: `InputMismatchException`. Nothing left: `NoSuchElementException`. (The Java Quick Reference names the first one for a missing number, too. On the exam, follow the reference.)', '`line.split(",")` returns a `String[]`. Turn a piece into a number with `Integer.parseInt` or `Double.parseDouble`.', 'Do not mix `nextLine()` with `next()` or `nextInt()` on the same file.'],
  scenes: [
    { b: ['Variables vanish when a program ends. A **file** stays. Real data sets live in files, so a program has to walk through text and pick out the pieces.'], n: 'This topic is new in the 2025 course, so older books do not have it. Warm-up: which array pattern uses `return false` inside the loop?' },

    { h: 'The reading ritual', ek: ['4.6.A.1', '4.6.A.2', '4.6.A.3', '4.6.A.4', '4.6.A.5', '4.6.A.10'], b: [
      { code: `import java.io.File;
import java.io.IOException;
import java.util.Scanner;

public class ReadRuns {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(new File("runs.txt"));
        // read here
        in.close();
    }
}`, hl: [1, 2, 3, 6, 7, 9] },
      { pairs: [['`new File("runs.txt")`', 'names the file to open'], ['`new Scanner(...)`', 'connects a reader to the file'], ['`throws IOException`', 'says what happens if the file cannot be opened'], ['`in.close()`', 'lets go of the file at the end'], ['`import java.io.File;`', 'makes the class available']], why: 'If the file name is wrong, a program with `throws IOException` stops with an exception. That is the simplest legal way to handle it.' }],
      n: 'The student does not have to memorize the import lines for free-response questions, but must know why throws IOException is needed.' },

    { h: 'A cursor moves through the text', ek: ['4.6.A.6', '4.6.A.9'], b: [
      { step: `Scanner in = new Scanner(new File("runs.txt"));
int minutes = 0;
while (in.hasNext()) {
    String name = in.next();
    int time = in.nextInt();
    double km = in.nextDouble();
    minutes += time;
}
in.close();
System.out.println(minutes);`, files: RUNS, q: 'The box shows the file. Gray text has been read. Each call takes the next **token**: a piece without spaces.', quiz: [{ line: 5, hit: 2, v: 'time', q: 'What will `time` be this time?' }, { line: 3, hit: 4, cond: 1, q: 'Is there anything left to read?' }] },
      { table: [['Method', 'Gives back'], ['`hasNext()`', '`true` if something is left'], ['`next()`', 'the next token as a `String`'], ['`nextInt()`', 'the next token as an `int`'], ['`nextDouble()`', 'the next token as a `double`'], ['`nextBoolean()`', 'the next token as a `boolean`'], ['`nextLine()`', 'the rest of the line as a `String`']] }] },

    { h: 'Ask for the wrong type', ek: ['4.6.A.6'], b: [
      'If the next token has the wrong type, `nextInt()` throws an `InputMismatchException`. If no token is left, `next()` throws a `NoSuchElementException`.',
      { sort: ['Works', 'InputMismatchException', 'NoSuchElementException'], q: 'The file contains only: `Cy 12 2.5`. Each line starts again at the beginning.', items: [
        ['`in.next();`', 0], ['`in.nextInt();`', 1, 'The next token is `Cy`.'], ['`in.next(); in.nextDouble();`', 0, 'The token `12` can be read as `12.0`.'], ['`in.next(); in.nextInt(); in.nextInt();`', 1, '`2.5` is not an `int`.'], ['`in.next(); in.next(); in.next(); in.next();`', 2, 'Only three tokens exist.']], why: 'The order of your calls must match the order of the tokens in the file. `hasNext()` guards against running off the end.' }] },

    { h: 'Lines with commas', ek: ['4.6.A.8'], b: [
      { step: `Scanner in = new Scanner(new File("playlist.csv"));
int total = 0;
while (in.hasNext()) {
    String line = in.nextLine();
    String[] parts = line.split(",");
    total += Integer.parseInt(parts[2]);
}
in.close();
System.out.println(total);`, files: PLAY, q: 'Titles contain spaces, so tokens would break them apart. Read the whole line, then **split** it at the commas.', quiz: [{ line: 5, v: 'parts.1', q: 'What will `parts[1]` be?' }, { line: 9, out: 1 }] },
      { tip: '`split` returns a `String[]`. Everything in it is text, even `"201"`. Convert it with `Integer.parseInt` or `Double.parseDouble`.' }] },

    { h: 'Split and check', ek: ['4.6.A.7', '4.6.A.8'], b: [
      { predict: `String date = "2027-05-12";
String[] p = date.split("-");
System.out.println(p.length);
System.out.println(p[1] + p[2]);
System.out.println(Integer.parseInt(p[1]) + Integer.parseInt(p[2]));`, q: 'Three lines of output.', why: '`p[1] + p[2]` joins two Strings: `0512`. After `parseInt` they are numbers: 5 + 12.' },
      { trap: 'Do not mix `nextLine()` with `nextInt()` or `next()` on the same file. They treat the end of a line differently. The exam never mixes them, and neither should you.' }] },

    { h: 'Write a reader', b: [
      { run: `public static double totalKm(String fileName) throws IOException {
    Scanner in = new Scanner(new File(fileName));
    double total = 0.0;
    // each line of the file: name minutes kilometers

    in.close();
    return total;
}

System.out.println(totalKm("runs.txt"));`, files: RUNS, q: 'Return the sum of the kilometers. Every token must be read, even the ones you do not need.', sol: `public static double totalKm(String fileName) throws IOException {
    Scanner in = new Scanner(new File(fileName));
    double total = 0.0;
    while (in.hasNext()) {
        in.next();
        in.nextInt();
        total += in.nextDouble();
    }
    in.close();
    return total;
}

System.out.println(totalKm("runs.txt"));`, hint: ['Loop with `while (in.hasNext())`.', 'Three reads per pass: `next()`, `nextInt()`, `nextDouble()`.'], win: 'The skipped tokens are read and thrown away. That is normal.' },
      { run: `public static int countBy(String fileName, String artist) throws IOException {
    // each line of the file: title,artist,seconds
    return 0;
}

System.out.println(countBy("playlist.csv", "Kite"));
System.out.println(countBy("playlist.csv", "Vela"));
System.out.println(countBy("playlist.csv", "Nobody"));`, files: PLAY, q: 'Count the songs by one artist.', sol: `public static int countBy(String fileName, String artist) throws IOException {
    Scanner in = new Scanner(new File(fileName));
    int count = 0;
    while (in.hasNext()) {
        String[] parts = in.nextLine().split(",");
        if (parts[1].equals(artist)) {
            count++;
        }
    }
    in.close();
    return count;
}

System.out.println(countBy("playlist.csv", "Kite"));
System.out.println(countBy("playlist.csv", "Vela"));
System.out.println(countBy("playlist.csv", "Nobody"));`, hint: ['Read with `nextLine()` and split at `","`.', 'The artist is `parts[1]`. Compare with `equals`.'], win: 'A file, a loop, a split and a count: this is a complete data program.' }] },

    { h: 'How the exam asks it', rest: ['Ask for the wrong type'], b: [
      { ask: 'The file `temps.txt` is shown below. What is printed by the code segment?', code: `Scanner scan = new Scanner(new File("temps.txt"));
int sum = 0;
int n = 0;
while (scan.hasNext()) {
    int t = scan.nextInt();
    if (t < 75) {
        sum += t;
        n++;
    }
}
System.out.println(sum / n);`, files: { 'temps.txt': '68 71 65\n80\n' }, t: '4.6', sk: '3.C', look: ['A cursor moves through the text'], o: ['68', '71', '204', '3'], why: 'The values below 75 are 68, 71 and 65. Their sum is 204, and 204 / 3 is 68.', no: ['71 is the average of all four values. 80 is not below 75.', '204 is the sum before dividing.', '3 is only the count.'], v: 'out' },
      { ask: 'Each line of `members.txt` has a last name, a first name and an age, separated by semicolons, for example `Lee;Cindy;16`. `line` holds one such line. Which expression gives the first letter of the first name?', t: '4.6', sk: '2.C', look: ['Lines with commas', 'Split and check', 'u4-3/3 When you know the values'], pre: 'String line = "Lee;Cindy;16";', o: ['`line.split(";")[1].substring(0, 1)`', '`line.split(";")[0].substring(0, 1)`', '`line.split(";").substring(1, 2)`', '`line.split(";")[1][0]`'], why: 'The first name is at index 1 of the array, and `substring(0, 1)` is its first letter.', no: ['Index 0 is the last name.', '`split` returns an array, and an array has no `substring` method.', 'A `String` cannot be indexed with brackets.'], v: { own: 1, each: 'System.out.print(#);', b: 'String line = "Lee;Cindy;16";', x: 'C' } },
      { ask: 'Why does the header of a method that opens a file with `new Scanner(new File(name))` usually include `throws IOException`?', t: '4.6', sk: '4.B', look: ['The reading ritual'], o: ['Opening the file can fail, and the compiler wants a plan for that.', 'It creates the file if the file does not exist.', 'It prevents an exception when the file name is wrong.', 'It closes the file when the method ends.'], why: 'Without it (or another way to handle the problem) the code does not compile.', no: ['Nothing is created. A missing file still leads to an exception.', 'The program still stops. The header only announces that it can happen.', 'Closing is the job of `close()`.'], v: 'man' }] }
  ]
});
})();
