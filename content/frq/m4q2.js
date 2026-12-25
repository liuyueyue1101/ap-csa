APCSA.frq('m4q2', {
  exam: 1, type: 2, title: 'WordChain',
  b: ['The `WordChain` class, which you will write, represents a word game. Every new word must begin with the last letter of the word before it.\n\nA `WordChain` object is created with a `String` parameter, the first word. The score of a new chain is 0.\n\nThe `WordChain` class contains the method `add`. It has a `String` parameter, the next word. The word is accepted if its first letter is equal to the last letter of the current word **and** the word is not equal to the current word.\n- An accepted word becomes the current word, and its length is added to the score.\n- If the word is not accepted, the current word stays the same, and the score goes down by 1. The score never becomes negative.\n\nThe method returns the score after this word.\n\nAll words consist of at least one letter, and all letters are lowercase. The following table shows a sample sequence. The statements appear in a class other than `WordChain`.',
  { table: [['Statement', 'Return value', 'Explanation'], ['`WordChain w = new WordChain("tiger");`', '', 'The current word is "tiger". The score is 0.'], ['`w.add("rabbit");`', '`6`', '"tiger" ends with r. 6 points.'], ['`w.add("snake");`', '`5`', '"rabbit" ends with t, so "snake" is not accepted. One point is lost.'], ['`w.add("tent");`', '`9`', 'The current word is still "rabbit". 4 points more.'], ['`w.add("tent");`', '`8`', 'The same word again is not accepted.'], ['`WordChain v = new WordChain("sun");`', '', 'A second game.'], ['`v.add("apple");`', '`0`', 'Not accepted. The score never becomes negative.'], ['`w.add("toast");`', '`13`', 'The first game goes on. 5 points more.']] },
  'Write the complete `WordChain` class. Your implementation must meet all specifications and conform to the examples.'],
  start: '', sol: `public class WordChain {
    private String current;
    private int score;

    public WordChain(String first) {
        current = first;
        score = 0;
    }

    public int add(String word) {
        String last = current.substring(current.length() - 1);
        if (word.substring(0, 1).equals(last) && !word.equals(current)) {
            current = word;
            score += word.length();
        } else if (score > 0) {
            score--;
        }
        return score;
    }
}`,
  tests: [['one accepted word', 'WordChain w = new WordChain("tiger"); System.out.println(w.add("rabbit"));'], ['accepted words', 'WordChain w = new WordChain("tiger"); System.out.println(w.add("rabbit") + " " + w.add("tent") + " " + w.add("toast"));'], ['wrong first letter', 'WordChain w = new WordChain("tiger"); w.add("rabbit"); System.out.println(w.add("snake")); System.out.println(w.add("tent"));'], ['same word again', 'WordChain w = new WordChain("tar"); w.add("river"); w.add("rat"); w.add("tent"); System.out.println(w.add(new String("tent"))); System.out.println(w.add("t") + " " + w.add("t"));'], ['never negative', 'WordChain v = new WordChain("sun"); v.add("apple"); System.out.println(v.add("kite")); System.out.println(v.add("no")); System.out.println(v.add("no") + " " + v.add("no") + " " + v.add("no"));'], ['two chains', 'WordChain a = new WordChain("ab"); WordChain b = new WordChain("xy"); a.add("bee"); System.out.println(b.add("yes") + " " + a.add("elk"));']],
  rubric: [{ t: '**1.** Class header `public class WordChain` (a missing `public` costs nothing here)', see: ['class'] }, { t: '**2.** All necessary `private` instance variables: the current word and the score', see: ['fields'] }, { t: '**3.** Constructor header `public WordChain(String ...)` without a return type (a missing `public` costs nothing here)', see: ['ctor'] }, { t: '**4.** The constructor stores the first word, and the score starts at 0', by: ['one accepted word'] }, { t: '**5.** Method header `public int add(String ...)`', see: ['method', 'add'] }, { t: '**6.** Compares the last and the first letter correctly (a String never with `==`), rejects the same word, and updates word and score only as described (algorithm)' }, { t: '**7.** Returns the score from within the method, even for a rejected word, without printing it', by: ['one accepted word', 'never negative'] }],
  slips: ['Replacing the current word even when the new one was rejected.', '`current.substring(current.length())` is the empty String.', 'Using `==` for Strings.', 'Taking away a point without asking whether the score is already 0.'],
  wrong: [['rejected word becomes current', `public class WordChain {
    private String current;
    private int score;
    public WordChain(String f) { current = f; }
    public int add(String w) {
        boolean ok = w.substring(0, 1).equals(current.substring(current.length() - 1)) && !w.equals(current);
        current = w;
        if (ok) { score += w.length(); } else if (score > 0) { score--; }
        return score;
    }
}`], ['uses ==', `public class WordChain {
    private String current;
    private int score;
    public WordChain(String f) { current = f; }
    public int add(String w) {
        if (w.substring(0, 1).equals(current.substring(current.length() - 1)) && w != current) { current = w; score += w.length(); }
        else if (score > 0) { score--; }
        return score;
    }
}`], ['negative score', `public class WordChain {
    private String current;
    private int score;
    public WordChain(String f) { current = f; }
    public int add(String w) {
        if (w.substring(0, 1).equals(current.substring(current.length() - 1)) && !w.equals(current)) { current = w; score += w.length(); }
        else { score--; }
        return score;
    }
}`]]
});
