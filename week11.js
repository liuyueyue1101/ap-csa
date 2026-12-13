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
  w11code(['String text="aaa";','while (text.indexOf("a") >= 0) {','    text=text.replace("a","a");','}'])+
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
