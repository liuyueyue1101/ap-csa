APCSA.frq('m4q3', {
  exam: 1, type: 3, title: 'TaskBoard',
  b: ['The `Task` class stores information about one task.', { code: `public class Task {
    /** Returns the title of the task */
    public String getTitle() { /* implementation not shown */ }

    /** Returns the priority; a greater number is more important */
    public int getPriority() { /* implementation not shown */ }
}` }, 'The `TaskBoard` class keeps tasks in order, from the greatest priority to the smallest.', { code: `public class TaskBoard {
    private ArrayList<Task> tasks;

    /**
     * Adds a task in the right place or replaces a task,
     * as described below
     * Preconditions: tasks is ordered from the greatest priority to
     *                the smallest and contains no null elements.
     *                No title appears more than once in tasks.
     *                newTask is not null.
     * Postcondition: tasks is ordered from the greatest priority to
     *                the smallest, and no title appears more than once.
     */
    public void update(Task newTask) { /* to be implemented */ }
}` }, 'Write the `TaskBoard` method `update`.\n- If `tasks` already contains a task with the same title as `newTask`, this old task is removed first.\n- Then `newTask` is inserted so that the list stays in order. If there are tasks with the **same** priority, `newTask` is placed **after** them.\n\nFor example, suppose `tasks` contains the following.', { table: [['Title', 'essay', 'piano', 'math', 'run', 'dishes'], ['Priority', '9', '7', '7', '4', '1']] }, 'After `update` with a task "lab" with priority 7, the order is essay, piano, math, lab, run, dishes. After another call of `update` with a task "essay" with priority 2, the order is piano, math, lab, run, essay, dishes.'],
  pre: `public class Task {
    private String title;
    private int priority;
    public Task(String t, int p) { title = new String(t); priority = p; }
    public String getTitle() { return title; }
    public int getPriority() { return priority; }
}
public class TaskBoard {
    private ArrayList<Task> tasks;
    public TaskBoard(String all) { tasks = new ArrayList<Task>(); if (all.length() > 0) { for (String s : all.split(" ")) { tasks.add(new Task(s.substring(1), Integer.parseInt(s.substring(0, 1)))); } } }
    public String show() { String s = ""; for (Task t : tasks) { s += t.getPriority() + t.getTitle() + " "; } return s; }
/*CODE*/
}
public static TaskBoard board() { return new TaskBoard("9essay 7piano 7math 4run 1dishes"); }`,
  start: `public void update(Task newTask)
{

}`,
  sol: `public void update(Task newTask) {
    for (int i = tasks.size() - 1; i >= 0; i--) {
        if (tasks.get(i).getTitle().equals(newTask.getTitle())) {
            tasks.remove(i);
        }
    }
    int pos = 0;
    while (pos < tasks.size() && tasks.get(pos).getPriority() >= newTask.getPriority()) {
        pos++;
    }
    tasks.add(pos, newTask);
}`,
  tests: [['insert in the middle, after equals', 'TaskBoard b = board(); b.update(new Task("lab", 7)); System.out.println(b.show());'], ['replace a task', 'TaskBoard b = board(); b.update(new Task("essay", 2)); System.out.println(b.show());'], ['new last task', 'TaskBoard b = board(); b.update(new Task("nap", 0)); System.out.println(b.show());'], ['new first task', 'TaskBoard b = board(); b.update(new Task("exam", 9)); b.update(new Task("fire", 10)); System.out.println(b.show());'], ['empty board', 'TaskBoard b = new TaskBoard(""); b.update(new Task("a", 3)); System.out.println(b.show());'], ['replace the last task', 'TaskBoard b = board(); b.update(new Task("dishes", 0)); System.out.println(b.show());'], ['a task moves up', 'TaskBoard b = board(); b.update(new Task("run", 8)); System.out.println(b.show());']],
  rubric: [{ t: '**1.** Finds a task with the same title, using `getTitle` and `equals` or `compareTo`, not `==`', by: ['replace a task'] }, { t: '**2.** Removes this task and no other, without leaving the bounds', by: ['replace a task', 'replace the last task'] }, { t: '**3.** Compares priorities to find the position', by: ['insert in the middle, after equals'] }, { t: '**4.** Inserts `newTask` with `add`, also at the end and into an empty list', by: ['new last task', 'empty board'] }, { t: '**5.** Inserts exactly once and keeps the order, even for equal priorities (algorithm)' }],
  slips: ['Inserting inside the loop without stopping: the list grows, and the loop inserts again.', 'Forgetting the case in which the new task belongs at the end.', 'Checking `get(pos)` before `pos < size()`.', '`tasks.set(pos, newTask)` replaces another task.'],
  wrong: [['never added at the end', `public void update(Task newTask) {
    for (int i = 0; i < tasks.size(); i++) {
        if (tasks.get(i).getTitle().equals(newTask.getTitle())) {
            tasks.remove(i);
            i--;
        }
    }
    for (int i = 0; i < tasks.size(); i++) {
        if (tasks.get(i).getPriority() < newTask.getPriority()) {
            tasks.add(i, newTask);
            return;
        }
    }
}`], ['before equals', `public void update(Task newTask) {
    for (int i = tasks.size() - 1; i >= 0; i--) {
        if (tasks.get(i).getTitle().equals(newTask.getTitle())) {
            tasks.remove(i);
        }
    }
    int pos = 0;
    while (pos < tasks.size() && tasks.get(pos).getPriority() > newTask.getPriority()) {
        pos++;
    }
    tasks.add(pos, newTask);
}`]]
});
