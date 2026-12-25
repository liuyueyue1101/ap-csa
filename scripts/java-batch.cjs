/* Runs snippets with a real JDK so the in-browser engine and every answer key can be checked against it.
 *   const { runBatch, toJava } = require('./java-batch.cjs');
 *   await runBatch([{ id, src, files }]) -> Map id -> { status, line, message, out }
 */
const fs = require('fs'), os = require('os'), path = require('path');
const { execFile } = require('child_process');
const JavaLite = require('../assets/js/java.js');
const IMPORTS = 'import java.util.*; import java.io.*;';

/* Turns a snippet (statements, methods and classes in any order) into one compilable file.
 * Returns the text and a map from generated line numbers back to snippet line numbers. */
function toJava(src) {
  let ast; try { ast = JavaLite.parse(src); } catch (e) { ast = null; }
  const lines = [], map = [0];
  const push = (text, from) => text.split('\n').forEach((l, i) => { lines.push(l); map.push(from ? from + i : 0); });
  const lineAt = p => src.slice(0, p).split('\n').length;
  push(IMPORTS);
  if (!ast) {                                  // syntax error: javac must reject it too
    const strip = c => c.replace(/^(\s*)public(\s+class\s)/gm, '$1      $2');
    const parts = loose(src);
    if (!parts) { push('class Main { public static void main(String[] args) throws Exception {'); push(src, 1); push('} }'); return { java: lines.join('\n'), map, main: 'Main' }; }
    const put = k => { for (const q of parts) if (q.kind === k) push((k === 'method' && !/\bstatic\b/.test(q.text.split('(')[0]) ? 'static ' : '') + strip(q.text), lineAt(q.s)); };
    put('class');
    if (parts.some(q => q.kind !== 'class')) { push('class Main {'); put('method'); push('public static void main(String[] args) throws Exception {'); put('body'); push('} }'); }
    return { java: lines.join('\n'), map, main: 'Main' };
  }
  const chunk = it => { let t = src.slice(it.s, it.e); const l = lineAt(it.s); return [' '.repeat(it.s - (src.lastIndexOf('\n', it.s - 1) + 1)) + t, l]; };
  const of = k => ast.items.filter(i => i.kind === k);
  for (const it of of('class')) { const [t, l] = chunk(it); push(t.replace(/^(\s*)public(\s)/, '$1      $2'), l); }
  const body = of('body'), methods = of('method'); let main = null;
  if (body.length || methods.length || !ast.classes.length) {
    main = 'Main'; push('class Main {');
    for (const it of methods) { const [t, l] = chunk(it); push((/^\s*((public|private|protected|final)\s+)*static\b/.test(t) ? '' : 'static ') + t.replace(/^\s+/, ''), l); }
    if (body.length || !ast.methods.some(m => m.name === 'main')) { push('public static void main(String[] args) throws Exception {'); for (const it of body) { const [t, l] = chunk(it); push(t, l); } push('}'); }
    push('}');
  } else { const c = ast.classes.find(k => k.methods.some(m => m.name === 'main' && m.mods.stat)); main = c ? c.name : ast.classes[0].name; }
  return { java: lines.join('\n'), map, main };
}

/* rough split of a snippet that does not parse: classes, methods, everything else */
function loose(src) {
  let k; try { k = JavaLite.lex(src); } catch (e) { return null; }
  const out = [], n = k.length - 1, mod = v => /^(public|private|static|final)$/.test(v); let i = 0;
  while (i < n) {
    let j = i; while (mod(k[j].v)) j++;
    const isC = k[j].v === 'class'; let isM = false;
    if (!isC && (k[j].k === 'id' || /^(int|double|boolean|void|char)$/.test(k[j].v))) { let q = j + 1; while (/^[<>\[\],]$/.test(k[q].v) || (k[q].k === 'id' && k[q - 1].v === '<')) q++; isM = k[q].k === 'id' && k[q + 1] && k[q + 1].v === '('; if (isM) { let d = 0; q++; do { if (k[q].v === '(') d++; if (k[q].v === ')') d--; q++; } while (d && q < n); isM = k[q].v === '{'; } }
    let e = i, d = 0; if (isC || isM) { while (e < n && k[e].v !== '{') e++; do { if (k[e].v === '{') d++; if (k[e].v === '}') d--; e++; } while (d && e < n); } else e = i + 1;
    const s = k[i].pos, t = src.slice(s, k[e - 1].end), kind = isC ? 'class' : isM ? 'method' : 'body', last = out[out.length - 1];
    if (kind === 'body' && last && last.kind === 'body') last.text = src.slice(last.s, k[e - 1].end); else out.push({ kind, s, text: t }); i = e;
  }
  return out;
}

/* compile JavaBatch once per version and keep it in the temp folder */
async function harness() {
  const src = path.join(__dirname, 'JavaBatch.java'), h = require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0, 12);
  const dir = path.join(os.tmpdir(), 'apcsa-javabatch-' + (process.getuid ? process.getuid() : 0) + '-' + h);
  if (!fs.existsSync(path.join(dir, 'JavaBatch.class'))) {
    const tmp = dir + '.' + process.pid; fs.mkdirSync(tmp, { recursive: true });
    await new Promise((ok, no) => execFile('java', ['-m', 'jdk.compiler/com.sun.tools.javac.Main', '-d', tmp, src], { timeout: 120000 }, (e, so, se) => e ? no(new Error('cannot compile JavaBatch: ' + se)) : ok()));
    try { fs.renameSync(tmp, dir); } catch (e) { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  return dir;
}

async function runBatch(cases) {
  if (!cases.length) return new Map();
  const cp = await harness();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apcsa-java-'));
  try {
    const maps = new Map();
    const rows = cases.map((c, i) => {
      const j = toJava(c.src); let code = j.java; maps.set(String(i), j);
      if (c.files) { const d = path.join(dir, 'f' + i); fs.mkdirSync(d); for (const [n, t] of Object.entries(c.files)) { fs.writeFileSync(path.join(d, n), t); code = code.split('"' + n + '"').join(JSON.stringify(path.join(d, n))); } }
      return i + '\t' + j.main + '\t' + Buffer.from(code).toString('base64');
    });
    const inF = path.join(dir, 'in.txt'), outF = path.join(dir, 'out.txt'); fs.writeFileSync(inF, rows.join('\n'));
    await new Promise((ok, no) => execFile('java', ['-Xshare:auto', '-XX:TieredStopAtLevel=1', '-cp', cp, 'JavaBatch', inF, outF], { timeout: 240000, maxBuffer: 1 << 26 }, (e, so, se) => e ? no(new Error('java failed: ' + e.message + '\n' + se)) : ok()));
    const res = new Map(), dec = s => Buffer.from(s || '', 'base64').toString('utf8');
    for (const l of fs.readFileSync(outF, 'utf8').split('\n')) { if (!l) continue; const p = l.split('\t'), i = p[0], m = maps.get(i); res.set(cases[+i].id, { status: p[1], line: m.map[+p[2]] || 0, message: dec(p[3]).split(dir + '/f' + i + '/').join(''), out: dec(p[4]), java: m.java }); }
    return res;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
module.exports = { runBatch, toJava };
