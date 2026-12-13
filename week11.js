/* Week 11 / Unit 2 finale: String algorithms, nested iteration, informal run-time.
 * Uses the shared slide(), apCover(), resources(), w10code(), w10answer() and w6quiz().
 * CED 2025 objectives: 2.10.A, 2.11.A, 2.12.A. All practice on site is original. */
function w11code(lines,small=false){return w10code(lines,small);}
function w11reveal(body){return w10answer(body);}
function w11quiz(title,question,code,options,correct,reason,tag='IN CLASS · PREDICT BEFORE REVEAL'){
 return w6quiz(title,tag,question,code,options,correct,reason);
}
function w11grid(items){
 return '<div class="w11-grid">'+items.map(([a,b])=>'<div><span>'+esc(a)+'</span><strong>'+esc(b)+'</strong></div>').join('')+'</div>';
}
function w11source(l){return slide('Exact sources and next steps',resources(l.resources),'Teacher: assign the linked matching CSAwesome chapter and official AP CED section.');}
function w11pages(l,number,coverTitle,coverSub,note,pages){
 return [apCover(l,number,coverTitle,coverSub,note),...pages.map(([t,body,teacher])=>slide(t,body,teacher))].join('');
}
function buildTopic210(l){
 const p=[
 ['Retrieve: the index starts at ZERO',
  w11code(['String text = "JAVA";','System.out.println(text.substring(1, 2));'])+
   '<p class="q">Which single character is selected, and why?</p>'+
   w11reveal('<div class="console-box">A</div><p>Index 1 is the second character; the second substring endpoint is exclusive.</p>'),
  'Warm-up from Topic 1.15. Ask student to point at index positions 0–3.'],
 ['The three AP String algorithm families',
  '<div class="w11-family"><div><b>FIND</b><p>Does a substring satisfy a property?</p></div><div><b>COUNT</b><p>How many substrings match a criterion?</p></div><div><b>REVERSE</b><p>Build a new String in reverse order.</p></div></div>'+
  '<p class="scope-note">Required by AP CSA 2.10.A.1. We will implement each with loops.</p>',
  'Three official required types. Avoid premature arrays or regex.'],
 ['A character is a one-character String here',
  w11code(['String text = "CODE";','String part = text.substring(2, 3);','System.out.println(part);'])+
  '<p class="q">What type does substring return? Which index does it select?</p>'+
  w11reveal('<div class="console-box">D</div><p><code>substring</code> returns a <code>String</code>, not a Java <code>char</code>.</p>'),
  '2.10 uses API methods included in AP Java Quick Reference.'],
 ['Traverse the whole String safely',
  w11code(['String text = "CAT";','for (int i = 0; i < text.length(); i++) {','    System.out.print(text.substring(i, i + 1));','}'])+
  '<p class="q">What is the LAST valid value of i?</p>'+
  w11reveal('<div class="console-box">CAT</div><p>i visits 0, 1 and 2; the final valid index is <code>length() - 1</code>.</p>'),
  'Explain why i<length avoids out-of-bounds substring.'],
 ['An off-by-one String traversal crashes',
  w11code(['String text = "CAT";','for (int i = 0; i <= text.length(); i++) {','    System.out.print(text.substring(i, i + 1));','}'])+
  '<p class="q">What happens on the LAST iteration?</p>'+
  w11reveal('<p><b>RUNTIME ERROR:</b> At i=3, substring(3,4) exceeds the String length 3. The program may have printed CAT first, but does not complete normally.</p>'),
  'Avoid saying the entire output is simply CAT; it terminates abnormally.'],
 ['Recognize a substring property',
  w11code(['String text = "banana";','String piece = text.substring(1, 3);','System.out.println(piece.equals("an"));'])+
  '<p class="q">Is the two-character substring at index 1 equal to "an"?</p>'+
  w11reveal('<div class="console-box">true</div><p>substring(1,3) includes indexes 1 and 2 only.</p>'),
  'Model multi-character substring testing beyond single-character traversal.'],
 ['Find ANY matching character',
  w11code(['String text = "robot";','boolean found = false;','for (int i = 0; i < text.length(); i++) {','    if (text.substring(i, i+1).equals("o")) {','        found = true;','    }','}','System.out.println(found);'])+
  '<p class="q">What changes when the first matching character is seen?</p>'+
  w11reveal('<div class="console-box">true</div><p>One match is enough to make <code>found</code> true, and it remains true.</p>'),
  'Do not introduce break syntax as necessary.'],
 ['Find a two-character substring anywhere',
  w11code(['String text = "cocoa";','boolean found = false;','for (int i = 0; i <= text.length()-2; i++) {','    if (text.substring(i, i+2).equals("co")) {','        found = true;','    }','}'])+
  '<p class="q">Why does the loop stop at <code>length()-2</code>?</p>'+
  w11reveal('<p>A length-2 window needs two valid character positions. Its last possible start is <code>length()-2</code>. The text contains "co" starting at 0.</p>'),
  'General window length k has last start length()-k; k must be positive.'],
 ['A Boolean search needs a clear initial state',
  w11code(['String text = "xyz";','boolean found = false;','for (int i=0; i<text.length(); i++) {','    if (text.substring(i,i+1).equals("a")) found=true;','}'])+
  '<p class="q">What is found after the last character?</p>'+
  w11reveal(w11grid([['found','false'],['matches','0']])+
   '<p>No match ever updates the flag, so it remains false.</p>'),
  'Distinguish no match from empty String output.'],
 ['COUNT is different from FIND',
  w11code(['String text = "banana";','int count = 0;','for (int i=0; i<text.length(); i++) {','    if (text.substring(i,i+1).equals("a")) count++;','}','System.out.println(count);'])+
  '<p class="q">What does count represent after the traversal?</p>'+
  w11reveal('<div class="console-box">3</div><p>Matching positions are 1, 3 and 5. The counter increments once per match.</p>'),
  'Counting criterion frequency, Topic 2.9 transferred to Strings.'],
 ['Trace count without confusing index and value',
  '<p class="q">In "mammal", which zero-based indices contain the String "m"?</p>'+
  '<div class="beat">'+w10trace(['index','0','1','2','3','4','5'],[['letter','m','a','m','m','a','l'],['m count','1','1','2','3','3','3']])+'</div>',
  'One full table reveal. Three m characters at 0,2,3.'],
 ['Count overlapping substrings explicitly',
  w11code(['String text = "aaaa";','int count=0;','for (int i=0; i<=text.length()-2; i++) {','    if (text.substring(i,i+2).equals("aa")) count++;','}','System.out.println(count);'])+
  '<p class="q">Does this count overlapping occurrences?</p>'+
  w11reveal('<div class="console-box">3</div><p>Windows starting at 0, 1 and 2 all equal "aa". This algorithm counts overlaps.</p>'),
  'Clarify definition. If advancing two at a time, it would count non-overlapping matches.'],
 ['Why a zero-length search term needs a precondition',
  '<p class="q">If we count matches of the empty String using a window of length zero, what should the algorithm do?</p>'+
  w11reveal('<p>Specify a <b>nonempty search term</b> as a precondition. A counting algorithm without that assumption needs a separate definition for empty matches.</p>'),
  'FRQ rubric includes precondition target.length()>0.'],
 ['String values do not change in place',
  w11code(['String text = "dog";','text.substring(1);','System.out.println(text);'])+
  '<p class="q">Did calling substring modify text?</p>'+
  w11reveal('<div class="console-box">dog</div><p>Strings are immutable; the returned substring was ignored.</p>'),
  'Use return value/assignment to build a changed String.'],
 ['Reverse with a new accumulator',
  w11code(['String text = "CODE";','String reversed = "";','for (int i=0; i<text.length(); i++) {','    String letter=text.substring(i,i+1);','    reversed=letter+reversed;','}','System.out.println(reversed);'])+
  '<p class="q">Why is each new letter placed on the LEFT?</p>'+
  w11reveal('<div class="console-box">EDOC</div><p>Prepending each visited letter reverses the order while leaving text unchanged.</p>'),
  'Standard 2.10.A.1 reverse algorithm.'],
 ['Trace the reversed accumulator',
  '<p class="q">For the input "DOG", write reversed after each iteration.</p>'+
  '<div class="beat">'+w10trace(['letter','reversed after prepend'],[['D','D'],['O','OD'],['G','GOD']])+'</div>',
  'Different from output-only example; explains state each time.'],
 ['A reverse loop can also walk backward',
  w11code(['String text = "DOG";','String reversed="";','for (int i=text.length()-1; i>=0; i--) {','    reversed+=text.substring(i,i+1);','}','System.out.println(reversed);'])+
  '<p class="q">Why do we append rather than prepend here?</p>'+
  w11reveal('<div class="console-box">GOD</div><p>We already visit the source characters from right to left, so appending preserves reverse order.</p>'),
  'Two valid algorithms, opposite traversal direction.'],
 ['Find and replace with indexOf',
  w11code(['String text="cacao";','int at=text.indexOf("a");','String fixed=text.substring(0,at)+"X"+text.substring(at+1);','System.out.println(fixed);'])+
  '<p class="q">Which occurrence does indexOf select?</p>'+
  w11reveal('<div class="console-box">cXcao</div><p>indexOf selects the first "a" at index 1, and new String concatenation replaces it.</p>'),
  'Reference subsection 2.10.1 while find/replace.'],
 ['A while loop can replace every occurrence',
  w11code(['String text="banana";','while (text.indexOf("a") >= 0) {','    int at=text.indexOf("a");','    text=text.substring(0,at)+"o"+text.substring(at+1);','}','System.out.println(text);'])+
  '<p class="q">Why is this not an infinite loop?</p>'+
  w11reveal('<div class="console-box">bonono</div><p>Every replacement removes one "a". Eventually indexOf("a") returns -1.</p>'),
  'Replacement text must not contain the search term in a way that recreates it.'],
 ['Failure mode: replacement does not make progress',
  w11code(['String text="aaa";','while (text.indexOf("a") >= 0) {','    int at=text.indexOf("a");','    text=text.substring(0,at)+"a"+text.substring(at+1);','}'])+
  '<p class="q">Would the loop stop if text never changes?</p>'+
  w11reveal('<p><b>No.</b> The condition stays true because the replacement does not remove any "a". A terminating algorithm must change the condition-relevant state.</p>'),
  'replace method here illustrates immutable returned String but not essential AP API; prefer not teach as required new method.'],
 ['Practice — substring window edge',
  w11code(['String text="ABCD";','System.out.println(text.substring(2,4));'])+
  '<p class="q">What is the output?</p>'+
  w11reveal('<div class="console-box">CD</div><p>Positions 2 and 3 are included; 4 is excluded.</p>'),
  'Quick index boundary check.'],
 ['Independent FRQ-style challenge: StringAnalyzer',
  '<p class="practice-kicker">WRITE TWO JAVA METHODS · 18 MINUTES · 10-POINT RUBRIC</p>'+
  '<div class="w10-tasks"><p>Implement <code>static int countOccurrences(String text, String target)</code>. Preconditions: text and target are non-null, and target is nonempty. Count <b>overlapping</b> occurrences.</p>'+
  '<p>Implement <code>static String reverse(String text)</code> without arrays or built-in reversing utilities.</p>'+
  '<p>Test countOccurrences("aaaa","aa") → 3 and reverse("Java") → "avaJ".</p></div>',
  'Independent mini-FRQ: no solution shown. Rubric next slide.'],
 ['FRQ review — reference implementation and scoring',
  '<p class="q">Reveal only after the student has written, compiled and tested BOTH methods.</p>'+
  w11reveal(w11code(['public class StringAnalyzer {','  public static int countOccurrences(String text,String target){','    int count=0;','    for(int i=0;i<=text.length()-target.length();i++){','      if(text.substring(i,i+target.length()).equals(target))','        count++;','    }','    return count;','  }','  public static String reverse(String text){','    String reversed="";','    for(int i=0;i<text.length();i++)','      reversed=text.substring(i,i+1)+reversed;','    return reversed;','  }','}'],true)+
  '<p><b>10 points:</b> count initialization 1; valid sliding window 2; content comparison 1; correct increment 1; return count 1; empty reverse accumulator 1; correct traversal 1; prepend 1; return String 1.</p>'),
  'Score method logic separately. The required preconditions eliminate null and empty-target ambiguity.'],
 ['Unit 2 skill checkpoint — without examples',
  '<p class="q">Explain how to (1) detect a matching substring, (2) count matches even when they overlap, and (3) reverse a String. Name the necessary loop boundary for a target of length k.</p>',
  'Teacher: length()-k inclusive, with k>0. No answer on slide.'],
 ['Topic 2.10 references and assigned practice',resources(l.resources),
  'Exact CSAwesome 2.10 while replacement, for traversal and reverse, Cats-and-Dogs challenge; official CED 2.10.A.']
 ];
 return w11pages(l,'2.10','Implementing String<br>Algorithms',
  'Traverse characters, count matches and build new strings.',
  'CED 2.10.A.1: find/identify substrings, count matching substrings, reverse String. CSAwesome 2.10.1 while search/replace; 2.10.2 for/reverse; 2.10.3 Cats/Dogs challenge.',
  p);
}

