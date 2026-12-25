/* playground.js - write, run and step through any program */
(function (A) {
  'use strict';
  const h = A.h, main = document.getElementById('main'); A.frame('playground.html');
  const EX = {
    'Empty program': 'System.out.println("Hello!");',
    'A class of your own': 'public class Pet {\n    private String name;\n    private int energy;\n\n    public Pet(String name) {\n        this.name = name;\n        energy = 5;\n    }\n\n    public void play() {\n        energy--;\n    }\n\n    public String status() {\n        return name + " has energy " + energy;\n    }\n}\n\nPet a = new Pet("Momo");\nPet b = a;\nb.play();\nSystem.out.println(a.status());',
    'Array algorithms': 'int[] a = {7, 3, 9, 4};\nint max = a[0];\nint sum = 0;\nfor (int x : a) {\n    if (x > max) {\n        max = x;\n    }\n    sum += x;\n}\nSystem.out.println(max + " " + (double) sum / a.length);',
    'ArrayList': 'ArrayList<String> list = new ArrayList<String>();\nlist.add("kiwi");\nlist.add("fig");\nlist.add(1, "plum");\nfor (int i = list.size() - 1; i >= 0; i--) {\n    if (list.get(i).length() < 4) {\n        list.remove(i);\n    }\n}\nSystem.out.println(list);',
    '2D array': 'int[][] g = new int[3][5];\nfor (int r = 0; r < g.length; r++) {\n    for (int c = 0; c < g[0].length; c++) {\n        g[r][c] = r * c;\n        System.out.print(g[r][c] + " ");\n    }\n    System.out.println();\n}',
    'Read a file': 'Scanner in = new Scanner(new File("data.txt"));\nint total = 0;\nwhile (in.hasNext()) {\n    total += in.nextInt();\n}\nin.close();\nSystem.out.println(total);',
    'Recursion': 'public static int f(int n) {\n    if (n < 2) {\n        return 1;\n    }\n    return n * f(n - 1);\n}\n\nSystem.out.println(f(5));'
  };
  const file = h('textarea.ans', { rows: 5, spellcheck: 'false', 'aria-label': 'Contents of data.txt', onkeydown: e => e.stopPropagation(), oninput: () => A.store.set('play-file', file.value) }); file.value = A.store.get('play-file', '12 7 30\n5');
  const out = h('div', { 'aria-live': 'polite' }), step = h('div'), ed = A.editor({ value: EX['Empty program'], key: 'playground', rows: 18, onrun: () => run() }), files = () => ({ 'data.txt': file.value });
  const run = () => { const r = JavaLite.run(ed.get(), { files: files(), seed: Date.now() % 1e9, maxMs: 3000 }); ed.mark(r.error ? r.error.line : 0); step.replaceChildren(); out.replaceChildren(...[r.out ? h('pre.out', r.out) : r.error ? null : h('p.quiet', 'It ran. Nothing was printed.'), r.error && A.errorBox(r.error), ...(r.notes || []).map(n => h('p.note.tip', A.icon('tip'), h('div', n.text)))].filter(Boolean)); };
  const pick = h('select.ans', { 'aria-label': 'Load an example', onchange: () => { if (!pick.value) return; if (!ed.get().trim() || confirm('Replace your code with this example?')) { ed.set(EX[pick.value]); out.replaceChildren(); step.replaceChildren(); } pick.value = ''; } }, h('option', { value: '' }, 'Load an example'), Object.keys(EX).map(k => h('option', { value: k }, k)));
  main.replaceChildren(h('h1', 'Playground'), h('p.lead', 'Try anything. Your code stays in this browser. The part of Java that the course uses works here: classes, arrays, ArrayList, String, Math, Scanner and File.'),
    h('div.play', h('div', ed.el, h('div.bar', A.btn('Run', run, { icon: 'play', cls: 'run', title: 'Ctrl + Enter' }), A.btn('Step through', () => { const s = A.stepper(ed.get(), { files: files(), strings: false }); step.replaceChildren(h('section.unit', h('h2', 'Step by step'), s)); step.scrollIntoView({ behavior: 'smooth' }); }, { icon: 'step' }), pick)), h('div', h('div.mem-h', 'Output'), out, h('details', h('summary', 'A text file to read: data.txt'), file))), step);
})(window.APCSA);
