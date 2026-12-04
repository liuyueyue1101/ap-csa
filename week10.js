/* Week 10, Unit 2 Topics 2.7–2.9, AP CSA Fall 2025 CED.
 * Student-facing English; use standard slide(), apCover(), beat reveal.
 * Requires week6.js, week8.js, week9.js loaded before this file. */
function w10code(lines,compact=false){return w9code(lines,compact);}
function w10answer(html){return w9ans(html);}
function w10quiz(title,question,code,opts,key,why){return w6quiz(title,'PREDICT FIRST · REVEAL AFTER ANSWERING',question,code,opts,key,why);}
function w10trace(headers,rows){
 return '<div class="w10-trace" style="--trace-cols:'+headers.length+'">'+
  '<div class="w10-trace-head">'+headers.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>'+
  rows.map(r=>'<div class="w10-trace-row">'+r.map(v=>'<span>'+esc(String(v))+'</span>').join('')+'</div>').join('')+'</div>';
}
function w10three(items){return '<div class="w10-three">'+items.map(([key,value])=>'<div><span>'+esc(key)+'</span><strong>'+esc(value)+'</strong></div>').join('')+'</div>';}
function buildTopic27(l){
 const s=[apCover(l,'2.7','while Loops','A condition is checked before every repetition — even the first.',
  'Sources: CSAwesome2 2.7.1 Three Steps, 2.7.2 tracing, 2.7.3 infinite loops, 2.7.4 applications, 2.7.5 Turtle square, 2.7.7 AP practice. CED 2.7.A/B. Input-controlled sentinel loops are enrichment, not exam tested.')];
 s.push(slide('Retrieve: repeating a plan in pseudocode',
  '<div class="w8-pseudocode">SET laps to 0\nREPEAT until laps is 3:\n    Run a lap\n    Increase laps by 1</div>'+
  '<p class="q">Which event tells us to stop repeating?</p>'+
  w10answer('<p>When the counter reaches 3. Java uses a <b>Boolean condition</b> to control real loops.</p>'),
  'Connect to 2.1 repetition, not Java for syntax.'));
 s.push(slide('An if checks ONCE; a while checks AGAIN',
  '<div class="w10-compare"><div><b>if</b>'+w10code(['if (count < 3) {','  count++;','}'],true)+'</div>'+
  '<div><b>while</b>'+w10code(['while (count < 3) {','  count++;','}'],true)+'</div></div>'+
  '<p class="q">If count starts at 0, how many times is the comparison revisited?</p>'+
  w10answer('<p><code>if</code> tests once. <code>while</code> tests repeatedly until false.</p>'),
  'Same body different control behavior.'));
 s.push(slide('The first complete while loop',
  w10code(['int count = 1;','while (count <= 3) {','    System.out.print(count + " ");','    count++;','}'])+
  '<p class="q">Predict all printed values before seeing the answer.</p>'+
  w10answer('<div class="console-box">1 2 3 </div><p>The next test sees count=4, so the loop stops.</p>'),
  'Actual output contains a trailing space; visible text preserves it poorly, explain spaces were printed after each number.'));
 s.push(slide('Three steps prevent most loop mistakes',
  '<div class="w10-steps"><div>1 <strong>INITIALIZE</strong><code>int n = 1;</code></div>'+
  '<div>2 <strong>TEST</strong><code>while (n &lt;= 3)</code></div>'+
  '<div>3 <strong>UPDATE</strong><code>n++;</code></div></div>'+
  '<p class="scope-note">Initialize before the loop, test in its header, update during the body.</p>',
  'Source CSAwesome three steps. Distinguish all three.'));
 s.push(slide('Trace each entry and the stop test',
  w10code(['int n = 1;','while (n <= 3) {','    System.out.print(n);','    n++;','}'])+
  '<p class="q">At which test does Java stop without running the body?</p>'+
  '<div class="beat">'+w10trace(['Test n','n <= 3?','Print','After n++'],[['1','true','1','2'],['2','true','2','3'],['3','true','3','4'],['4','false','—','4']])+'</div>',
  'One complete trace table reveal. The false test is essential.'));
 s.push(slide('Output is NOT the final counter value',
  w10code(['int n = 1;','while (n <= 3) {','    System.out.print(n);','    n++;','}','System.out.println(n);'])+
  '<p class="q">What appears when the program prints n AFTER the loop?</p>'+
  w10answer('<div class="console-box">1234</div><p>The loop body prints 1,2,3; the post-loop statement prints the final value 4.</p>'),
  'print concatenates no spaces; output exact 1234.'));
 s.push(slide('A while body may execute ZERO times',
  w10code(['int n = 5;','while (n < 3) {','    System.out.println("Inside");','}','System.out.println("Done");'])+
  '<p class="q">Does the word Inside appear at least once?</p>'+
  w10answer('<div class="console-box">Done</div><p>The Boolean test is false before the first iteration.</p>'),
  'AP 2.7.A.3, zero iterations.'));
 s.push(slide('Count down: update and condition must agree',
  w10code(['int n = 4;','while (n > 0) {','    System.out.print(n);','    n--;','}'])+
  '<p class="q">Does the loop move toward stopping, and what prints?</p>'+
  w10answer('<div class="console-box">4321</div><p>n decreases until it becomes 0; 0 is not greater than 0.</p>'),
  'Opposite direction from count-up.'));
 s.push(slide('A step larger than one changes the trace',
  w10code(['int n = 2;','while (n < 10) {','    System.out.print(n + " ");','    n += 3;','}'])+
  '<p class="q">What are the loop-body values of n?</p>'+
  w10answer(w10three([['BODY VALUES','2, 5, 8'],['FIRST FALSE TEST','11'],['ITERATIONS','3']])),
  'No fixed count formula necessary; iterate state values.'));
 s.push(slide('An update BEFORE printing changes output',
  w10code(['int n = 0;','while (n < 3) {','    n++;','    System.out.print(n);','}'])+
  '<p class="q">Compare with printing n BEFORE incrementing. What is printed here?</p>'+
  w10answer('<div class="console-box">123</div><p>The first iteration updates n from 0 to 1 before printing.</p>'),
  'Same final n, different printed values.'));
 s.push(slide('An infinite loop never reaches a false test',
  w10code(['int n = 1;','while (n <= 3) {','    System.out.println(n);','}'])+
  '<p class="q">Why is this an infinite loop rather than a compile-time error?</p>'+
  w10answer('<p>The body never changes <code>n</code>. The test remains true, so printing repeats indefinitely.</p>'),
  'AP 2.7.A.2; do not execute infinite example in class.'));
 s.push(slide('Updating in the wrong direction also traps a loop',
  w10code(['int n = 1;','while (n > 0) {','    n++;','}'])+
  '<p class="q">Does this update bring the counter closer to the intended exit?</p>'+
  w10answer('<p><b>No reliable termination.</b> Increasing a positive int moves away from zero, but Java int eventually overflows and can make n nonpositive. Do not describe this as guaranteed infinite.</p>'),
  'Avoid misinformation: int overflow makes n turn negative after ~2^31 iterations. Explicit teacher nuance.'));
 s.push(slide('Off-by-one: strict vs inclusive bounds',
  w10code(['int n = 1;','while (n < 5) {','    System.out.print(n);','    n++;','}'])+
  '<p class="q">Will 5 print? How many iterations execute?</p>'+
  w10answer(w10three([['PRINTED','1234'],['BODY COUNT','4'],['FIRST FALSE n','5']])),
  'Compare endpoint syntax and count.'));
 s.push(slide('Change ONLY the boundary operator',
  w10code(['int n = 1;','while (n <= 5) {','    System.out.print(n);','    n++;','}'])+
  '<p class="q">What changes compared with the previous loop?</p>'+
  w10answer(w10three([['PRINTED','12345'],['BODY COUNT','5'],['FIRST FALSE n','6']])),
  'One extra iteration: true boundary inclusive.'));
 s.push(slide('A loop can stop on a different condition',
  w10code(['int total = 0;','int step = 0;','while (total < 10) {','    total += 4;','    step++;','}'])+
  '<p class="q">How many steps are needed to cross the target?</p>'+
  w10answer(w10three([['total','12'],['step','3'],['stop test','12 < 10 → false']])),
  'Condition-controlled count not statically obvious from n <= endpoint.'));
 s.push(slide('What happens AFTER the loop?',
  w10code(['int x = 1;','while (x < 8) {','    x *= 2;','}','System.out.println(x);'])+
  '<p class="q">Identify the first value that FAILS the test.</p>'+
  '<div class="beat eval-step">1 → 2 → 4 → 8</div>'+
  '<div class="beat console-box">8</div>',
  'First reveal shows trajectory; second reveals exact output.'));
 s.push(slide('Trace practice — count and accumulator',
  w10code(['int n = 1;','int sum = 0;','while (n <= 4) {','    sum += n;','    n++;','}','System.out.println(sum);'])+
  '<p class="q">What is sum after each pass, and what prints?</p>'+
  '<div class="beat">'+w10trace(['n used','sum after add'],[['1','1'],['2','3'],['3','6'],['4','10']])+'</div>'+
  '<div class="beat console-box">10</div>',
  'Preview the accumulator pattern, main focus of Topic 2.9.'));
 s.push(w10quiz('Practice 1 — zero trips','How many times does this print X?',
  ['int x = 5;','while (x < 5) {','    System.out.print("X");','    x++;','}'],
  ['0','1','5','Forever'],0,'The condition is false at the start.'));
 s.push(w10quiz('Practice 2 — final counter','What does this print?',
  ['int x = 2;','while (x < 17) {','    x *= 2;','}','System.out.println(x);'],
  ['16','17','32','Infinite loop'],2,'The values after updates are 4,8,16,32; 32 is the first value not below 17.'));
 s.push(w10quiz('Practice 3 — off by one','Which test prints values 0, 1, 2, 3 and then stops, assuming n starts at 0 and n++ executes in the body?',null,
  ['n <= 3','n < 3','n >= 3','n == 3'],0,'Starting at 0, <=3 includes 3 and then stops when n becomes 4.'));
 s.push(slide('Coding challenge — safe countdown',
  '<p class="practice-kicker">WRITE & RUN JAVA · INDEPENDENT · 8 MINUTES</p>'+
  '<div class="w10-tasks"><p>Write a complete class <code>Countdown</code>.</p><p>Start <code>count</code> at 5. Use <b>while</b> to print 5, 4, 3, 2, 1 on separate lines.</p><p>After the loop, print <code>Launch!</code> exactly once.</p><p>Test count=1 and count=0 after your first successful run.</p></div>',
  'No solution on challenge slide. Scope: counter initialization, test, update, zero iterations.'));
 s.push(slide('Review — Countdown.java',
  '<p class="q">Open this answer only AFTER the student has run their version.</p>'+
  w10answer(w10code(['public class Countdown {','  public static void main(String[] args) {','    int count = 5;','    while (count > 0) {','      System.out.println(count);','      count--;','    }','    System.out.println("Launch!");','  }','}'],true)+
   '<div class="console-box">5<br>4<br>3<br>2<br>1<br>Launch!</div>'),
  'Complete compiling solution; changing start to 0 skips body but still prints Launch!.'));
 s.push(slide('Extension — draw a square with Turtle',
  '<p class="q">In the <b>CSAwesome Turtle environment</b>, replace four repeated forward/turn pairs with ONE while body that runs four times.</p>'+
  '<div class="w10-tasks"><p>Initialize a side counter.</p><p>Test against four sides.</p><p>Update it on every side.</p></div>'+
  '<p class="scope-note">Turtle is an external teaching library, not a standard JDK class. Use the linked activity.</p>',
  'Reference CSAwesome 2.7.5 Turtle square; do not include a fake standard Java Turtle runnable sample.'));
 s.push(slide('Exit diagnosis — explain each loop decision',
  '<p class="q">Without notes: why can a while loop run zero times? What makes a loop terminate? What is an off-by-one error? How can you find the value after the last iteration?</p>',
  'No visible answer. Four concise oral checks.'));
 s.push(slide('Topic 2.7 — reference and AP practice',resources(l.resources),
  'Read CSAwesome 2.7, especially Three Steps, Tracing, Turtle Square and AP Practice. Input-controlled sentinel loops are optional enrichment.'));
 return s.join('');
}
function buildTopic28(l){
 const s=[apCover(l,'2.8','for Loops','Combine initialization, condition and update in one predictable loop header.',
  'CSAwesome2 2.8.1 three header parts, 2.8.2 counting by steps/backwards, 2.8.3 Turtle polygons, 2.8.5 AP practice. CED 2.8.A.1–3. Show same behavior via while equivalence.')];
 s.push(slide('Retrieve: while has three separate steps',
  w10code(['int i = 0;','while (i < 4) {','    System.out.print(i);','    i++;','}'])+
  '<p class="q">Identify where i is initialized, tested and updated.</p>'+
  w10answer(w10three([['INITIALIZE','int i = 0'],['TEST','i < 4'],['UPDATE','i++']])),
  'Link to 2.7 and motivate compressing control structure.'));
 s.push(slide('One line for all three control steps',
  w10code(['for (int i = 0; i < 4; i++) {','    System.out.print(i);','}'])+
  '<p class="q">Is this a different calculation from the preceding while loop?</p>'+
  w10answer('<div class="console-box">0123</div><p>Same output. The <code>for</code> header contains the three loop-control steps.</p>'),
  'Show equivalence without implying every for is identical to a naive while translation.'));
 s.push(slide('Anatomy of the for loop header',
  '<div class="w10-header"><div><b>INITIALIZE</b><code>int i = 0</code></div><div><b>TEST</b><code>i &lt; 4</code></div><div><b>UPDATE</b><code>i++</code></div></div>'+
  '<p class="q">How many times does initialization execute?</p>'+
  w10answer('<p><b>Once.</b> The Boolean test runs before each body; the update runs after each body.</p>'),
  'Semicolons separate three header parts, no extra semicolon after header.'));
 s.push(slide('Execution cycle: initialize, test, body, update',
  '<div class="w10-cycle"><span>Initialize once</span><span>→ Test</span><span>→ Body</span><span>→ Update</span><span>↺ Test again</span></div>'+
  '<p class="q">When does Java test the condition again after the body?</p>'+
  w10answer('<p><b>After the update.</b> If the next test is false, execution jumps to the statement after the loop.</p>'),
  'CED precise order 2.8.A.2.'));
 s.push(slide('Trace a whole for loop',
  w10code(['for (int i = 2; i < 5; i++) {','    System.out.print(i);','}'])+
  '<p class="q">Which i values enter the body? Include the final failed test.</p>'+
  '<div class="beat">'+w10trace(['Test i','Condition','Body output'],[['2','true','2'],['3','true','3'],['4','true','4'],['5','false','—']])+'</div>',
  'Single table reveal, test i=5 fails.'));
 s.push(slide('The loop-control update is AFTER the body',
  w10code(['for (int i = 1; i <= 3; i++) {','    System.out.print(i);','}'])+
  '<p class="q">Would the first printed number be 1 or 2?</p>'+
  w10answer('<div class="console-box">123</div><p>Body sees 1 before the first i++ update.</p>'),
  'Address frequent off-by-one concept.'));
 s.push(slide('Two counting styles can run the same count',
  '<div class="w10-compare"><div><h3>Start at 0</h3>'+w10code(['for (int i=0; i<5; i++) {','  System.out.print("*");','}'],true)+'</div>'+
  '<div><h3>Start at 1</h3>'+w10code(['for (int i=1; i<=5; i++) {','  System.out.print("*");','}'],true)+'</div></div>'+
  '<p class="q">How many stars does each loop print?</p>'+
  w10answer('<div class="console-box">*****</div><p>Five iterations in each: 0–4 or 1–5.</p>'),
  'Do not double the output panel: each loop individually prints five stars.'));
 s.push(slide('Inclusive counting formula',
  w10code(['for (int i = 3; i <= 9; i++) {','    System.out.print("*");','}'])+
  '<p class="q">How many times does the body execute, with 3 and 9 included?</p>'+
  w10answer(w10three([['FIRST i','3'],['LAST i','9'],['ITERATIONS','9 - 3 + 1 = 7']])),
  'A bounded unit-step loop inclusive count.'));
 s.push(slide('Exclusive bound changes body count',
  w10code(['for (int i = 3; i < 9; i++) {','    System.out.print("*");','}'])+
  '<p class="q">How many stars now, compared with <= 9?</p>'+
  w10answer(w10three([['FIRST i','3'],['LAST i','8'],['ITERATIONS','6']])),
  'One fewer iteration, not same as previous.'));
 s.push(slide('Count backwards with decrement',
  w10code(['for (int i = 5; i >= 1; i--) {','    System.out.print(i);','}'])+
  '<p class="q">What are the exact output characters?</p>'+
  w10answer('<div class="console-box">54321</div><p>Start at 5, test >=1, move downward by one.</p>'),
  'Counter direction matches condition.'));
 s.push(slide('Skip values by changing the update',
  w10code(['for (int i = 2; i <= 10; i += 2) {','    System.out.print(i + " ");','}'])+
  '<p class="q">List the five values seen by the loop body.</p>'+
  w10answer(w10three([['VALUES','2, 4, 6, 8, 10'],['ITERATIONS','5'],['FIRST FALSE','12']])),
  'Update by two, last inclusive bound.'));
 s.push(slide('Count backwards BY TWO',
  w10code(['for (int i = 9; i >= 3; i -= 2) {','    System.out.print(i);','}'])+
  '<p class="q">What prints? Does Java ever print 2?</p>'+
  w10answer('<div class="console-box">9753</div><p>The next value is 1, which fails >=3. The body does not see 2.</p>'),
  'Differing step size and condition.'));
 s.push(slide('The body can execute ZERO times',
  w10code(['for (int i = 5; i < 3; i++) {','    System.out.println("Again");','}','System.out.println("Done");'])+
  '<p class="q">Does the for body run before the first check?</p>'+
  w10answer('<div class="console-box">Done</div><p>Initialization gives i=5, but 5<3 is false immediately.</p>'),
  'Mirrors while zero times, AP CED.'));
 s.push(slide('Changing the wrong direction creates a trap',
  w10code(['for (int i = 5; i >= 1; i++) {','    System.out.println(i);','}'])+
  '<p class="q">Why is this a logic bug, even though syntax compiles?</p>'+
  w10answer('<p>The update goes up, away from the intended stopping boundary. For a Java <code>int</code>, overflow eventually makes this condition false; it is <b>not</b> a guaranteed infinite loop.</p>'),
  'Real Java semantics; no need to run extremely many iterations.'));
 s.push(slide('The for variable may have BLOCK scope',
  w10code(['for (int i = 0; i < 3; i++) {','    System.out.print(i);','}','System.out.println(i);'])+
  '<p class="q">Will this compile? Where was i declared?</p>'+
  w10answer('<b>COMPILE ERROR.</b><p><code>i</code> was declared inside the for header, so it cannot be accessed after the for statement.</p>'),
  'Scope: loop variable scope, revisiting earlier Java variable and method lessons.'));
 s.push(slide('Translate a for into an equivalent while',
  '<p class="q">What while-loop code produces exactly the same values, with no extra body execution?</p>'+
  w10code(['for (int i = 2; i <= 6; i += 2) {','    System.out.print(i);','}'])+
  w10answer(w10code(['int i = 2;','while (i <= 6) {','    System.out.print(i);','    i += 2;','}'],true)+
   '<div class="console-box">246</div>'),
  'CED 2.8.A.3 conversion exercise, includes update inside body.'));
 s.push(slide('If the update is omitted, what happens?',
  w10code(['for (int i = 0; i < 3; ) {','    System.out.println(i);','}'])+
  '<p class="q">Would the body stop after three lines?</p>'+
  w10answer('<p><b>No.</b> It prints 0 repeatedly because i never changes. The update header component may be omitted, but then the body must make progress.</p>'),
  'For header 3 parts optional, semicolons still required; unusual but reference 2.8.1.'));
 s.push(slide('Loop control variable does not have to start at 0',
  w10code(['int product = 1;','for (int n = 3; n < 7; n += 2) {','    product *= n;','}','System.out.println(product);'])+
  '<p class="q">Which values multiply the accumulator?</p>'+
  '<div class="beat eval-step">n = 3, then n = 5</div>'+
  '<div class="beat console-box">15</div>',
  'Multiplier accumulator and jumps. Two meaningful reveals.'));
 s.push(w10quiz('Practice 1 — for iteration count','How many times does this loop print X?',
  ['for (int i = 4; i <= 10; i += 3) {','    System.out.print("X");','}'],
  ['2','3','4','7'],1,'The body values are 4, 7 and 10: three iterations.'));
 s.push(w10quiz('Practice 2 — update after body','What is printed?',
  ['int total = 0;','for (int i = 1; i <= 3; i++) {','    total += i;','}','System.out.println(total);'],
  ['3','4','6','7'],2,'Add 1+2+3 to get 6.'));
 s.push(w10quiz('Practice 3 — wrong exit condition','Which header prints 6, 4, 2 and stops if the body prints i?',
  null,['for (int i=6; i>0; i-=2)','for (int i=6; i>=0; i-=2)','for (int i=2; i<=6; i+=2)','for (int i=6; i>0; i++)'],0,
  'Start at 6, decrease by two; strict >0 excludes zero.'));
 s.push(slide('Coding challenge — steps and running total',
  '<p class="practice-kicker">WRITE COMPLETE JAVA · 8–10 MINUTES</p>'+
  '<div class="w10-tasks"><p>Create a class named <code>StepTotal</code>.</p><p>Use a <b>for</b> loop to visit 2, 4, 6, 8, 10.</p><p>Add each value to <code>total</code>, which must start at zero.</p><p>Print just the total after the loop. Predict the value first.</p></div>',
  'A complete for with increment by two. Solution next slide only.'));
 s.push(slide('Review — StepTotal.java',
  '<p class="q">Open only after running your own complete class.</p>'+
  w10answer(w10code(['public class StepTotal {','  public static void main(String[] args) {','    int total = 0;','    for (int i = 2; i <= 10; i += 2) {','      total += i;','    }','    System.out.println(total);','  }','}'],true)+
   '<div class="console-box">30</div>'),
  '2+4+6+8+10=30; compile for verification.'));
 s.push(slide('CSAwesome challenge — Turtle polygons',
  '<p class="q">Open the linked <b>CSAwesome Turtle drawing challenge</b>. Use one <code>for</code> to draw n sides; each turn is <code>360 / n</code> degrees.</p>'+
  '<div class="w10-tasks"><p>Square: n=4 and turn 90°.</p><p>Triangle: n=3 and turn 120°.</p><p>Hexagon: n=6 and turn 60°.</p></div>'+
  '<p class="scope-note">Turtle requires the special reference environment, not standard Java.</p>',
  'CSAwesome 2.8.3 polygon extension only.'));
 s.push(slide('Exit check — why the update occurs last',
  '<p class="q">Explain from memory: Which part of the <code>for</code> header runs once? Which part is checked before every body? Where does the update execute? How can you rewrite it as a while?</p>',
  'No answer on-screen; concise teacher diagnostic.'));
 s.push(slide('Topic 2.8 free reference + AP practice',resources(l.resources),
  'CSAwesome 2.8.1–2.8.5. Includes Turtle polygons and for/while translation.'));
 return s.join('');
}