function buildTopic211(l){
 const p=[
 ['Retrieve: one loop prints one row',
  w11code(['for (int col=1; col<=4; col++) {','    System.out.print("*");','}','System.out.println();'])+
  '<p class="q">How many stars appear on ONE line?</p>'+
  w11reveal('<div class="console-box">****</div><p>A print statement stays on the same line; println moves to a new one.</p>'),
  'Connect 2.8 counted iteration with console output.'],
 ['How do we print MULTIPLE rows?',
  '<p class="q">We already have the code to print one row. What should repeat to create three rows?</p>'+
  '<div class="w11-nest"><div>OUTER: choose a row</div><div>INNER: print every star of that row</div><div>AFTER inner: move to next line</div></div>'+
  w11reveal('<p>Put the one-row loop INSIDE an outer row loop. This is nested iteration.</p>'),
  'Conceptual before presenting code.'],
 ['A complete nested for pattern',
  w11code(['for (int row=1; row<=3; row++) {','    for (int col=1; col<=4; col++) {','        System.out.print("*");','    }','    System.out.println();','}'])+
  '<p class="q">How many lines and how many stars per line?</p>'+
  w11reveal('<div class="console-box">****<br>****<br>****</div><p>3 outer iterations × 4 inner iterations.</p>'),
  'Canonical CSAwesome 2.11 rectangle with changed counts.'],
 ['The inner loop FINISHES before outer advances',
  '<p class="q">Write the order of (row,col) pairs produced by 2 rows and 3 columns.</p>'+
  '<div class="beat">'+w10trace(['order','row','col'],[['1','1','1'],['2','1','2'],['3','1','3'],['4','2','1'],['5','2','2'],['6','2','3']])+'</div>',
  'CED 2.11.A.1 exact execution ordering; six rows of trace in one reveal.'],
 ['Why does the inner loop start over?',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=3; col++) {','        System.out.print(col);','    }','    System.out.println();','}'])+
  '<p class="q">Does the second row begin with col=1 or col=4?</p>'+
  w11reveal('<div class="console-box">123<br>123</div><p>The inner for initializes <code>col=1</code> again for every new outer row.</p>'),
  'Prevents failed reinitialization misconception.'],
 ['Move println INSIDE the inner body',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=3; col++) {','        System.out.println("*");','    }','}'])+
  '<p class="q">How does the shape change when each star uses println?</p>'+
  w11reveal('<div class="console-box">*<br>*<br>*<br>*<br>*<br>*</div><p>Now there are six separate lines, not two rows of three stars.</p>'),
  'A placement change yields distinct output.'],
 ['Move println AFTER the entire outer loop',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=3; col++) {','        System.out.print("*");','    }','}','System.out.println();'])+
  '<p class="q">Are the stars split into two visual rows?</p>'+
  w11reveal('<div class="console-box">******</div><p>All six stars print continuously before the single newline.</p>'),
  'Contrast newline placement.'],
 ['Rectangular nested loops: multiply counts',
  w11code(['for (int r=0; r<4; r++) {','    for (int c=0; c<5; c++) {','        System.out.print("#");','    }','}'])+
  '<p class="q">How many times does the print statement execute?</p>'+
  w11reveal(w11grid([['OUTER','4'],['INNER PER OUTER','5'],['PRINTS','20']])),
  'Only rectangular (independent bounds) can multiply counts blindly.'],
 ['What happens if the OUTER loop has zero trips?',
  w11code(['for (int r=3; r<3; r++) {','    for (int c=0; c<5; c++) {','        System.out.print("#");','    }','}','System.out.print("Done");'])+
  '<p class="q">Can the inner loop run even once?</p>'+
  w11reveal('<div class="console-box">Done</div><p>The outer body is skipped, so the inner loop is never reached.</p>'),
  'Empty range edge case.'],
 ['An outer variable may control the INNER bound',
  w11code(['for (int row=1; row<=4; row++) {','    for (int col=1; col<=row; col++) {','        System.out.print("*");','    }','    System.out.println();','}'])+
  '<p class="q">Are all rows the same length?</p>'+
  w11reveal('<div class="console-box">*<br>**<br>***<br>****</div><p>Inner iterations increase as the outer variable grows.</p>'),
  'Triangular pattern not rectangular; boundary changes every outer iteration.'],
 ['Trace a dependent INNER loop',
  '<p class="q">For <code>col &lt;= row</code> with row=1 through 4, how many inner body executions happen per row?</p>'+
  '<div class="beat">'+w10trace(['row','inner trips','cumulative prints'],[['1','1','1'],['2','2','3'],['3','3','6'],['4','4','10']])+'</div>',
  'Triangular sum 1+2+3+4=10, not 4*4.'],
 ['The row length can DECREASE instead',
  w11code(['for (int row=4; row>=1; row--) {','    for (int col=0; col<row; col++) {','        System.out.print("*");','    }','    System.out.println();','}'])+
  '<p class="q">What shape prints when outer counts downward?</p>'+
  w11reveal('<div class="console-box">****<br>***<br>**<br>*</div><p>Four rows with lengths 4, 3, 2 and 1.</p>'),
  'Reverse triangle and count same 10.'],
 ['Use a conditional INSIDE the inner loop',
  w11code(['for (int row=1; row<=3; row++) {','    for (int col=1; col<=3; col++) {','        if (row==col) System.out.print("X");','        else System.out.print(".");','    }','    System.out.println();','}'])+
  '<p class="q">Where do diagonal Xs appear?</p>'+
  w11reveal('<div class="console-box">X..<br>.X.<br>..X</div><p>Only cells whose row equals col print X.</p>'),
  'Applications to grid-shaped output without introducing 2D arrays.'],
 ['Two independent nested loops produce a rectangle',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=4; col++) {','        System.out.print(row);','    }','    System.out.println();','}'])+
  '<p class="q">Which value changes slowly?</p>'+
  w11reveal('<div class="console-box">1111<br>2222</div><p>row changes only after the inner loop completes.</p>'),
  'Outer is slower-changing variable, inner changes each character.'],
 ['Reversing the nesting changes output order',
  w11code(['for (int col=1; col<=4; col++) {','    for (int row=1; row<=2; row++) {','        System.out.print(row);','    }','    System.out.println();','}'])+
  '<p class="q">Does swapping loop positions preserve the prior output?</p>'+
  w11reveal('<div class="console-box">12<br>12<br>12<br>12</div><p>No. Now there are four lines, with two characters on each line.</p>'),
  'No false equivalence; nested loop order matters.'],
 ['Nested while and for can work together',
  w11code(['int row=1;','while (row<=2) {','    for (int col=1; col<=3; col++)','        System.out.print(row);','    System.out.println();','    row++;','}'])+
  '<p class="q">Must nested loops always be the same kind?</p>'+
  w11reveal('<div class="console-box">111<br>222</div><p>No. A while can contain a for; the execution rule is the same.</p>'),
  'CED says nested iteration statements, not only nested for.'],
 ['A common bug: update the wrong counter',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=3; row++) {','        System.out.print("*");','    }','}'])+
  '<p class="q">Why will the inner loop fail to stop normally?</p>'+
  w11reveal('<p><b>LOGIC ERROR.</b> <code>col</code> never changes, so the inner condition stays true. Java int overflow in row does not repair col; without intervention the loop keeps printing indefinitely.</p>'),
  'The wrong update is row++, not col++; genuine infinite inner loop because col remains 1.'],
 ['Variable scope: col is not available afterward',
  w11code(['for (int row=1; row<=2; row++) {','    for (int col=1; col<=3; col++) {','        System.out.print("*");','    }','    System.out.println(col);','}'])+
  '<p class="q">Does this compile? Where was col declared?</p>'+
  w11reveal('<p><b>COMPILATION ERROR.</b> The inner for header declares col within that loop; col is not in scope after its closing brace.</p>'),
  'Return to 2.8 scope.'],
 ['Practice — rectangular nested output',
  w11code(['for (int r=1; r<=2; r++) {','    for (int c=1; c<=3; c++)','        System.out.print(r+c);','    System.out.println();','}'])+
  '<p class="q">What prints in the first and second rows?</p>'+
  w11reveal('<div class="console-box">234<br>345</div><p>The expression is evaluated with the current row and col in each inner iteration.</p>'),
  'Arithmetic-based nested traversal, not a plain star pattern.'],
 ['Practice — variable inner bound',
  w11code(['int count=0;','for (int i=1; i<=5; i++) {','    for (int j=1; j<i; j++) {','        count++;','    }','}','System.out.println(count);'])+
  '<p class="q">Why is the answer NOT 25?</p>'+
  w11reveal('<div class="console-box">10</div><p>The inner body runs 0,1,2,3,4 times; sum=10.</p>'),
  'Dependent inner limit. One trace yields 10.'],
 ['Coding challenge — Java triangle printer',
  '<p class="practice-kicker">WRITE COMPLETE JAVA · 10 MINUTES</p>'+
  '<div class="w10-tasks"><p>Create class <code>TrianglePrinter</code>.</p><p>Write <code>public static void draw(int rows)</code> using nested loops.</p><p>On line r, print exactly r copies of <code>#</code>. After each line, print a newline.</p><p>In main call draw(4). Then test draw(0) and draw(1).</p></div>',
  'Challenge prompt has no solution. Requires 2.11.A nested iteration.'],
 ['Review — TrianglePrinter.java',
  '<p class="q">Reveal only after compiling and testing your own method.</p>'+
  w11reveal(w11code(['public class TrianglePrinter {','  public static void draw(int rows) {','    for(int r=1; r<=rows; r++){','      for(int c=1; c<=r; c++){','        System.out.print("#");','      }','      System.out.println();','    }','  }','  public static void main(String[] args) {','    draw(4);','  }','}'],true)+
  '<div class="console-box">#<br>##<br>###<br>####</div><p>For rows=0, the outer loop has zero iterations.</p>'),
  'Compilable reference, zero and one row test.'],
 ['CSAwesome Turtle snowflake extension',
  '<p class="q">Use the linked CSAwesome Turtle environment to draw a polygon repeatedly, turning between polygons. Which loop controls the individual sides, and which controls the number of polygons?</p>'+
  '<div class="w11-nest"><div>OUTER: number of polygons</div><div>INNER: sides per polygon</div></div>'+
  '<p class="scope-note">Turtle is an external library, not part of plain Java.</p>',
  'Directly aligned to CSAwesome 2.11.1/2.11.2 extension.'],
 ['Exit diagnosis — predict what really repeats',
  '<p class="q">Why is an inner for initialized each time the outer body starts? Which loop must finish before row changes? What changes for a triangular pattern?</p>',
  'Teacher: inner reinitializes; inner finishes first; bound depends on outer variable.'],
 ['Topic 2.11 references and homework',resources(l.resources),
  'Exact CSAwesome chapter, Turtle snowflakes and official CED 2.11.A.']
 ];
 return w11pages(l,'2.11','Nested<br>Iteration','An inner loop completes before the outer loop advances.',
  'CED 2.11.A.1 inner completes before next outer iteration. CSAwesome 2.11 rectangular output, nested Turtle loops and triangle/snowflakes extension.',
  p);
}

