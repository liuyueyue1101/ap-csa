APCSA.frq('playlist-gaps', {
  type: 3, title: 'Same artist again', about: 'Find the longest run of neighbors in a list',
  b: ['The `Song` class stores information about one song.', { code: `public class Song {
    /** Returns the name of the artist */
    public String getArtist() { /* implementation not shown */ }

    /** Returns the length of the song in seconds */
    public int getSeconds() { /* implementation not shown */ }
}` }, 'The `Playlist` class keeps the songs in the order in which they are played.', { code: `public class Playlist {
    private ArrayList<Song> songs;

    /**
     * Returns the greatest number of songs in a row by the same artist
     * Preconditions: songs.size() > 0
     *                songs contains no null elements.
     * Postcondition: songs is unchanged.
     */
    public int longestRun() { /* to be implemented */ }
}` }, 'Write the `Playlist` method `longestRun`. A **run** is a group of neighboring songs by the same artist. A single song is a run of length 1.\n\nFor example, suppose `songs` contains songs by these artists.', { table: [['Index', '0', '1', '2', '3', '4', '5', '6'], ['Artist', 'Neon', 'Neon', 'Luma', 'Kite', 'Kite', 'Kite', 'Neon']] }, 'The three Kite songs at the indices 3 to 5 are the longest run, so `longestRun()` should return 3.'],
  pre: `public class Song {
    private String artist;
    public Song(String a) { artist = new String(a); }
    public String getArtist() { return artist; }
    public int getSeconds() { return 180; }
}
public class Playlist {
    private ArrayList<Song> songs;
    public Playlist(String all) { songs = new ArrayList<Song>(); for (String s : all.split(" ")) { songs.add(new Song(s)); } }
    public int size() { return songs.size(); }
/*CODE*/
}`,
  start: `public int longestRun()
{

}`,
  sol: `public int longestRun() {
    int best = 1;
    int run = 1;
    for (int i = 1; i < songs.size(); i++) {
        if (songs.get(i).getArtist().equals(songs.get(i - 1).getArtist())) {
            run++;
        } else {
            run = 1;
        }
        if (run > best) {
            best = run;
        }
    }
    return best;
}`,
  tests: [['example from the text', 'System.out.println(new Playlist("Neon Neon Luma Kite Kite Kite Neon").longestRun());'], ['run at the end', 'System.out.println(new Playlist("A B B A A A A").longestRun());'], ['run at the start', 'System.out.println(new Playlist("A A A B C C").longestRun());'], ['no neighbors match', 'System.out.println(new Playlist("A B A B").longestRun());'], ['one song', 'System.out.println(new Playlist("A").longestRun());'], ['list unchanged', 'Playlist p = new Playlist("A A B"); p.longestRun(); System.out.println(p.size());']],
  rubric: [{ t: '**1.** Visits all neighboring pairs without leaving the bounds', by: ['no neighbors match', 'one song'] }, { t: '**2.** Calls `getArtist` on elements of `songs` and compares with `equals` or `compareTo`, not with `==`', by: ['example from the text'] }, { t: '**3.** Counts the songs of the current run and starts again at 1', by: ['example from the text', 'run at the start'] }, { t: '**4.** Keeps the greatest count so far', by: ['run at the start'] }, { t: '**5.** Returns the right length in all cases (algorithm)' }],
  slips: ['Updating the maximum only when a run **ends** misses a run at the end of the list.', 'In a loop that starts at index 1, `run` and `best` must start at 1. With 0, a run at the beginning of the list is one too small, and a single song gives 0.', '`songs[i]` is array notation. A list needs `songs.get(i)`.', 'The loop from 0 with `get(i + 1)` must stop at `size() - 1`.'],
  wrong: [['misses the last run', `public int longestRun() {
    int best = 1;
    int run = 1;
    for (int i = 1; i < songs.size(); i++) {
        if (songs.get(i).getArtist().equals(songs.get(i - 1).getArtist())) {
            run++;
        } else {
            if (run > best) {
                best = run;
            }
            run = 1;
        }
    }
    return best;
}`], ['uses ==', `public int longestRun() {
    int best = 1;
    int run = 1;
    for (int i = 1; i < songs.size(); i++) {
        if (songs.get(i).getArtist() == songs.get(i - 1).getArtist()) {
            run++;
        } else {
            run = 1;
        }
        best = Math.max(best, run);
    }
    return best;
}`]]
});
