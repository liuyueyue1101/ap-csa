/* kit.js - Java classes behind the pictures of more than one lesson (1.12, 1.13, 1.14, 2.6). The student sees their manual, not their code.
 * A monster is 9 squares wide and 8 high. row(r) gives one row of its picture, so that Zoo can put several monsters side by side.
 */
APCSA.kit = {
  MONSTER: `class Monster {
    private String color; private int eyes; private int legs;
    public Monster() { color = "G"; eyes = 1; legs = 2; }
    public Monster(String c) { color = c; eyes = 2; legs = 2; }
    public Monster(String c, int e, int l) { color = c; eyes = e; legs = l; }
    public void paint(String c) { color = c; }
    public int getEyes() { return eyes; }
    public int getLegs() { return legs; }
    public String getColor() { return color; }
    public boolean equals(Monster m) { return color.equals(m.color) && eyes == m.eyes && legs == m.legs; }
    public String row(int r) {
        String s = "";
        for (int c = 0; c < 9; c++) {
            String p = color;
            if (r == 0 && (c < 2 || c > 6) || r == 5 && (c == 0 || c == 8)) { p = "."; }
            if (r == 4 && c > 1 && c < 7) { p = "K"; }
            if (r == 1 && at(c, eyes)) { p = "W"; }
            if (r == 2 && at(c, eyes)) { p = "K"; }
            if (r > 5) { p = "."; if (at(c, legs)) { p = color; } }
            s += p;
        }
        return s;
    }
    private boolean at(int c, int n) { for (int i = 0; i < n; i++) { if ((2 * i + 1) * 9 / (2 * n) == c) { return true; } } return false; }
    public void show() { for (int r = 0; r < 8; r++) { System.out.println(row(r)); } }
}
class Zoo {
    public static void show(Monster a) { a.show(); }
    public static void show(Monster a, Monster b) { for (int r = 0; r < 8; r++) { System.out.println(a.row(r) + ".." + b.row(r)); } }
    public static void show(Monster a, Monster b, Monster c) { for (int r = 0; r < 8; r++) { System.out.println(a.row(r) + ".." + b.row(r) + ".." + c.row(r)); } }
}`
};