function buildTopic212(l){
 const p=[
 ['Retrieve: trace values before counting work',
  w11code(['int i=1;','while (i<=3) {','    System.out.print("*");','    i++;','}'])+
  '<p class="q">How many times does the print statement execute?</p>'+
  w11reveal(w11grid([['BODY TRIPS','3'],['STARS','3'],['STOP TEST','i = 4']])),
  'Do not count the final failed test as a body execution.'],
 ['What exactly is a statement execution count?',
  '<p class="q">If a statement appears inside a loop, is its execution count necessarily the number of lines in the source file?</p>'+
  w11reveal('<p><b>No.</b> A statement execution count is the number of times that specific statement actually runs. It depends on the path and loop conditions.</p>'),
  'CED 2.12.A.1 core definition.'],
 ['Different statements can run different numbers of times',
  w11code(['int total=0;','for (int i=1;i<=4;i++) {','    total += i;','}','System.out.println(total);'])+
  '<p class="q">How often does total += i execute? How often does println execute?</p>'+
  w11reveal(w11grid([['total += i','4 times'],['println','1 time'],['printed','10']])),
  'Body vs after-loop statement must be counted separately.'],
 ['Count a for loop: use the actual body values',
  w11code(['for (int i=2; i<=10; i+=2) {','    System.out.print("*");','}'])+
  '<p class="q">List all i values BEFORE computing the total work.</p>'+
  '<div class="beat">'+w10trace(['body visit','1','2','3','4','5'],[['i','2','4','6','8','10']])+'</div>'+
  '<div class="beat">'+w11grid([['PRINT COUNT','5'],['LAST BODY i','10']])+'</div>',
  'Use step size 2; simple largest-smallest+1 formula does not apply without adjustment.'],
 ['A false final test does NOT run the body',
  w11code(['int n=0;','while (n<3) {','    System.out.print("X");','    n++;','}'])+
  '<p class="q">How many TRUE checks and how many total condition checks occur?</p>'+
  w11reveal(w11grid([['BODY TRIPS','3'],['TRUE TESTS','3'],['TOTAL TESTS','4']])),
  'Differentiate number of evaluations from number of body statements.'],
 ['An initially false loop still checks once',
  w11code(['int n=4;','while (n<3) {','    System.out.println("Never");','}'])+
  '<p class="q">Body execution count? Number of Boolean checks?</p>'+
  w11reveal(w11grid([['BODY','0'],['TESTS','1']])),
  'An important edge case when comparing counts.'],
 ['A conditional body may execute LESS often',
  w11code(['int count=0;','for (int i=1;i<=6;i++) {','    if (i%2==0) count++;','}'])+
  '<p class="q">How often is the if condition reached? How often does count++ run?</p>'+
  w11reveal(w11grid([['if CHECK','6'],['count++','3'],['FINAL count','3']])),
  'Conditional frequency vs loop iterations.'],
 ['When an if is skipped, the contained statement is skipped',
  w11code(['for (int i=0; i<5; i++) {','    if (i>2) System.out.print("Y");','}'])+
  '<p class="q">Which values execute the print statement?</p>'+
  w11reveal('<div class="console-box">YY</div><p>Only i=3 and i=4 print: the output statement executes twice.</p>'),
  '2 of 5 iterations, select statement precise.'],
 ['Nested rectangular work multiplies',
  w11code(['for (int r=0;r<3;r++) {','    for (int c=0;c<4;c++) {','        System.out.print("*");','    }','}'])+
  '<p class="q">How many actual print calls are made?</p>'+
  w11reveal(w11grid([['OUTER','3'],['INNER PER ROW','4'],['PRINT CALLS','12']])),
  'For independent bounds, counts multiply.'],
 ['But different statements have DIFFERENT counts',
  w11code(['for (int r=0;r<3;r++) {','    for (int c=0;c<4;c++) {','        System.out.print("*");','    }','    System.out.println();','}'])+
  '<p class="q">How many times does print run versus println?</p>'+
  w11reveal(w11grid([['print("*")','12'],['println()','3']])),
  'A newline after inner but inside outer counts rows, not cells.'],
 ['Double the outer loop, what changes?',
  '<p class="q">A 3-row by 4-column grid prints 12 stars. Without changing the inner loop, what happens if outer rows become 6?</p>'+
  w11reveal(w11grid([['BEFORE','3 × 4 = 12'],['AFTER','6 × 4 = 24']])+
   '<p>Doubling the rows doubles the number of prints for this fixed inner loop.</p>'),
  'Informal run-time comparison, no formal Big-O requirement.'],
 ['Doubling BOTH independent bounds',
  '<p class="q">If an n × n nested-loop program prints n² stars, compare n=3 and n=6.</p>'+
  w11reveal(w11grid([['n=3','9 prints'],['n=6','36 prints']])+
   '<p>Doubling both dimensions multiplies the body count by four. This is an informal growth comparison.</p>'),
  'Avoid suggesting 3 -> 6 is four times for arbitrary conditional dependent loops.'],
 ['Not every nested loop is rectangular',
  w11code(['int count=0;','for (int i=1;i<=4;i++) {','    for (int j=1;j<=i;j++) {','        count++;','    }','}'])+
  '<p class="q">Why is 4 × 4 NOT the answer?</p>'+
  w11reveal('<p>Inner trips depend on i: 1+2+3+4 = <b>10</b>. The inner count is not constant.</p>'),
  'Dependent bound exception to the multiplication shortcut.'],
 ['Trace a triangular work total',
  '<p class="q">Count each row and the growing total for i=1 through 5, with j=1 through i.</p>'+
  '<div class="beat">'+w10trace(['outer i','inner trips','running total'],[['1','1','1'],['2','2','3'],['3','3','6'],['4','4','10'],['5','5','15']])+'</div>',
  'Use table then formula later, not mechanical five separate reveals.'],
 ['A useful triangular total formula',
  '<div class="w11-equation">1 + 2 + ... + n = n(n + 1) / 2</div>'+
  '<p class="q">For n=5, does this agree with the trace table?</p>'+
  w11reveal('<p>5×6÷2 = <b>15</b> body executions. The formula applies to the specific 1-to-n accumulation, not every nested loop.</p>'),
  'CSAwesome 2.12.4 nonrectangular loops note; not formal proof.'],
 ['Another dependent bound can start at zero',
  w11code(['int work=0;','for (int i=0;i<4;i++) {','    for (int j=0;j<i;j++) work++;','}','System.out.println(work);'])+
  '<p class="q">How many inner iterations occur for each i?</p>'+
  w11reveal('<div class="console-box">6</div><p>Inner trips: 0,1,2,3. Their sum is 6.</p>'),
  'A triangular pattern that begins with zero trips.'],
 ['A mixed while/for structure still multiplies if rectangular',
  w11code(['int row=0;','while (row<2) {','    for (int col=0; col<3; col++)','        System.out.print("#");','    row++;','}'])+
  '<p class="q">How many times is the print statement executed?</p>'+
  w11reveal(w11grid([['OUTER','2'],['INNER EACH','3'],['PRINTS','6']])),
  'CED nested iteration is not restricted to for/for.'],
 ['Trace a loop that stops on TWO Boolean conditions',
  w11code(['int x=2, y=5;','while (y>2 && x<y) {','    x++;','    y--;','}'])+
  '<p class="q">Record both variables after each executed body, then stop.</p>'+
  '<div class="beat">'+w10trace(['before test x','before test y','condition'],[['2','5','true'],['3','4','true'],['4','3','false']])+'</div>'+
  '<div class="beat">'+w11grid([['BODY TRIPS','2'],['FINAL x','4'],['FINAL y','3']])+'</div>',
  'Adapted to CSAwesome 2.12.1 complex trace, values altered slightly; both short-circuit and execution count.'],
 ['This guards division during the final failed test',
  w11code(['int x=3, divisor=2;','while(divisor!=0 && x/divisor>=0) {','    x++;','    divisor--;','}'])+
  '<p class="q">Will the third condition evaluation divide by zero?</p>'+
  w11reveal('<p><b>No.</b> After two body iterations divisor is 0; <code>&amp;&amp;</code> short-circuits before x/divisor. Body count = 2.</p>'),
  'Connect 2.5 short circuit to run-time tracing.'],
 ['Informal compare: one loop vs nested loops',
  '<p class="q">Program A prints n times. Program B prints n times inside an outer loop also running n times. Which scales faster as n grows?</p>'+
  w11reveal(w11grid([['A','n statements'],['B','n × n statements']])+
   '<p>Program B grows much faster. For this exam topic, compare actual statement counts informally.</p>'),
  'Avoid claiming formal Big-O proofs are required by 2.12.'],
 ['Optional terminology vs required AP skill',
  '<p class="q">Do students need formal asymptotic proofs to answer Topic 2.12 questions?</p>'+
  w11reveal('<p><b>No.</b> The CED explicitly emphasizes counting statement executions and informal comparison. A teacher may mention linear/quadratic growth as optional vocabulary, not as a substitute for tracing.</p>'),
  'Explicit syllabus boundary, no formal O notation requirement stated.'],
 ['Independent analysis challenge — two patterns',
  '<p class="practice-kicker">PAPER TRACE + JAVA VERIFICATION · 10 MINUTES</p>'+
  '<div class="w10-tasks"><p><b>A.</b> Count System.out.print calls when r runs 1–4 and c runs 1–3 for every r.</p>'+
  '<p><b>B.</b> Count System.out.print calls when r runs 1–4 and c runs 1–r.</p>'+
  '<p>Write Java that verifies the count by maintaining a counter. Explain which case is rectangular.</p></div>',
  'Question-only slide; independent tracing required.'],
 ['Review — counts and reference Java',
  '<p class="q">Check your count table before revealing the implementation.</p>'+
  w11reveal(w11code(['public class CountWork {','  public static void main(String[] args) {','    int rectangular=0, triangular=0;','    for(int r=1;r<=4;r++){','      for(int c=1;c<=3;c++) rectangular++;','    }','    for(int r=1;r<=4;r++){','      for(int c=1;c<=r;c++) triangular++;','    }','    System.out.println(rectangular);','    System.out.println(triangular);','  }','}'],true)+
  '<div class="console-box">12<br>10</div><p>A: 4×3=12. B: 1+2+3+4=10.</p>'),
  'Counts executed increments, equivalent to a print call at same location.'],
 ['Unit 2 completion checkpoint',
  '<p class="q">For an unfamiliar loop: (1) trace the exact condition, (2) count individual statement executions, (3) distinguish rectangular from dependent loops, and (4) state what changes with larger bounds.</p>',
  'This finishes Unit 2 syllabus topics. Unit 2 integrated MCQ/FRQ still needed.'],
 ['Topic 2.12 resources and AP Classroom',resources(l.resources),
  'CSAwesome 2.12 trace, iteration counts, POGIL, Loop Analysis Game and Unit 2 Part 2 official progress check.']
 ];
 return w11pages(l,'2.12','Informal Run-Time<br>Analysis',
  'Count actual statement executions before comparing work.',
  'CED 2.12.A.1 informal statement execution counts. CSAwesome 2.12.1 traces, 2.12.2 counts, 2.12.3 POGIL, 2.12.5 game, 2.12.6 Unit 2 review.',
  p);
}

