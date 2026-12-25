APCSA.frq('study-group', {
  type: 3, title: 'Study group', about: 'Remove elements from a list and report them',
  b: ['The `Member` class stores information about one member of a study group.', { code: `public class Member {
    /** Returns the name of the member */
    public String getName() { /* implementation not shown */ }

    /** Returns the number of minutes the member studied this week */
    public int getMinutes() { /* implementation not shown */ }
}` }, 'The `StudyGroup` class keeps a list of members.', { code: `public class StudyGroup {
    private ArrayList<Member> members;

    /**
     * Removes every member who studied fewer than goal minutes
     * and returns a list of their names, as described below
     * Precondition: members contains no null elements.
     */
    public ArrayList<String> removeInactive(int goal) { /* to be implemented */ }
}` }, 'Write the `StudyGroup` method `removeInactive`. It removes from `members` all members who studied **fewer than** `goal` minutes. It returns a list with the names of the removed members, in the same order in which they appeared in `members`. If nobody is removed, the returned list is empty.\n\nFor example, suppose `members` contains the following and `removeInactive(60)` is called.', { table: [['Name', 'Ana', 'Ben', 'Cleo', 'Dev', 'Elif'], ['Minutes', '90', '45', '20', '60', '10']] }, 'The method should return `["Ben", "Cleo", "Elif"]`. Afterwards `members` contains Ana and Dev, in this order.'],
  pre: `public class Member {
    private String name;
    private int minutes;
    public Member(String n, int m) { name = n; minutes = m; }
    public String getName() { return name; }
    public int getMinutes() { return minutes; }
}
public class StudyGroup {
    private ArrayList<Member> members;
    public StudyGroup(String[] n, int[] m) { members = new ArrayList<Member>(); for (int i = 0; i < n.length; i++) { members.add(new Member(n[i], m[i])); } }
    public String left() { String s = ""; for (Member m : members) { s += m.getName() + " "; } return s + "(" + members.size() + ")"; }
/*CODE*/
}`,
  start: `public ArrayList<String> removeInactive(int goal)
{

}`,
  sol: `public ArrayList<String> removeInactive(int goal) {
    ArrayList<String> names = new ArrayList<String>();
    int i = 0;
    while (i < members.size()) {
        if (members.get(i).getMinutes() < goal) {
            names.add(members.get(i).getName());
            members.remove(i);
        } else {
            i++;
        }
    }
    return names;
}`,
  tests: [['names from the example', 'StudyGroup g = new StudyGroup(new String[] {"Ana", "Ben", "Cleo", "Dev", "Elif"}, new int[] {90, 45, 20, 60, 10}); System.out.println(g.removeInactive(60));'], ['members who stay', 'StudyGroup g = new StudyGroup(new String[] {"Ana", "Ben", "Cleo", "Dev", "Elif"}, new int[] {90, 45, 20, 60, 10}); g.removeInactive(60); System.out.println(g.left());'], ['everybody leaves', 'StudyGroup g = new StudyGroup(new String[] {"A", "B", "C", "D"}, new int[] {1, 2, 3, 4}); System.out.println(g.removeInactive(50)); System.out.println(g.left());'], ['nobody leaves', 'StudyGroup g = new StudyGroup(new String[] {"A", "B"}, new int[] {60, 70}); System.out.println(g.removeInactive(60)); System.out.println(g.left());']],
  rubric: [{ t: '**1.** Creates an `ArrayList<String>` and returns it', by: ['nobody leaves'] }, { t: '**2.** Calls `getMinutes` on an element from `members.get(i)` and compares it with `goal`', by: ['names from the example'] }, { t: '**3.** Adds the **name** of a removed member to the result, in order', by: ['names from the example'] }, { t: '**4.** Removes elements without skipping any and without leaving the bounds', by: ['everybody leaves'] }, { t: '**5.** Returns the names of all removed members and only of them, and all others stay in `members` (algorithm)' }],
  slips: ['A forward loop that always does `i++` skips the element after a removed one.', 'A backward loop reverses the names. Then use `names.add(0, ...)`.', 'Calling `members.get(i).getName()` after `members.remove(i)`: index `i` already holds the next member. Read the name first, or use the object that `remove(i)` returns.', 'Removing inside an enhanced `for` loop can throw a `ConcurrentModificationException`, and without one it skips the last member.'],
  wrong: [['skips neighbors', `public ArrayList<String> removeInactive(int goal) {
    ArrayList<String> names = new ArrayList<String>();
    for (int i = 0; i < members.size(); i++) {
        if (members.get(i).getMinutes() < goal) {
            names.add(members.remove(i).getName());
        }
    }
    return names;
}`], ['reverse order', `public ArrayList<String> removeInactive(int goal) {
    ArrayList<String> names = new ArrayList<String>();
    for (int i = members.size() - 1; i >= 0; i--) {
        if (members.get(i).getMinutes() < goal) {
            names.add(members.remove(i).getName());
        }
    }
    return names;
}`]]
});