function buildTopic29(l){
 const s=[apCover(l,'2.9','Implementing Selection<br>& Iteration Algorithms',
   'Combine selection and loops to solve five families of AP algorithms.',
   'CSAwesome2 Topic 2.9.1 accumulator, 2.9.3 min/max, 2.9.4 divisibility, 2.9.5 digits, 2.9.7 frequency, 2.9.8 prime challenge. CED 2.9.A.1 standard algorithms without data structures.')];
 const p=[
 ['Retrieve: loops can contain decisions',
  w10code(['int matches=0;','for(int n=1;n<=5;n++){','  if(n%2==0)matches++;','}'])+
  '<p class="q">Which n values cause an update?</p>'+
  w10answer(w10three([['MATCHES','2, 4'],['COUNT','2']])),
  'Recall Week 9 conditionals and 2.8 for.'],
 ['The five official standard algorithm families',
  '<div class="w10-patterns"><div><b>1</b> Sum / average</div><div><b>2</b> Minimum / maximum</div><div><b>3</b> Divisibility</div><div><b>4</b> Digit extraction</div><div><b>5</b> Counting a criterion</div></div>'+
  '<p class="scope-note">Use primitive variables, selection and loops; no arrays or other data structures required yet.</p>',
  'Direct CED 2.9.A.1.'],
 ['An accumulator starts at zero for addition',
  w10code(['int sum=0;','for(int i=1;i<=4;i++)sum+=i;','System.out.println(sum);'])+
  '<p class="q">How does sum accumulate from iteration to iteration?</p>'+
  w10answer('<div class="console-box">10</div><p>0+1+2+3+4=10. Zero is the additive identity.</p>'),
  'Source CSAwesome 2.9.1.'],
 ['Trace the changing sum',
  w10code(['int sum=0;','for(int n=2;n<=5;n++)sum+=n;'])+
  '<p class="q">Fill the running total column before revealing it.</p>'+
  '<div class="beat">'+w10trace(['n added','sum'],[['2','2'],['3','5'],['4','9'],['5','14']])+'</div>',
  'Accumulate after each addition.'],
 ['Average needs floating-point division',
  w10code(['int sum=0;','for(int i=1;i<=4;i++)sum+=i;','double avg=(double)sum/4;'])+
  '<p class="q">What does the cast preserve that int / int would lose?</p>'+
  w10answer(w10three([['sum','10'],['int / int','2'],['double average','2.5']])),
  'Revisit Topic 1.5 casting.'],
 ['An empty set has no meaningful average',
  w10code(['int sum=0;','int count=0;','double avg=(double)sum/count;'])+
  '<p class="q">Does this produce a meaningful average?</p>'+
  w10answer('<p>No. This exact double expression yields <code>NaN</code>. Guard with <code>count > 0</code> before calculating an average.</p>'),
  'Do not mislabel this double division as a run-time exception.'],
 ['Initialize maximum VERY low',
  w10code(['int max=Integer.MIN_VALUE;','for(int i=1;i<=5;i++){','  int value=(i*7)%10;','  if(value>max)max=value;','}'])+
  '<p class="q">Why might starting max at 0 produce an incorrect result for negative observations?</p>'+
  w10answer('<p>Every negative number is below zero, so max would wrongly remain zero. Use a low initial sentinel or the first actual value.</p>'),
  'Precondition: at least one observation.'],
 ['Trace maximum without storing observations',
  '<p class="q">Generated values: 7, 4, 1, 8, 5. When does the best-so-far maximum change?</p>'+
  '<div class="beat">'+w10trace(['observed','max after test'],[['7','7'],['4','7'],['1','7'],['8','8'],['5','8']])+'</div>',
  'One table reveal, avoids arrays.'],
 ['Initialize minimum VERY high',
  w10code(['int min=Integer.MAX_VALUE;','for(int i=1;i<=5;i++){','  int v=(i*7)%10;','  if(v<min)min=v;','}','System.out.println(min);'])+
  '<p class="q">Which of the five observations becomes the minimum?</p>'+
  w10answer('<div class="console-box">1</div><p>Only update when a smaller observation appears.</p>'),
  'Opposite tracker comparison.'],
 ['Find the reversed-comparison bug',
  w10code(['int max=Integer.MIN_VALUE;','for(int i=1;i<=5;i++){','  if(i<max)max=i;','}'])+
  '<p class="q">Why does max never change?</p>'+
  w10answer('<p>The test uses <code>&lt;</code> instead of <code>&gt;</code>. Every positive i is greater than MIN_VALUE.</p>'),
  'A logic bug, not a syntax error.'],
 ['Empty input: do NOT report the sentinel',
  '<p class="q">Is Integer.MIN_VALUE genuinely the maximum of zero observations?</p>'+
  w10answer('<p>No. A maximum/minimum algorithm needs at least one observation or an explicit empty-input outcome.</p>'),
  'CED skill 4.B initial conditions.'],
 ['Divisibility is remainder zero',
  w10code(['int n=24, d=6;','boolean divides=n%d==0;'])+
  '<p class="q">What is divides? What precondition is required?</p>'+
  w10answer(w10three([['n % d','0'],['divides','true'],['precondition','d != 0']])),
  'Integer % cannot divide by zero.'],
 ['Search for a divisor with a loop',
  w10code(['int n=21;','boolean found=false;','for(int d=2;d<n;d++){','  if(n%d==0)found=true;','}'])+
  '<p class="q">Will the algorithm find at least one divisor?</p>'+
  w10answer('<p>Yes: both 3 and 7 divide 21. This algorithm requires no early break statement.</p>'),
  'Prime search preview from reference 2.9.4.'],
 ['One is NOT a prime number',
  '<p class="q">If the divisor loop finds no divisor of 1, should an isPrime method return true?</p>'+
  w10answer('<p><b>No.</b> Handle <code>n &lt; 2</code> before searching. Prime numbers must be at least 2.</p>'),
  'Nontrivial prime edge case.'],
 ['The ones digit: % 10',
  w10code(['int n=472;','System.out.println(n%10);'])+
  '<p class="q">Which decimal digit is printed?</p>'+
  w10answer('<div class="console-box">2</div><p>For a nonnegative integer, %10 extracts the rightmost digit.</p>'),
  'First digit technique.'],
 ['Remove the ones digit: / 10',
  w10code(['int n=472;','n/=10;','System.out.println(n);'])+
  '<p class="q">Which part of 472 remains?</p>'+
  w10answer('<div class="console-box">47</div><p>Integer division by ten drops the rightmost digit.</p>'),
  'Second digit technique.'],
 ['Repeat digit extraction',
  w10code(['int n=472;','while(n>0){','  System.out.print(n%10);','  n/=10;','}'])+
  '<p class="q">What order do the digits appear in?</p>'+
  '<div class="beat">'+w10trace(['n before','digit','n after'],[['472','2','47'],['47','7','4'],['4','4','0']])+'</div>'+
  '<div class="beat console-box">274</div>',
  'Two reveals: state table then exact printed sequence.'],
 ['The number zero is a special case',
  '<p class="q">How many times does while(n>0) execute when n=0?</p>'+
  w10answer('<p>Zero iterations. If the algorithm must examine the number 0 as one decimal digit, handle it explicitly.</p>'),
  'Edge condition for digit counting.'],
 ['Sum the digits with an accumulator',
  w10code(['int n=472, sum=0;','while(n>0){','  sum+=n%10;','  n/=10;','}','System.out.println(sum);'])+
  '<p class="q">How does the sum change?</p>'+
  '<div class="beat">'+w10trace(['digit','sum'],[['2','2'],['7','9'],['4','13']])+'</div>'+
  '<div class="beat console-box">13</div>',
  'Combines two standard patterns.'],
 ['Frequency: count matching values',
  w10code(['int count=0;','for(int i=1;i<=15;i++){','  if(i%3==0)count++;','}','System.out.println(count);'])+
  '<p class="q">What contributes to count?</p>'+
  w10answer('<div class="console-box">5</div><p>Only 3, 6, 9, 12 and 15 match.</p>'),
  'Standard frequency algorithm.'],
 ['Sum and frequency are different trackers',
  w10code(['int count=0,total=0;','for(int i=1;i<=6;i++){','  if(i%2==0){','    count++;','    total+=i;','  }','}'])+
  '<p class="q">What are count and total?</p>'+
  w10answer(w10three([['matches','2, 4, 6'],['count','3'],['total','12']])),
  'Same loop updates two pieces of state.'],
 ['Practice — accumulator',
  w10code(['int sum=0;','for(int i=2;i<=8;i+=2)sum+=i;'])+
  '<p class="q">Predict sum without executing Java.</p>'+
  w10answer('<p><b>20.</b> 2+4+6+8.</p>'),
  'AP-style independent short trace.'],
 ['Practice — zero in the middle of digits',
  w10code(['int n=305;','while(n>0){','  System.out.print(n%10);','  n/=10;','}'])+
  '<p class="q">Predict the exact output.</p>'+
  w10answer('<div class="console-box">503</div><p>Extraction proceeds right to left, including the middle zero.</p>'),
  'AP-style digit trace.'],
 ['Coding challenge — count even decimal digits',
  '<p class="practice-kicker">COMPLETE JAVA PROGRAM · INDEPENDENT · 10 MINUTES</p>'+
  '<div class="w10-tasks"><p>Create a class <code>DigitCounter</code> with static method <code>countEvenDigits(int n)</code>.</p>'+
  '<p><b>Precondition:</b> n &gt; 0. Use %10 and /=10, counting digits with digit%2==0.</p>'+
  '<p>In main, print the returned counts for 48271 and 1357. Predict both first.</p></div>',
  'Solution must not appear on task slide.'],
 ['Review — DigitCounter.java',
  '<p class="q">Compare only after writing and running your own complete class.</p>'+
  w10answer(w10code(['public class DigitCounter {','  public static int countEvenDigits(int n) {','    int count=0;','    while(n>0){','      int digit=n%10;','      if(digit%2==0)count++;','      n/=10;','    }','    return count;','  }','  public static void main(String[] args) {','    System.out.println(countEvenDigits(48271));','    System.out.println(countEvenDigits(1357));','  }','}'],true)+
   '<div class="console-box">3<br>0</div>'),
  'One reveal of complete reference solution.'],
 ['CSAwesome extension — prime finder',
  '<p class="q">Open the linked <b>CSAwesome Topic 2.9 Prime Finder</b> challenge. Build isPrime then count prime values in a given interval.</p>'+
  '<div class="w10-tasks"><p>Reject n below 2.</p><p>Loop over divisor candidates.</p><p>Count values satisfying the resulting Boolean method.</p></div>',
  'Reference extension, no preemptive solution.'],
 ['Exit diagnosis — five standard algorithms',
  '<p class="q">Name the changing variable and update for an average, min/max, a divisibility search, decimal digits, and frequency.</p>',
  'Teacher diagnostic; no answer on slide.'],
 ['Topic 2.9 sources & AP practice',
  resources(l.resources),
  'CSAwesome2 Topic 2.9 and CED 2.9.A.']
 ];
 return s.concat(p.map(item=>slide(item[0],item[1],item[2]))).join('');
}