function week11CurrentQuestions(){
 return [
 // 2.10: 14 original String-algorithm questions.
 ['2.10','Substring endpoints','What does this print?','String s="LEVEL";\nSystem.out.println(s.substring(1,4));',
  ['LEV','EVE','VEL','EV'],1,'Indices 1,2,3 are selected; endpoint 4 is exclusive.'],
 ['2.10','Traversal count','How many times does this loop execute its body?','String s="CAB";\nfor(int i=0;i<s.length();i++){System.out.print(i);}',
  ['2','3','4','5'],1,'The valid indices are 0,1,2, so three iterations occur.'],
 ['2.10','indexOf first match','What is printed?','String s="cocoa";\nSystem.out.println(s.indexOf("co"));',
  ['-1','0','1','2'],1,'The first "co" starts at index 0.'],
 ['2.10','indexOf not found','What does this print?','String s="circle";\nSystem.out.println(s.indexOf("z"));',
  ['0','-1','6','Compile error'],1,'indexOf returns -1 when the target is absent.'],
 ['2.10','Count matching letters','What is printed?','String s="ababa";\nint n=0;\nfor(int i=0;i<s.length();i++){\n if(s.substring(i,i+1).equals("a"))n++;\n}\nSystem.out.println(n);',
  ['2','3','4','5'],1,'Characters a occur at indices 0,2,4: three matches.'],
 ['2.10','Overlapping windows','How many matches of "aa" does a sliding length-2 window find in "aaaa"?','',
  ['1','2','3','4'],2,'Overlapping windows start at 0,1,2, giving three matches.'],
 ['2.10','Prepending reverses','What prints?','String s="DOG",rev="";\nfor(int i=0;i<s.length();i++){\n rev=s.substring(i,i+1)+rev;\n}\nSystem.out.println(rev);',
  ['DOG','GOD','DGO','OGD'],1,'Prepending D, O, G produces D, OD, GOD.'],
 ['2.10','Backward traversal','What does this print?','String s="BIRD";\nfor(int i=s.length()-1;i>=0;i--){\n System.out.print(s.substring(i,i+1));\n}',
  ['BIRD','BRID','DRIB','DIRB'],2,'Indices 3,2,1,0 yield D,R,I,B.'],
 ['2.10','Empty String loop','How many times does this execute its body?','String s="";\nfor(int i=0;i<s.length();i++){\n System.out.print("X");\n}',
  ['0','1','2','Forever'],0,'length() is 0, so i<0 is false immediately.'],
 ['2.10','String content comparison','Two new String("cat") objects have the same text. Which expression checks their CONTENTS?','',
  ['a == b','a.equals(b)','a = b','a != b'],1,'String equals compares the sequence of characters, whereas == checks reference identity.'],
 ['2.10','Length-three window boundary','For a String s of length 8, what is the largest valid starting index of substring(i,i+3)?','',
  ['4','5','6','8'],1,'The last length-three window is [5,8); last index is length-3=5.'],
 ['2.10','Find at least one','What is the result?','String s="sun";\nboolean found=s.indexOf("u")>=0;\nSystem.out.println(found);',
  ['true','false','1','Compile error'],0,'The u occurs at index 1, which is >=0.'],
 ['2.10','Replace all target letters','What is printed?','String s="mam";\nwhile(s.indexOf("a")>=0){\n int i=s.indexOf("a");\n s=s.substring(0,i)+"o"+s.substring(i+1);\n}\nSystem.out.println(s);',
  ['mam','mom','moo','Infinite loop'],1,'One a at index 1 is replaced with o; no a remains.'],
 ['2.10','Appending in a forward traversal','What does this produce?','String s="BEE",out="";\nfor(int i=0;i<s.length();i++){\n out=out+s.substring(i,i+1);\n}\nSystem.out.println(out);',
  ['EEB','EBE','BEE','Empty String'],2,'Forward traversal with append preserves the original order, not the reverse.'],
 // 2.11: 12 nested-iteration questions.
 ['2.11','Rectangular total','How many times does the print execute?','for(int r=0;r<2;r++){\n for(int c=0;c<3;c++)System.out.print("*");\n}',
  ['2','3','5','6'],3,'Two outer trips times three inner trips equals six prints.'],
 ['2.11','Printed row variable','What is the output?','for(int r=1;r<=2;r++){\n for(int c=1;c<=2;c++)System.out.print(r);\n System.out.println();\n}',
  ['12 then 12','11 then 22','1 then 2','1122 on one line'],1,'The inner loop prints row number twice, then println ends each row.'],
 ['2.11','Product of counts','How many stars print?','for(int i=1;i<=3;i++){\n for(int j=1;j<=4;j++)System.out.print("*");\n}',
  ['7','9','12','16'],2,'3 outer iterations × 4 inner iterations = 12.'],
 ['2.11','Triangular accumulation','How many stars print?','for(int r=1;r<=3;r++){\n for(int c=1;c<=r;c++)System.out.print("*");\n}',
  ['3','6','9','12'],1,'The inner body counts 1+2+3=6.'],
 ['2.11','Strict dependent bound','What is the final count?','int count=0;\nfor(int i=1;i<=4;i++){\n for(int j=1;j<i;j++)count++;\n}',
  ['4','6','10','16'],1,'Inner iterations are 0,1,2,3; sum is 6.'],
 ['2.11','Newline after outer','How many OUTPUT LINES contain stars?','for(int r=1;r<=2;r++){\n for(int c=1;c<=3;c++)System.out.print("*");\n}\nSystem.out.println();',
  ['1','2','3','6'],0,'Six stars are printed continuously; a single println follows the entire outer loop.'],
 ['2.11','Reinitializing inner counter','What is printed?','for(int r=1;r<=2;r++){\n for(int c=1;c<=3;c++)System.out.print(c);\n System.out.println();\n}',
  ['123 then 123','123 then 456','111 then 222','12 then 123'],0,'The inner for resets c to 1 for each outer iteration.'],
 ['2.11','Descending triangle','How many print calls execute?','for(int r=3;r>=1;r--){\n for(int c=1;c<=r;c++)System.out.print("*");\n}',
  ['3','5','6','9'],2,'Three, then two, then one inner trips: six prints total.'],
 ['2.11','Order changes output','What does this print?','for(int c=1;c<=2;c++){\n for(int r=1;r<=3;r++)System.out.print(r);\n System.out.println();\n}',
  ['123 then 123','111 then 222','12 then 12','123456'],0,'The outer loop repeats an entire 123 row twice.'],
 ['2.11','Diagonal matches','How often does X print?','for(int r=1;r<=3;r++){\n for(int c=1;c<=3;c++){\n  if(r==c)System.out.print("X");\n }\n}',
  ['2','3','6','9'],1,'Only (1,1),(2,2),(3,3) satisfy r==c.'],
 ['2.11','Inner variable scope','Why does this Java code fail to compile?','for(int r=0;r<2;r++){\n for(int c=0;c<2;c++)System.out.print("*");\n System.out.println(c);\n}',
  ['c is outside its declared scope','r is never initialized','Nested loops are not allowed','println cannot print int'],0,'c was declared in the inner for header and is out of scope afterward.'],
 ['2.11','Mixed while and for','How many times does count++ run?','int row=0,count=0;\nwhile(row<2){\n for(int col=0;col<3;col++)count++;\n row++;\n}',
  ['2','3','5','6'],3,'The outer while executes twice and the inner for executes three times per outer trip.'],
 // 2.12: 9 exact statement-execution-analysis questions.
 ['2.12','Body count','How often does System.out.print execute?','for(int i=3;i<8;i++)System.out.print("*");',
  ['4','5','6','8'],1,'i takes values 3,4,5,6,7: five body executions.'],
 ['2.12','Boolean test count','How many times is the while condition evaluated?','int i=0;\nwhile(i<3){\n i++;\n}',
  ['2','3','4','5'],2,'Three true tests plus one final false test: four evaluations.'],
 ['2.12','Different statements','What are the two execution counts (print then println)?','for(int r=0;r<3;r++){\n for(int c=0;c<4;c++)System.out.print("*");\n System.out.println();\n}',
  ['12 and 3','3 and 12','12 and 12','3 and 3'],0,'The inner print executes 3×4 times; newline executes once per outer row.'],
 ['2.12','Conditional count','How often does count++ execute?','int count=0;\nfor(int i=1;i<=7;i++){\n if(i%2==0)count++;\n}',
  ['2','3','4','7'],1,'Only i=2,4,6 satisfy evenness.'],
 ['2.12','Scaling independent loops','An n-by-n pair of loops prints once per cell. If n goes from 3 to 6, how does print count change?','',
  ['From 3 to 6','From 6 to 12','From 9 to 36','From 9 to 18'],2,'Independent n×n inner executions change from 3²=9 to 6²=36.'],
 ['2.12','Dependent sum','How often does count++ execute?','for(int i=1;i<=4;i++){\n for(int j=1;j<=i;j++)count++;\n}',
  ['4','8','10','16'],2,'The inner counts 1+2+3+4=10. Assume count is previously declared.'],
 ['2.12','No body but one check','If n starts at 9, how many BODY and TEST executions occur in while(n<0) with no change beforehand?','',
  ['0 body, 1 test','1 body, 1 test','0 body, 0 tests','9 body, 10 tests'],0,'The first condition is false, so it is checked once and the body is skipped.'],
 ['2.12','Step-two body count','How many times does print execute?','for(int i=2;i<=8;i+=2){System.out.print("*");}',
  ['3','4','5','8'],1,'The body sees i=2,4,6,8: four trips.'],
 ['2.12','Variable pair trace','How many body iterations occur?','int x=2,y=5;\nwhile(y>2 && x<y){\n x++;\n y--;\n}',
  ['1','2','3','4'],1,'States after two iterations are (3,4) and (4,3); then x<y is false.']
 ];
}

function week11CumulativeQuestions(){
 return [
  // Four from Unit 1
  ['1.3','Integer division retrieval','What does Java print?','System.out.println(11 / 4);',
   ['2.75','2','3','Compile error'],1,'Two int operands use integer division, truncating the fractional portion.'],
  ['1.5','Casting retrieval','What is stored in n?','int n=(int)7.9;',
   ['7','8','7.9','Compiler error'],0,'Casting a positive double to int truncates toward zero.'],
  ['1.11','Math method retrieval','Which result is possible for (int)(Math.random()*4)+2?','',
   ['1','2','6','7'],1,'Possible integers are 2,3,4,5.'],
  ['1.15','String index retrieval','What does this print?','String s="ROBOT";\nSystem.out.println(s.substring(2,4));',
   ['OB','BO','OT','BOT'],1,'Indices 2 and 3 contain B and O.'],
  // Four from 2.1–2.3
  ['2.1','Algorithm structure retrieval','Which description represents SELECTION?','',
   ['Repeat three times','If temperature is below freezing, wear gloves','Print a number twice in sequence','Increase count until 10'],1,'Selection chooses a path based on a condition.'],
  ['2.2','Comparison retrieval','What does the expression 9 >= 9 evaluate to?','',
   ['false','true','9','Compiler error'],1,'Greater-than-or-equal includes the boundary.'],
  ['2.3','Independent if retrieval','What is printed?','int n=3;\nif(n>2)n++;\nif(n==4)n++;\nSystem.out.println(n);',
   ['3','4','5','Compile error'],2,'Both if statements are independently tested; n reaches 5.'],
  ['2.3','if-else retrieval','What is printed?','int points=49;\nif(points>=50)System.out.print("Pass");\nelse System.out.print("Try");',
   ['Pass','Try','PassTry','Nothing'],1,'Only the false branch runs because 49<50.'],
  // Four from 2.4–2.6
  ['2.4','Else-if priority retrieval','What is printed?','int x=20;\nif(x>10)System.out.print("A");\nelse if(x>15)System.out.print("B");',
   ['A','B','AB','Nothing'],0,'The first true branch wins, and the rest of the chain is skipped.'],
  ['2.5','AND guard retrieval','What is printed?','int d=0;\nSystem.out.println(d!=0 && 10/d>1);',
   ['true','false','ArithmeticException','Compiler error'],1,'A false left side short-circuits &&, preventing division by zero.'],
  ['2.6','De Morgan retrieval','Which expression is equivalent to !(a || b) for boolean a,b?','',
   ['!a || !b','!a && !b','a && b','a || b'],1,'The negation of OR is AND of the negated operands.'],
  ['2.6','Reference alias retrieval','What is printed?','String a=new String("go");\nString b=a;\nSystem.out.println(a==b);',
   ['true','false','go','Compile error'],0,'b holds the same object reference as a.'],
  // Three from 2.7–2.9
  ['2.7','while endpoint retrieval','What does this print?','int n=1;\nwhile(n<5){n+=2;}\nSystem.out.println(n);',
   ['3','4','5','6'],2,'n becomes 3 then 5, which fails the next n<5 test.'],
  ['2.8','for body count retrieval','How many times does the loop body run?','for(int i=2;i<=8;i+=3){System.out.print("*");}',
   ['2','3','4','6'],1,'i takes 2,5,8, so three iterations.'],
  ['2.9','Digit algorithm retrieval','What is the value of the sum of decimal digits of positive integer 2403?','',
   ['9','6','7','2403'],0,'2+4+0+3=9.']
 ];
}
function buildWeek11Practice(l){
 const current=week11CurrentQuestions(), cumulative=week11CumulativeQuestions();
 // Five interleaved blocks: 7 new + 3 spaced retrieval, so exactly 35/15.
 const mixed=[];
 for(let block=0;block<5;block++){
   for(const q of current.slice(block*7,block*7+7))mixed.push({q,isReview:false});
   for(const q of cumulative.slice(block*3,block*3+3))mixed.push({q,isReview:true});
 }
 const s=[
  slide('Official AP CSA Unit 2 question access',
   '<p class="practice-kicker">OFFICIAL COLLEGE BOARD SOURCES · AUTHENTICITY KEPT SEPARATE</p>'+
   '<div class="w10-tasks"><p><a href="https://apclassroom.collegeboard.org/" target="_blank" rel="noopener noreferrer">AP Classroom — Unit 2 Part 2 Progress Check, Topics 2.7–2.12 (authorized access required)</a></p>'+
   '<p><a href="https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf" target="_blank" rel="noopener noreferrer">Official 2025 AP CSA Course and Exam Description — published sample questions and topic objectives</a></p>'+
   '<p><a href="https://apcentral.collegeboard.org/courses/ap-computer-science-a/exam/past-exam-questions" target="_blank" rel="noopener noreferrer">College Board released AP FRQs and scoring guidelines</a></p></div>'+
   '<p class="scope-note">The 50 questions on subsequent slides are <b>original AP-style</b>, not copied released or restricted College Board questions. Some linked FRQs require later topics.</p>',
   'Official questions remain on official provider pages. Practice is question-only.'),
  slide('CSAwesome chapter and mixed Unit 2 practice sources',
   '<p class="practice-kicker">PUBLIC TEXTBOOK QUESTION BANKS · ORIGINAL PROVIDER LINKS</p>'+
   resources([
     {label:'CSAwesome 2.10 — String Algorithms',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-10-strings-loops.html',kind:'Exact chapter, code tasks and AP-style practice'},
     {label:'CSAwesome 2.11 — Nested Iteration',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-11-nested-loops.html',kind:'Nested for trace questions and Turtle labs'},
     {label:'CSAwesome 2.12 — Informal Run-Time Analysis',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-12-loop-analysis.html',kind:'POGIL, loop counts and Unit 2 review links'},
     {label:'CSAwesome Unit 2 Loops MCQ bank',url:'https://runestone.academy/ns/books/published/csawesome2/Exercises-loops.html',kind:'Public cumulative textbook questions'}
   ]),
   'Assign official Unit 2 Part 2 Check as appropriate; distinguish source-authored questions from on-site originals.')
 ];
 mixed.forEach(({q,isReview},i)=>{
   const [topic,name,prompt,code,options,key,why]=q;
   const kicker=isReview?'ORIGINAL AP-STYLE · SPACED RETRIEVAL · TOPIC '+topic:
     'ORIGINAL AP-STYLE · WEEK 11 · TOPIC '+topic;
   s.push(w11quiz('Q'+String(i+1).padStart(2,'0')+' — '+esc(name),
       prompt,code,options,key,why,kicker));
 });
 return s.join('');
}