function buildWeek10Practice(l){
 // Original AP-style MCQ bank. Authentic College Board questions are linked by source only.
 const questions=[
 ['2.7','Zero iterations','What is printed?','int n=5;\nwhile(n<5){System.out.print("X");}\nSystem.out.print("Y");',
  ['X','Y','XY','Nothing'],1,'The test 5<5 is false before the first iteration; Y still prints.'],
 ['2.7','Basic count','What is printed?','int n=1;\nwhile(n<=3){System.out.print(n);n++;}',
  ['012','123','1234','234'],1,'The body sees 1,2,3 and stops when n becomes 4.'],
 ['2.7','Final value','What prints AFTER the loop?','int n=1;\nwhile(n<4){n++;}\nSystem.out.println(n);',
  ['3','4','5','Infinite loop'],1,'n rises 1→2→3→4, then the test fails.'],
 ['2.7','Update then print','What is printed?','int n=0;\nwhile(n<3){n++;System.out.print(n);}',
  ['012','123','1234','234'],1,'The update occurs before each print: 1,2,3.'],
 ['2.7','Step by two','What is printed?','int n=1;\nwhile(n<8){System.out.print(n);n+=2;}',
  ['1357','13579','2468','1234567'],0,'The body values are 1,3,5,7; n=9 fails the next test.'],
 ['2.7','Countdown','What is printed?','int n=4;\nwhile(n>1){System.out.print(n);n--;}',
  ['4321','432','321','43'],1,'n=4,3,2 enter; n=1 stops.'],
 ['2.7','Condition-controlled end','How many times does the body execute?','int total=0;\nwhile(total<10){total+=4;}',
  ['2','3','4','10'],1,'The values after the body are 4,8,12: three iterations.'],
 ['2.7','Accumulator','What is printed?','int sum=0,n=1;\nwhile(n<=4){sum+=n;n++;}\nSystem.out.println(sum);',
  ['4','6','10','11'],2,'The accumulator adds 1+2+3+4=10.'],
 ['2.7','Counter from false','What is the final value of n?','int n=10;\nwhile(n<0){n--;}\nSystem.out.println(n);',
  ['-1','0','9','10'],3,'The condition is false immediately, so n stays at 10.'],
 ['2.7','Off-by-one boundary','Which test allows n=0,1,2,3 but NOT n=4, assuming n increments after the body?',null,
  ['n<3','n<=3','n>=3','n==4'],1,'The inclusive condition n<=3 permits 3, then rejects 4.'],
 ['2.7','No update','What happens?','int n=1;\nwhile(n<3){System.out.print("A");}',
  ['One A','Two As','Unbounded repetition of A','Compile-time error'],2,'n never changes and the condition stays true.'],
 ['2.7','Multiplying updates','What is printed?','int n=2;\nwhile(n<20){n*=2;}\nSystem.out.println(n);',
  ['16','20','32','64'],2,'Updates are 4,8,16,32; 32 first fails n<20.'],
 ['2.7','Body statement order','What is printed?','int n=1;\nwhile(n<4){n+=2;System.out.print(n);}',
  ['13','35','135','123'],1,'n increases to 3 then 5; printing comes after each update.'],
 ['2.7','Missing braces','What is printed?','int n=5;\nwhile(n<5)\n  n++;\nSystem.out.print("Done");',
  ['Done','Infinite loop','5','Compile error'],0,'The loop skips its only body and the unconditional print runs.'],
 ['2.7','First failed test','In the following loop, what n value first makes the condition false?','int n=3;\nwhile(n<12){n+=4;}',
  ['7','11','12','15'],3,'n reaches 3,7,11,15; at 15 the condition fails.'],
 ['2.7','While vs if','Which is a true statement about while and if?',null,
  ['Both always execute exactly once','while checks again after each body; if does not','while body always runs once','if repeats until false'],1,'A while repeatedly checks, while an if checks only for its one selection.'],
 // 2.8
 ['2.8','Three parts','Which action happens exactly once in a standard for header?','for(int i=0;i<5;i++){System.out.print(i);}',
  ['Initialization i=0','Condition i<5','Update i++','Body print'],0,'The initialization executes once before the first condition test.'],
 ['2.8','Update timing','When does the update i++ execute in a normal for loop?',null,
  ['Before initializing i','After each complete loop body','Only once before the loop','After the final failed condition test'],1,'The update follows each executed body, then the condition is tested again.'],
 ['2.8','Basic output','What is printed?','for(int i=0;i<4;i++){System.out.print(i);}',
  ['1234','0123','01234','123'],1,'i takes 0,1,2,3; i=4 fails the test.'],
 ['2.8','Inclusive count','How many iterations run?','for(int i=3;i<=8;i++){System.out.print("*");}',
  ['5','6','7','8'],1,'The inclusive integers 3,4,5,6,7,8 yield six iterations.'],
 ['2.8','By three','How many iterations run?','for(int i=2;i<=11;i+=3){System.out.print("*");}',
  ['3','4','5','10'],1,'The body values are 2,5,8,11.'],
 ['2.8','Descending loop','What is printed?','for(int i=6;i>=2;i-=2){System.out.print(i);}',
  ['642','6420','246','65432'],0,'6,4,2 meet the condition; the next value 0 does not.'],
 ['2.8','Zero trips','What prints?','for(int i=5;i<2;i++){System.out.print("A");}\nSystem.out.print("B");',
  ['A','B','AB','Nothing'],1,'The first condition is false; only B prints.'],
 ['2.8','For scope','Why does this program fail to compile?','for(int i=0;i<3;i++){System.out.print(i);}\nSystem.out.println(i);',
  ['The loop is infinite','i was declared in the for header and is out of scope afterward','println cannot print int','The condition is false'],1,'The loop variable declared in the header is not in scope after the statement.'],
 ['2.8','Equivalent while','Which while form is equivalent to the loop below?','for(int i=2;i<=4;i++){System.out.print(i);}',
  ['int i=2; while(i<=4){System.out.print(i);i++;}','int i=2; while(i<4){System.out.print(i);i++;}','int i=2; while(i<=4){i++;System.out.print(i);}','int i=2; while(i<=4){System.out.print(i);}'],0,'Initialization outside, same test, same body, update at the end.'],
 ['2.8','Double update','What is printed?','for(int i=0;i<5;i++){System.out.print(i);i++;}',
  ['01234','024','013','1234'],1,'One i++ occurs inside the body and one in the header, so body values are 0,2,4.'],
 ['2.8','Product accumulator','What is printed?','int p=1;\nfor(int i=2;i<=4;i++){p*=i;}\nSystem.out.println(p);',
  ['9','12','24','16'],2,'2*3*4=24.'],
 ['2.8','Sum of evens','What is printed?','int s=0;\nfor(int n=2;n<=8;n+=2){s+=n;}\nSystem.out.println(s);',
  ['8','16','20','24'],2,'2+4+6+8=20.'],
 ['2.8','Absent update','What is true about this code?','for(int i=0;i<3;){System.out.print(i);}',
  ['It prints 012','It prints 000 and exits','It runs without reaching a false test','It is invalid because the third header part is missing'],2,'The update is syntactically optional; with no body update, i remains 0.'],
 ['2.8','Final external counter','What prints?','int i=0;\nfor(;i<3;i++){}\nSystem.out.println(i);',
  ['2','3','4','Compile error'],1,'i was declared before the loop, so it remains accessible with final value 3.'],
 ['2.8','Inclusive off by one','Which header visits 1 through 5 inclusive?',null,
  ['for(int i=1;i<5;i++)','for(int i=0;i<=5;i++)','for(int i=1;i<=5;i++)','for(int i=5;i<1;i--)'],2,'Starting at 1 with <=5 includes exactly 1,2,3,4,5.'],
 ['2.8','Print before update','What does this print?','for(int i=1;i<7;i*=2){System.out.print(i);}',
  ['124','248','1248','123456'],0,'Body values are 1,2,4; i becomes 8 and fails.'],
 // 2.9
 ['2.9','Sum algorithm','What is printed?','int total=0;\nfor(int i=1;i<=4;i++){total+=i;}\nSystem.out.println(total);',
  ['4','6','10','12'],2,'The accumulator adds 1+2+3+4=10.'],
 ['2.9','Average with cast','What is printed?','int sum=10;\ndouble avg=(double)sum/4;\nSystem.out.println(avg);',
  ['2','2.0','2.5','4.0'],2,'Casting before division preserves 10.0/4=2.5.'],
 ['2.9','Average after int division','What is printed?','int sum=10;\ndouble avg=(double)(sum/4);\nSystem.out.println(avg);',
  ['2.0','2.5','3.0','Compile error'],0,'The integer quotient 10/4=2 is cast afterward, yielding 2.0.'],
 ['2.9','Max tracker','What final max is reported for observations 7,4,1,8,5?','int max=Integer.MIN_VALUE;\n// Update max when each observation is greater',
  ['1','5','7','8'],3,'Eight is the greatest of the observations.'],
 ['2.9','Min tracker','What final min is reported for observations 7,4,1,8,5?','int min=Integer.MAX_VALUE;\n// Update min when each observation is smaller',
  ['1','4','5','8'],0,'One is the smallest observation.'],
 ['2.9','Bad maximum initialization','Why could max=0 be incorrect for a sequence containing only negative integers?',null,
  ['Because all negatives are less than zero, so max may never update','Because Java cannot compare negatives','Because max must always start at 100','Because a for loop cannot process negatives'],0,'A tracker must start at an actual value or a suitable low sentinel.'],
 ['2.9','Divisibility','What is the value of 24 % 6 == 0?',null,
  ['true','false','4','6'],0,'24 is divisible by 6 with remainder zero.'],
 ['2.9','Divisor zero','Which input violates the precondition for n % divisor?',null,
  ['divisor=1','divisor=-1','divisor=0','divisor=6'],2,'Integer remainder by zero throws an ArithmeticException.'],
 ['2.9','Prime special case','Which is NOT a prime number?',null,
  ['2','3','5','1'],3,'Primes must be at least 2; 1 is not prime.'],
 ['2.9','Ones digit','What is printed?','int n=472;\nSystem.out.println(n%10);',
  ['4','7','2','47'],2,'Remainder 10 extracts rightmost digit 2.'],
 ['2.9','Remove digit','What prints?','int n=472;\nn/=10;\nSystem.out.println(n);',
  ['472','47','2','4'],1,'Integer division by 10 discards the units digit.'],
 ['2.9','Digit order','What is printed?','int n=203;\nwhile(n>0){System.out.print(n%10);n/=10;}',
  ['203','302','23','320'],1,'Print rightmost to leftmost digits: 3,0,2.'],
 ['2.9','Sum digits','What is the digit sum of 305 using %10 and /10?',null,
  ['35','8','305','5'],1,'3+0+5=8.'],
 ['2.9','Frequency','How many i values cause count++?','int count=0;\nfor(int i=1;i<=15;i++){\n if(i%3==0)count++;\n}',
  ['3','4','5','6'],2,'3,6,9,12,15: five multiples of three.'],
 ['2.9','Count even digits','How many even digits are in positive integer 48271?',null,
  ['2','3','4','5'],1,'Digits 4,8,2 are even; digits 7,1 are odd.'],
 ['2.9','Count vs sum','For values 2,4,6, how do frequency and sum differ if all three satisfy the criterion?',null,
  ['frequency=12, sum=3','frequency=3, sum=12','both 12','both 3'],1,'Frequency counts matches (3); sum adds their values (12).']
 ];
 const s=[];
 s.push(slide('Official AP questions — Unit 2 Part 2',
  '<p class="practice-kicker">OFFICIAL COLLEGE BOARD SOURCE · QUESTIONS NOT REPRODUCED</p>'+
  '<div class="w10-tasks"><p><a href="https://apclassroom.collegeboard.org/" target="_blank" rel="noopener noreferrer">AP Classroom — Unit 2 Part 2 Progress Check (Topics 2.7–2.12). Choose only 2.7–2.9.</a></p>'+
  '<p><a href="https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf" target="_blank" rel="noopener noreferrer">Official 2025 AP CSA CED and published sample exam questions</a></p>'+
  '<p><a href="https://apcentral.collegeboard.org/courses/ap-computer-science-a/exam/past-exam-questions" target="_blank" rel="noopener noreferrer">College Board released FRQs and scoring (historical questions can span later topics)</a></p></div>'+
  '<p class="scope-note">Official question access stays on official sites. All 48 questions in this deck are original AP-style.</p>',
  'AP Classroom Part 2 2.7–2.12. Do not represent linked older FRQ as 2.7–2.9-specific.'));
 s.push(slide('Public textbook practice — select the matched sections',
  '<p class="practice-kicker">CSAWESOME2 · FREE ORIGINAL SOURCE QUESTIONS</p>'+
  resources([
   {label:'Topic 2.7 — while Loops AP Practice',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-7-while-loops.html',kind:'Public textbook questions'},
   {label:'Topic 2.8 — for Loops AP Practice',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-8-for-loops.html',kind:'Public textbook questions'},
   {label:'Topic 2.9 — Selection/Iteration Algorithm Practice',url:'https://runestone.academy/ns/books/published/csawesome2/topic-2-9-loop-algorithms.html',kind:'Public coding and AP-style questions'},
   {label:'CSAwesome Unit 2 Part 2 Loop MCQ Exercises',url:'https://runestone.academy/ns/books/published/csawesome2/Exercises-loops.html',kind:'Cumulative 2.7–2.12 source; select matched problems'}
  ]),'Public textbook items are not official released College Board exam questions.'));
 for(const [i,x] of questions.entries()){
  const [topic,title,question,code,opts,key,why]=x;
  s.push(w6quiz('Q'+String(i+1).padStart(2,'0')+' — '+esc(title),
   'ORIGINAL AP-STYLE · TOPIC '+topic,question,code,opts,key,why,
   'Commit to one option and explain the trace before the single answer reveal.'));
 }
 return s.join('');
}
