/* java.js - a small Java interpreter for the AP Computer Science A subset.
 *
 * Pure JavaScript, no dependencies, works in the browser and in Node.
 *   JavaLite.run(source, {trace, files, seed, maxSteps}) -> {ok, out, error, steps, trace, notes}
 *   JavaLite.check(source) -> {ok, errors}
 *   JavaLite.inspect(source) -> outline of classes (used by the FRQ rubric checks)
 *
 * It type-checks like javac (same wording where practical) and runs the program one statement
 * at a time, so lessons can show the stack, the heap and the output after every step.
 * scripts/java-differential.cjs compares it with a real JDK.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JavaLite = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* ------------------------------------------------------------------ errors */
class CompileError extends Error {
  constructor(msg, at, hint) {
    super(msg);
    this.line = at && at.line || 1; this.col = at && at.col || 1; this.hint = hint || '';
  }
}
class JavaThrow extends Error {            // a Java exception travelling through JS
  constructor(exc) { super(exc.cls + ': ' + exc.msg); this.exc = exc; }
}
class LimitError extends Error {
  constructor(msg, line, hint, kind) { super(msg); this.line = line; this.hint = hint || ''; this.kind = kind || 'limit'; }
}

/* ------------------------------------------------------------------- lexer */
const KW = new Set(('abstract assert boolean break byte case catch char class const continue default do double ' +
  'else enum extends final finally float for goto if implements import instanceof int interface long native new ' +
  'package private protected public return short static strictfp super switch synchronized this throw throws ' +
  'transient try void volatile while true false null').split(' '));
const OPS = ['...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '~', '?', ':', ';', ',', '.', '(', ')', '[', ']', '{', '}', '&', '|', '^', '@'];

function lex(src) {
  const toks = []; const n = src.length; let i = 0, line = 1, col = 1;
  const adv = k => { while (k-- > 0) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
  const fail = (m, h) => { throw new CompileError(m, { line, col }, h); };
  const esc = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', '0': '\0', '"': '"', "'": "'", '\\': '\\' };
  for (;;) {
    for (;;) {
      if (i < n && /\s/.test(src[i])) { adv(1); continue; }
      if (src.startsWith('//', i)) { while (i < n && src[i] !== '\n') adv(1); continue; }
      if (src.startsWith('/*', i)) {
        const j = src.indexOf('*/', i + 2);
        if (j < 0) fail('unclosed comment', 'Every /* needs a matching */.');
        adv(j + 2 - i); continue;
      }
      break;
    }
    const at = { line, col, pos: i };
    if (i >= n) { toks.push({ k: 'eof', v: '<end of file>', line, col, pos: i, end: i }); return toks; }
    const c = src[i];
    const put = (k, v, more) => toks.push(Object.assign({ k, v, line: at.line, col: at.col, pos: at.pos, end: i }, more));
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (j < n && /[\w$]/.test(src[j])) j++;
      const w = src.slice(i, j); adv(j - i); put(KW.has(w) ? 'kw' : 'id', w); continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const m = /^(?:0[xX][0-9a-fA-F]+|(?:\d[\d_]*)?(?:\.\d+|\.(?![A-Za-z_.]))?(?:[eE][+-]?\d+)?)[lLfFdD]?/.exec(src.slice(i));
      let w = m[0]; adv(w.length);
      if (/^0[xX]/.test(w)) { put('int', parseInt(w, 16) | 0, { raw: w }); continue; }
      const suf = /[lLfFdD]$/.exec(w); if (suf) w = w.slice(0, -1); w = w.replace(/_/g, '');
      if (suf && /[lL]/.test(suf[0])) throw new CompileError('long values are not supported here', at, 'AP CSA uses int and double only.');
      if (suf && /[fF]/.test(suf[0])) throw new CompileError('float values are not supported here', at, 'AP CSA uses int and double only.');
      if (suf || /[.eE]/.test(w)) put('double', parseFloat(w), { raw: w });
      else put('int', Number(w), { raw: w });
      if (i < n && /[A-Za-z_]/.test(src[i])) throw new CompileError("';' expected", { line, col }, 'A variable name cannot start with a digit.');
      continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) fail('text blocks are not supported here', 'Use an ordinary "string".');
      adv(1); let v = '';
      for (;;) {
        if (i >= n || src[i] === '\n') throw new CompileError('unclosed string literal', at, 'Add the closing " on the same line.');
        if (src[i] === '"') { adv(1); break; }
        if (src[i] === '\\') {
          const e = src[i + 1]; if (!(e in esc)) fail('illegal escape character', 'Valid escapes on the exam: \\" \\\\ and \\n.');
          v += esc[e]; adv(2);
        } else { v += src[i]; adv(1); }
      }
      put('str', v); continue;
    }
    if (c === "'") {
      adv(1); let v;
      if (src[i] === '\\') { const e = src[i + 1]; if (!(e in esc)) fail('illegal escape character'); v = esc[e]; adv(2); }
      else if (src[i] === "'") fail('empty character literal');
      else { v = src[i]; adv(1); }
      if (src[i] !== "'") throw new CompileError('unclosed character literal', at, "Single quotes hold exactly one char. Use double quotes for a String.");
      adv(1); put('char', v.charCodeAt(0)); continue;
    }
    if ('\u201c\u201d\u2018\u2019'.includes(c)) fail("illegal character: '" + c + "'", 'These are curly quotes from a word processor. Retype them as straight quotes.');
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) fail("illegal character: '" + c + "'");
    adv(op.length); put('op', op);
  }
}

/* ------------------------------------------------------------------ parser */
const PRIMS = new Set(['int', 'double', 'boolean', 'char']);
const NOPRIM = { long: 1, float: 1, byte: 1, short: 1 };
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract']);

class Parser {
  constructor(src) { this.src = src; this.t = lex(src); this.p = 0; }
  peek(o) { return this.t[Math.min(this.p + (o || 0), this.t.length - 1)]; }
  prev() { return this.t[Math.max(0, this.p - 1)]; }
  next() { const t = this.peek(); if (t.k !== 'eof') this.p++; return t; }
  is(v, o) { const t = this.peek(o); return (t.k === 'op' || t.k === 'kw') && t.v === v; }
  eat(v) { if (this.is(v)) { this.p++; return true; } return false; }
  fail(msg, tok, hint) { throw new CompileError(msg, tok || this.peek(), hint); }
  expect(v, hint) {
    if (this.is(v)) return this.next();
    if (this.peek().k === 'eof' && (this.inClass || !';)]'.includes(v))) this.fail('reached end of file while parsing', this.prev(), 'A closing } is missing. Count your braces.');   // loose statements stand inside a method: there Java misses the symbol itself
    const q = this.prev(); const at = v === ';' || v === ')' || v === ']' ? { line: q.line, col: q.col + (q.end - q.pos) } : this.peek();
    this.fail("'" + v + "' expected", at, hint || (v === ';' ? 'Statements end with a semicolon.' : v === ')' ? 'Check that every ( has a matching ).' : ''));
  }
  ident(what) {
    const t = this.peek(); if (t.k === 'id') return this.next();
    this.fail('<identifier> expected', t, t.k === 'kw' ? '"' + t.v + '" is a reserved word, so it cannot be used as a name.' : what || '');
  }
  node(k, tok, props) { return Object.assign({ k, line: tok.line, col: tok.col, s: tok.pos, e: this.prev().end }, props); }

  /* program := (import | class | method | statement)*  -- loose statements form an implicit main */
  program() {
    const out = { classes: [], methods: [], body: [], imports: [], items: [] }; let from = -1, kind = '';
    const mark = () => { if (from >= 0) out.items.push({ kind, s: from, e: this.prev().end }); };
    for (;;) {
      const t = this.peek(); mark(); if (t.k === 'eof') break;
      from = t.pos; kind = 'body';
      if (this.is('import') || this.is('package')) {
        const imp = this.next(); let s = '';
        while (!this.is(';')) { if (this.peek().k === 'eof') this.expect(';'); s += this.next().v; }
        kind = 'import'; this.next(); if (imp.v === 'import') out.imports.push(s); continue;
      }
      if (this.is('}')) this.fail("class, interface, enum, or record expected", t, 'There is one } too many.');
      let o = 0; while (this.peek(o).k === 'kw' && MODS.has(this.peek(o).v) || this.is('@', o)) o += this.is('@', o) ? 2 : 1;
      if (this.is('class', o)) { kind = 'class'; out.classes.push(this.classDecl()); continue; }
      if (this.is('interface', o) || this.is('enum', o)) this.fail(this.peek(o).v + ' is not supported here', t, 'It is not part of the AP CSA subset.');
      if (o || this.is('void')) {
        if (o && this.peek().v === 'final' && !this.methodAhead(o)) { out.body.push(this.statement()); continue; }
        kind = 'method'; out.methods.push(this.member(null)); continue;
      }
      if (this.methodAhead(0)) { kind = 'method'; out.methods.push(this.member(null)); continue; }
      out.body.push(this.statement());
    }
    return out;
  }
  methodAhead(o) {
    const save = this.p; this.p += o;
    try { if (this.is('void')) return true; if (this.peek().k !== 'id' && !PRIMS.has(this.peek().v)) return false;
      this.type(); return this.peek().k === 'id' && this.is('(', 1); }
    catch (e) { if (e.hard) throw e; return false; } finally { this.p = save; }
  }
  mods() {
    const m = { pub: false, priv: false, stat: false, fin: false };
    for (;;) {
      if (this.is('@')) { this.next(); this.ident(); continue; }
      const t = this.peek(); if (!(t.k === 'kw' && MODS.has(t.v))) return m;
      this.next();
      if (t.v === 'public') m.pub = true; else if (t.v === 'private') m.priv = true;
      else if (t.v === 'static') m.stat = true; else if (t.v === 'final') m.fin = true;
      else if (t.v === 'abstract') this.fail('abstract is not supported here', t, 'It is not part of the AP CSA subset.');
    }
  }
  classDecl() {
    const start = this.peek(), m = this.mods(); this.expect('class');
    const name = this.ident().v;
    if (this.is('(')) this.fail("'{' expected", this.peek(), 'A class header has no parentheses. Parameters belong to the constructor.');
    if (this.is('extends') || this.is('implements') || this.is('<'))
      this.fail(this.peek().v + ' is not supported here', this.peek(), 'Inheritance, interfaces and custom generics are outside the current AP CSA course.');
    this.expect('{'); this.inClass = true;
    const c = { name, mods: m, fields: [], ctors: [], methods: [], line: start.line, col: start.col };
    while (!this.is('}')) {
      if (this.peek().k === 'eof') this.fail('reached end of file while parsing', this.prev(), 'The class is missing its closing }.');
      if (this.eat(';')) continue;
      const mem = this.member(name);
      if (mem.k === 'field') c.fields.push(mem); else if (mem.k === 'ctor') c.ctors.push(mem); else c.methods.push(mem);
    }
    this.next(); this.inClass = false; c.endLine = this.prev().line; return c;
  }
  member(cls) {
    const start = this.peek(), m = this.mods();
    if (this.is('class')) this.fail('classes inside classes are not supported here', this.peek(), 'Write each class on its own, or check for a missing } above.');
    if (this.is('{')) this.fail('initializer blocks are not supported here', this.peek(), 'Did you forget the method header, or put a ; after it?');
    if (this.peek().k === 'id' && this.is('(', 1)) {
      const nm = this.next();
      if (nm.v !== cls) this.fail('invalid method declaration; return type required', nm, cls ? 'A method needs a return type (or void). A constructor must be named exactly ' + cls + '.' : 'A method needs a return type (or void).');
      return this.callable('ctor', start, m, null, nm.v);
    }
    let ty;
    if (this.is('void')) { this.next(); ty = 'void'; }
    else {
      const t = this.peek();
      if (t.k === 'kw' && !PRIMS.has(t.v) && !NOPRIM[t.v])
        this.fail('illegal start of type', t, cls ? 'Statements such as ' + t.v + ' must be inside a method or constructor.' : '');
      ty = this.type();
    }
    if (this.peek().k !== 'id') {
      const t = this.peek();
      this.fail('<identifier> expected', t, cls ? 'Only variable declarations, constructors and methods can appear directly inside a class.' : '');
    }
    const nm = this.next();
    if (this.is('(')) return this.callable('method', start, m, ty, nm.v);
    if (ty === 'void') this.fail("'(' expected", this.peek());
    const f = { k: 'field', mods: m, vars: [], line: start.line, col: start.col };
    let name = nm;
    for (;;) {
      let vt = ty; while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); vt += '[]'; }
      const init = this.eat('=') ? this.initializer() : null;
      f.vars.push({ name: name.v, ty: vt, init, line: name.line, col: name.col });
      if (!this.eat(',')) break; name = this.ident();
    }
    this.expect(';'); return f;
  }
  callable(k, start, mods, ret, name) {
    this.expect('('); const params = [];
    if (!this.is(')')) do {
      const fin = this.eat('final'); const t = this.peek();
      if (t.k !== 'id' && !(t.k === 'kw' && (PRIMS.has(t.v) || NOPRIM[t.v]))) this.fail('illegal start of type', t, 'Each parameter needs a type and a name.');
      let ty = this.type();
      if (this.peek().k !== 'id') this.fail('<identifier> expected', this.peek(), 'Each parameter needs a type and a name, for example (int amount).');
      const nm = this.next(); while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); ty += '[]'; }
      params.push({ name: nm.v, ty, fin, line: nm.line, col: nm.col });
    } while (this.eat(','));
    this.expect(')'); const thr = [];
    if (this.eat('throws')) do thr.push(this.ident().v); while (this.eat(','));
    if (this.is(';')) this.fail('missing method body, or declare abstract', this.peek(), 'Remove the ; after the header and add a { } body.');
    const node = { k, mods, ret, name, params, thr, line: start.line, col: start.col, body: null };
    node.body = this.block(); node.endLine = this.prev().line; return node;
  }
  /* types are strings such as int[], ArrayList<String> */
  type() {
    const t = this.next(); let s;
    if (t.k === 'kw' && PRIMS.has(t.v)) s = t.v;
    else if (t.k === 'kw' && NOPRIM[t.v]) this.fail(t.v + ' is not supported here', t, 'AP CSA uses int, double and boolean.');
    else if (t.k === 'id') {
      s = t.v; while (this.is('.') && this.peek(1).k === 'id' && /^[a-z]/.test(s)) { this.next(); s = this.next().v; }
      if (s === 'List' ) s = 'List';
      if (this.is('<')) {
        this.next(); const a = [];
        if (!this.is('>')) do {
          const at = this.peek(); if (this.is('?')) this.fail('wildcards are not supported here', at);
          const g = this.type();
          if (PRIMS.has(g)) { const er = new CompileError('unexpected type\n  required: reference\n  found:    ' + g, at, 'ArrayList holds objects. Use ' + BOX[g] + ' instead of ' + g + '.'); er.hard = true; throw er; }
          a.push(g);
        } while (this.eat(','));
        if (!this.is('>')) this.fail("'>' expected", this.peek()); this.next();
        s += '<' + a.join(',') + '>';
      }
    } else this.fail('illegal start of type', t);
    while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); s += '[]'; }
    return s;
  }
  block() {
    const t = this.expect('{'); const body = [];
    while (!this.is('}')) {
      if (this.peek().k === 'eof') this.fail('reached end of file while parsing', this.prev(), 'A closing } is missing. Count your braces.');
      body.push(this.statement());
    }
    this.next(); return this.node('block', t, { body, endLine: this.prev().line });
  }
  declAhead() {
    const t = this.peek();
    if (t.k === 'kw') return PRIMS.has(t.v) || !!NOPRIM[t.v] || t.v === 'final';
    if (t.k !== 'id') return false;
    const save = this.p;
    try { this.type(); return this.peek().k === 'id'; } catch (e) { if (e.hard) throw e; return false; } finally { this.p = save; }
  }
  localDecl() {
    const t = this.peek(); const fin = this.eat('final'); const ty = this.type(); const vars = [];
    do {
      const nm = this.ident(); let vt = ty; while (this.is('[')) { this.next(); this.expect(']'); vt += '[]'; }
      const init = this.eat('=') ? this.initializer() : null;
      vars.push({ name: nm.v, ty: vt, init, line: nm.line, col: nm.col });
    } while (this.eat(','));
    return this.node('local', t, { fin, vars });
  }
  initializer() { return this.is('{') ? this.arrInit() : this.expr(); }
  arrInit() {
    const t = this.expect('{'); const items = [];
    while (!this.is('}')) { items.push(this.initializer()); if (!this.eat(',')) break; }
    this.expect('}'); return this.node('arrinit', t, { items });
  }
  paren(kind) {
    this.expect('(', 'The condition of ' + kind + ' goes in parentheses.'); const c = this.expr(); this.expect(')'); return c;
  }
  body(kind) {
    if (this.is(';')) { const t = this.next(); return this.node('empty', t, { stray: kind }); }
    if (this.declAhead() && !this.is('final')) this.fail('variable declaration not allowed here', this.peek(), 'Wrap the body in { }.');
    return this.statement();
  }
  statement() {
    const t = this.peek();
    if (t.k === 'op') {
      if (t.v === '{') return this.block();
      if (t.v === ';') { this.next(); return this.node('empty', t); }
    }
    if (t.k === 'kw') switch (t.v) {
      case 'if': {
        this.next(); const c = this.paren('if'), a = this.body('if'), b = this.eat('else') ? this.body('else') : null;
        return this.node('if', t, { c, a, b });
      }
      case 'while': { this.next(); const c = this.paren('while'); return this.node('while', t, { c, body: this.body('while') }); }
      case 'do': {
        this.next(); const body = this.statement(); this.expect('while'); const c = this.paren('while'); this.expect(';');
        return this.node('dowhile', t, { c, body });
      }
      case 'for': return this.forStmt();
      case 'return': { this.next(); const e = this.is(';') ? null : this.expr(); this.expect(';'); return this.node('return', t, { e }); }
      case 'break': case 'continue': this.next(); if (this.peek().k === 'id') this.fail('labels are not supported here'); this.expect(';'); return this.node(t.v, t);
      case 'throw': { this.next(); const e = this.expr(); this.expect(';'); return this.node('throw', t, { e }); }
      case 'try': {
        this.next(); if (this.is('(')) this.fail('try-with-resources is not supported here', this.peek());
        const body = this.block(), cs = [];
        while (this.eat('catch')) {
          this.expect('('); this.eat('final'); const ty = this.type(), nm = this.ident(); this.expect(')');
          cs.push({ ty, name: nm.v, line: nm.line, col: nm.col, body: this.block() });
        }
        const fin = this.eat('finally') ? this.block() : null;
        if (!cs.length && !fin) this.fail("'try' without 'catch', 'finally' or resource declarations", t);
        return this.node('try', t, { body, cs, fin });
      }
      case 'else': this.fail("'else' without 'if'", t, 'Check for a stray ; after the if condition, or a missing brace.');
      case 'switch': this.fail('switch is not supported here', t, 'It is outside the AP CSA subset. Use if / else if.');
      case 'case': case 'catch': this.fail("illegal start of expression", t);
      case 'class': this.fail('classes inside methods are not supported here', t, 'Check for a missing } above this line.');
      case 'public': case 'private': case 'protected': case 'static':
        this.fail('illegal start of expression', t, 'Methods cannot be declared inside methods, and local variables are never ' + t.v + '. Check for a missing } above.');
    }
    if (this.declAhead()) { const d = this.localDecl(); this.expect(';'); d.e = this.prev().end; return d; }
    const e = this.expr(); this.stmtExpr(e, t); this.expect(';'); return this.node('expr', t, { x: e });
  }
  stmtExpr(e, t) {
    if (!['assign', 'incdec', 'call', 'new', 'thiscall'].includes(e.k))
      this.fail('not a statement', t, e.k === 'bin' && e.op === '==' ? 'Use = to assign. == only compares.' : 'This computes a value but does nothing with it.');
  }
  forStmt() {
    const t = this.next(); this.expect('(');
    if (this.declAhead()) {
      const save = this.p, fin = !!this.eat('final'), ty = this.type(), nm = this.peek();
      if (nm.k === 'id' && this.is(':', 1)) {
        this.next(); this.next(); const e = this.expr(); this.expect(')');
        return this.node('foreach', t, { ty, fin, name: nm.v, vline: nm.line, vcol: nm.col, x: e, headEnd: this.prev().end, body: this.body('for') });
      }
      this.p = save;
    } else if (this.peek().k === 'id' && this.is(':', 1)) {
      this.fail('bad initializer for for-loop', this.peek(), 'Declare the loop variable with its type: for (Type item : collection).');
    }
    const init = [], upd = []; let c = null;
    if (!this.is(';')) {
      if (this.declAhead()) init.push(this.localDecl());
      else do { const s = this.peek(), e = this.expr(); this.stmtExpr(e, s); init.push(this.node('expr', s, { x: e })); } while (this.eat(','));
    }
    this.expect(';', 'A for header has two semicolons: for (start; condition; step).');
    if (!this.is(';')) c = this.expr();
    this.expect(';', 'A for header has two semicolons: for (start; condition; step).');
    if (!this.is(')')) do { const s = this.peek(), e = this.expr(); this.stmtExpr(e, s); upd.push(this.node('expr', s, { x: e })); } while (this.eat(','));
    this.expect(')');
    return this.node('for', t, { init, c, upd, headEnd: this.prev().end, body: this.body('for') });
  }

  /* expressions */
  expr() {
    const t = this.peek(), a = this.ternary();
    const o = this.peek();
    if (o.k === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(o.v)) {
      this.next(); const e = this.is('{') ? this.fail('illegal start of expression', this.peek(), 'The { } shortcut only works in a declaration. Otherwise write new int[]{...}.') : this.expr();
      if (!['name', 'field', 'index'].includes(a.k)) throw new CompileError('unexpected type\n  required: variable\n  found:    value', a, 'Only a variable can be on the left of ' + o.v + '.');
      return this.node('assign', t, { op: o.v, t: a, x: e });
    }
    if (o.k === 'op' && o.v === '->') this.fail('lambda expressions are not supported here', o, 'They are outside the AP CSA subset.');
    return a;
  }
  ternary() {
    const t = this.peek(), c = this.binary(0);
    if (!this.is('?')) return c;
    this.next(); const a = this.expr(); this.expect(':'); const b = this.ternary();
    return this.node('cond', t, { c, a, b });
  }
  binary(l) {
    const LV = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'instanceof'], ['+', '-'], ['*', '/', '%']];
    if (l === LV.length) return this.unary();
    const t = this.peek(); let a = this.binary(l + 1);
    for (;;) {
      const o = this.peek(); if (!((o.k === 'op' || o.k === 'kw') && LV[l].includes(o.v))) return a;
      this.next();
      if (o.v === 'instanceof') { const ty = this.type(); a = this.node('inst', t, { x: a, ty }); continue; }
      if (o.v === '>' && this.is('>')) this.fail('illegal start of expression', this.peek(), 'Bit shifting is outside the AP CSA subset.');
      if (o.v === '=' || this.is('=')) this.fail('illegal start of expression', this.peek(), 'Comparison operators are written >= and <= with no space, in that order.');
      const b = this.binary(l + 1); a = this.node('bin', t, { op: o.v, a, b, oline: o.line, ocol: o.col });
    }
  }
  unary() {
    const t = this.peek();
    if (t.k === 'op') {
      if (t.v === '++' || t.v === '--') { this.next(); const x = this.unary(); return this.node('incdec', t, { op: t.v, pre: true, x }); }
      if (t.v === '-' && this.peek(1).k === 'int' && this.peek(1).v === 2147483648) { this.next(); this.next(); return this.node('lit', t, { ty: 'int', v: -2147483648 }); }
      if (t.v === '-' || t.v === '+' || t.v === '!') { this.next(); const x = this.unary(); return this.node('un', t, { op: t.v, x }); }
      if (t.v === '(') { const c = this.castAhead(); if (c) { this.next(); const ty = this.type(); this.expect(')'); const x = this.unary(); return this.node('cast', t, { ty, x }); } }
    }
    return this.postfix();
  }
  castAhead() {
    const save = this.p; this.next();
    try {
      const t = this.peek(); if (!(t.k === 'id' || t.k === 'kw' && PRIMS.has(t.v))) return false;
      const ty = this.type(); if (!this.is(')')) return false; this.next();
      if (PRIMS.has(ty)) return true;
      const n = this.peek();
      return ['id', 'int', 'double', 'char', 'str'].includes(n.k) || n.k === 'kw' && ['this', 'new', 'true', 'false', 'null'].includes(n.v) || n.k === 'op' && (n.v === '(' || n.v === '!');
    } catch (e) { return false; } finally { this.p = save; }
  }
  args() {
    this.expect('('); const a = []; if (!this.is(')')) do {
      if (this.declAhead() && this.peek().k === 'kw') this.fail("'.class' expected", this.peek(), 'When you call a method, pass values only. Do not repeat the parameter types.');
      a.push(this.expr());
    } while (this.eat(',')); this.expect(')'); return a;
  }
  postfix() {
    const t = this.peek(); let x = this.primary();
    for (;;) {
      if (this.is('.')) {
        this.next(); const nm = this.ident('A name must follow the dot.');
        if (this.is('(')) { const args = this.args(); x = this.node('call', t, { obj: x, id: nm.v, args, nline: nm.line, ncol: nm.col }); }
        else x = this.node('field', t, { obj: x, id: nm.v, nline: nm.line, ncol: nm.col });
      } else if (this.is('[')) {
        const b = this.next(); if (this.is(']')) this.fail('illegal start of expression', this.peek(), 'Put an index inside the brackets.');
        const i = this.expr();
        if (this.is(',')) this.fail("']' expected", this.peek(), 'Java uses two pairs of brackets: grid[row][col].');
        this.expect(']'); x = this.node('index', t, { arr: x, i, bline: b.line, bcol: b.col });
      } else if (this.is('++') || this.is('--')) { const o = this.next(); x = this.node('incdec', t, { op: o.v, pre: false, x }); }
      else return x;
    }
  }
  primary() {
    const t = this.next();
    switch (t.k) {
      case 'int':
        if (t.v > 2147483647) throw new CompileError('integer number too large', t, 'The largest int is 2147483647.');
        return this.node('lit', t, { ty: 'int', v: t.v });
      case 'double': case 'char': return this.node('lit', t, { ty: t.k, v: t.v });
      case 'str': return this.node('lit', t, { ty: 'String', v: t.v });
      case 'id':
        if (this.is('(')) { const args = this.args(); return this.node('call', t, { obj: null, id: t.v, args, nline: t.line, ncol: t.col }); }
        return this.node('name', t, { id: t.v });
      case 'op':
        if (t.v === '(') { const x = this.expr(); this.expect(')'); const y = Object.assign({}, x); y.paren = true; y.s = t.pos; y.e = this.prev().end; return y; }
        if (t.v === '{') this.fail('illegal start of expression', t, 'An array list in { } can only be used when declaring an array.');
        break;
      case 'kw':
        if (t.v === 'true' || t.v === 'false') return this.node('lit', t, { ty: 'boolean', v: t.v === 'true' });
        if (t.v === 'null') return this.node('lit', t, { ty: 'null', v: null });
        if (t.v === 'this') { if (this.is('(')) return this.node('thiscall', t, { args: this.args() }); return this.node('this', t); }
        if (t.v === 'super') this.fail('super is not supported here', t, 'Inheritance is outside the current AP CSA course.');
        if (t.v === 'new') return this.creation(t);
        if (t.v === 'else') this.fail("illegal start of expression", t);
        if (PRIMS.has(t.v)) this.fail("'.class' expected", t, 'A type name cannot be used as a value here.');
    }
    if (t.k === 'eof') { const at = this.t[Math.max(0, this.t.length - 2)]; if (this.inClass) this.fail('reached end of file while parsing', at, 'A closing } is missing. Count your braces.'); this.fail('illegal start of expression', at, 'Something is missing at the end of this line.'); }
    this.fail('illegal start of expression', t);
  }
  creation(t) {
    const bt = this.peek(); let ty;
    if (bt.k === 'kw' && PRIMS.has(bt.v)) { this.next(); ty = bt.v; }
    else {
      const save = this.p; this.next(); this.p = save;
      const nm = this.ident(); ty = nm.v; while (this.is('.')) { this.next(); ty = this.ident().v; }
      if (this.is('<')) { this.p--; ty = this.type(); while (ty.endsWith('[]')) { ty = ty.slice(0, -2); this.p -= 2; } }
    }
    if (this.is('(')) { const args = this.args(); if (this.is('{')) this.fail('anonymous classes are not supported here'); return this.node('new', t, { ty, args }); }
    if (!this.is('[')) this.fail("'(' or '[' expected", this.peek(), 'Use new ' + ty + '(...) for an object or new ' + ty + '[size] for an array.');
    const dims = []; let extra = 0;
    while (this.is('[')) {
      this.next(); if (this.eat(']')) { extra++; continue; }
      if (extra) this.fail("']' expected"); dims.push(this.expr()); this.expect(']');
    }
    let init = null;
    if (this.is('{')) { if (dims.length) this.fail("';' expected", this.peek(), 'Give either a size or a list of values, not both.'); init = this.arrInit(); }
    else if (!dims.length) this.fail('array dimension missing', this.peek(), 'Give the size: new ' + ty + '[10].');
    return this.node('newarr', t, { ety: ty, dims, extra, init });
  }
}

/* ------------------------------------------------------------------- types */
const BOX = { int: 'Integer', double: 'Double', boolean: 'Boolean', char: 'Character' };
const UNBOX = { Integer: 'int', Double: 'double', Boolean: 'boolean', Character: 'char' };
const isPrim = t => PRIMS.has(t);
const isNum = t => t === 'int' || t === 'double' || t === 'char';
const isArr = t => t.endsWith('[]');
const elemOf = t => t.slice(0, -2);
const isRef = t => !isPrim(t) && t !== 'void';
const baseOf = t => { const i = t.indexOf('<'); return i < 0 ? t : t.slice(0, i); };
const argOf = t => { const i = t.indexOf('<'); return i < 0 ? null : t.slice(i + 1, t.lastIndexOf('>')); };
const isList = t => !isArr(t) && (baseOf(t) === 'ArrayList' || baseOf(t) === 'List');
const unboxed = t => UNBOX[t] || t;
const EXC = { Throwable: null, Exception: 'Throwable', Error: 'Throwable', RuntimeException: 'Exception', IOException: 'Exception',
  FileNotFoundException: 'IOException', ArithmeticException: 'RuntimeException', NullPointerException: 'RuntimeException',
  IndexOutOfBoundsException: 'RuntimeException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException',
  StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', IllegalArgumentException: 'RuntimeException',
  IllegalStateException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', ClassCastException: 'RuntimeException',
  NegativeArraySizeException: 'RuntimeException', ConcurrentModificationException: 'RuntimeException',
  NoSuchElementException: 'RuntimeException', InputMismatchException: 'NoSuchElementException', StackOverflowError: 'Error',
  UnsupportedOperationException: 'RuntimeException' };
const excIs = (a, b) => { for (let x = a; x; x = EXC[x]) if (x === b) return true; return false; };
const CHECKED = c => c in EXC && !excIs(c, 'RuntimeException') && !excIs(c, 'Error');
const PKG = c => c === 'ConcurrentModificationException' || c === 'NoSuchElementException' || c === 'InputMismatchException' ? 'java.util.' :
  c === 'IOException' || c === 'FileNotFoundException' ? 'java.io.' : 'java.lang.';
const show = t => t === 'null' ? '<null>' : t.replace(/,/g, ', ');

function assignable(from, to, cv) {
  if (from === to) return true;
  if (to === 'double' && (from === 'int' || from === 'char')) return true;
  if (to === 'int' && from === 'char') return true;
  if (to === 'char' && from === 'int') return cv !== undefined && cv >= 0 && cv <= 65535;
  if (from === 'void' || to === 'void') return false;
  if (from === 'null') return isRef(to);
  if (isPrim(from)) return !isPrim(to) && (to === BOX[from] || to === 'Object');
  if (isPrim(to)) return !!UNBOX[from] && assignable(UNBOX[from], to);
  if (to === 'Object') return true;
  if (isArr(from) || isArr(to)) return isArr(from) && to === 'Object[]' && !isPrim(elemOf(from));
  if (isList(from) && isList(to)) {
    if (baseOf(from) === 'List' && baseOf(to) === 'ArrayList') return false;
    const a = argOf(from), b = argOf(to); return a === '' || a === null || b === null || a === b;
  }
  if (from in EXC && to in EXC) return excIs(from, to);
  return false;
}

/* ---------------------------------------------------------- runtime values */
class JStr { constructor(v) { this.v = v; } }
class JBox { constructor(ty, v) { this.ty = ty; this.v = v; } }
class JArr { constructor(ety, a) { this.ety = ety; this.a = a; } }
class JList { constructor(ety) { this.ety = ety; this.a = []; this.mod = 0; } }
class JObj { constructor(cls) { this.cls = cls; this.f = Object.create(null); } }
class JExc { constructor(cls, msg) { this.cls = cls; this.msg = msg; } }
class JFile { constructor(name) { this.name = name; } }
class JScan { constructor(text) { this.t = text; this.p = 0; this.closed = false; } }
const dflt = ty => ty === 'int' || ty === 'double' || ty === 'char' ? 0 : ty === 'boolean' ? false : null;

function fmtDouble(d) {
  if (Number.isNaN(d)) return 'NaN';
  if (d === Infinity) return 'Infinity'; if (d === -Infinity) return '-Infinity';
  if (d === 0) return Object.is(d, -0) ? '-0.0' : '0.0';
  if (Math.abs(d) === 5e-324) return d < 0 ? '-4.9E-324' : '4.9E-324';
  const a = Math.abs(d);
  if (a >= 1e-3 && a < 1e7) { const s = String(d); return s.includes('.') ? s : s + '.0'; }
  const m = /^(-?\d)(?:\.(\d+))?e([+-]\d+)$/.exec(d.toExponential());
  return m[1] + '.' + (m[2] || '0') + 'E' + Number(m[3]);
}
const fmtPrim = (v, ty) => ty === 'double' ? fmtDouble(v) : ty === 'char' ? String.fromCharCode(v) : String(v);

/* ----------------------------------------------------------------- runtime */
class Runtime {
  constructor(o) {
    this.o = o; this.out = ''; this.steps = 0; this.stack = []; this.nid = 1; this.intern = new Map(); this.cache = new Map();
    this.maxSteps = o.maxSteps || 3e6; this.snaps = o.trace ? [] : null; this.maxSnaps = o.maxSnaps || 2500; this.note = '';
    this.t0 = Date.now(); this.maxMs = o.maxMs || 5000; this.counts = Object.create(null); this.truncated = false;
    let s = o.seed; this.rand = s === undefined ? Math.random : () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    this.classes = [];
  }
  str(v) { let s = this.intern.get(v); if (!s) this.intern.set(v, s = new JStr(v)); return s; }
  box(ty, v) {
    if (ty === 'Double' || ty === 'Integer' && (v < -128 || v > 127)) return new JBox(ty, v);
    const k = ty + v; let b = this.cache.get(k); if (!b) this.cache.set(k, b = new JBox(ty, v)); return b;
  }
  id(o) { return o._id || (o._id = this.nid++); }
  line() { const f = this.stack[this.stack.length - 1]; return f ? f.line : 0; }
  thrown(cls, msg) {
    const e = new JExc(cls, msg); e.at = this.calls(); e.line = this.line(); return new JavaThrow(e);
  }
  calls() { return this.stack.slice().reverse().map(f => ({ m: f.m.label, line: f.line })); }
  halt(msg, line, hint) { const e = new LimitError(msg, line, hint); e.at = this.calls(); return e; }
  step(f, n, s, e) {
    f.line = n.line; this.counts[n.line] = (this.counts[n.line] || 0) + 1;
    if (++this.steps > this.maxSteps || (this.steps & 8191) === 0 && Date.now() - this.t0 > this.maxMs)
      throw this.halt('The program ran for too long and was stopped.', n.line, 'This is usually an infinite loop. Check that something inside the loop changes its condition.');
    if (this.snaps) this.snap(n.line, s === undefined ? n.s : s, e === undefined ? n.e : e);
  }
  print(s) {
    this.out += s;
    if (this.out.length > 200000) throw this.halt('The program printed too much and was stopped.', this.line(), 'Check the loop that prints.');
  }
  toStr(v) {
    if (v === null || v === undefined) return 'null';
    if (v instanceof JStr) return v.v;
    if (v instanceof JBox) return fmtPrim(v.v, UNBOX[v.ty]);
    if (v instanceof JList) return '[' + v.a.map(x => x === v ? '(this Collection)' : this.toStr(x)).join(', ') + ']';
    if (v instanceof JObj) {
      const m = (v.cls.methods.get('toString') || []).find(k => !k.params.length && !k.stat);
      if (m) { const r = this.invoke(m, v, []); return r === null ? 'null' : r.v; }
      return v.cls.name + '@' + this.hash(v);
    }
    if (v instanceof JArr) return (isArr(v.ety) ? '[' : '') + '[' + ({ int: 'I', double: 'D', boolean: 'Z', char: 'C' }[v.ety] || 'L' + v.ety + ';') + '@' + this.hash(v);
    if (v instanceof JExc) return PKG(v.cls) + v.cls + (v.msg === null ? '' : ': ' + v.msg);
    if (v instanceof JFile) return v.name;
    return 'java.lang.Object@' + this.hash(v);
  }
  hash(o) { return ((this.id(o) * 2654435761) >>> 4).toString(16); }
  equals(a, b) {
    if (a === b) return true; if (a === null || b === null) return false;
    if (a instanceof JStr) return b instanceof JStr && a.v === b.v;
    if (a instanceof JBox) return b instanceof JBox && a.ty === b.ty && a.v === b.v;
    if (a instanceof JObj) {
      const m = (a.cls.methods.get('equals') || []).find(k => k.params.length === 1 && k.params[0].ty === 'Object' && !k.stat);
      return m ? this.invoke(m, a, [b]) : false;
    }
    if (a instanceof JList) return b instanceof JList && a.a.length === b.a.length && a.a.every((x, i) => this.equals(x, b.a[i]));
    return false;
  }
  invoke(m, self, args) {
    if (this.stack.length > 900) throw this.thrown('StackOverflowError', null);
    const f = { m, s: new Array(m.n), self, ret: undefined, line: m.line };
    for (let i = 0; i < args.length; i++) f.s[i] = args[i];
    this.stack.push(f); m.run(f); this.stack.pop();
    if (this.snaps && m.ret !== 'void' && m.ret !== null) this.note = m.name + ' returns ' + this.brief(f.ret, m.ret);
    return f.ret;
  }
  brief(v, ty) {
    if (isPrim(ty)) return ty === 'char' ? "'" + fmtPrim(v, ty) + "'" : fmtPrim(v, ty);
    if (v === null || v === undefined) return 'null';
    if (v instanceof JStr) return JSON.stringify(v.v);
    if (v instanceof JBox) return fmtPrim(v.v, UNBOX[v.ty]);
    return 'a reference to ' + (v instanceof JObj ? v.cls.name : v instanceof JList ? 'an ArrayList' : v instanceof JArr ? 'an array' : 'an object') + ' #' + this.id(v);
  }
  /* snapshot for the visualizer: frames, reachable heap, statics, output so far */
  snap(line, s, e, extra) {
    if (this.snaps.length >= this.maxSnaps) { this.truncated = true; return; }
    const heap = {}, self = this, seen = new Set();
    const val = (v, ty) => {
      if (v === undefined) return { p: '?', t: ty, u: 1 };
      if (isPrim(ty)) return { p: ty === 'char' ? "'" + fmtPrim(v, ty) + "'" : fmtPrim(v, ty), t: ty };
      if (v === null) return { p: 'null', t: ty, z: 1 };
      if (v instanceof JStr) { if (!self.o.showStrings) return { p: JSON.stringify(v.v), t: 'String' }; obj(v); return { r: self.id(v) }; }
      if (v instanceof JBox) return { p: fmtPrim(v.v, UNBOX[v.ty]), t: v.ty };
      obj(v); return { r: self.id(v) };
    };
    const obj = o => {
      const id = self.id(o); if (seen.has(id)) return; seen.add(id); let h;
      if (o instanceof JObj) { h = { id, k: 'obj', cls: o.cls.name, f: [] }; heap[id] = h; for (const x of o.cls.inst) h.f.push({ n: x.name, t: x.ty, v: val(o.f[x.name], x.ty) }); }
      else if (o instanceof JArr) { h = { id, k: 'arr', ety: o.ety, a: null }; heap[id] = h; h.a = o.a.map(x => val(x, o.ety)); }
      else if (o instanceof JList) { h = { id, k: 'list', ety: o.ety || 'Object', a: null }; heap[id] = h; h.a = o.a.map(x => val(x, 'Object')); }
      else if (o instanceof JStr) heap[id] = { id, k: 'str', v: o.v };
      else if (o instanceof JScan) heap[id] = { id, k: 'scan', t: o.t, p: o.p, closed: o.closed };
      else if (o instanceof JFile) heap[id] = { id, k: 'obj', cls: 'File', f: [{ n: 'name', t: 'String', v: { p: JSON.stringify(o.name), t: 'String' } }] };
      else if (o instanceof JExc) heap[id] = { id, k: 'obj', cls: o.cls, f: [] };
      else heap[id] = { id, k: 'obj', cls: 'Object', f: [] };
    };
    const frames = this.stack.map(f => {
      const vars = []; if (f.self) vars.push({ n: 'this', t: f.self.cls.name, v: val(f.self, 'Object') });
      for (let i = 0; i < f.s.length; i++) { const d = f.m.slots[i]; if (f.s[i] === undefined && !(f.live && f.live.has(i))) continue; if (d.name === 'args' && f.m.name === 'main') continue; vars.push({ n: d.name, t: d.ty, v: val(f.s[i], d.ty) }); }
      return { m: f.m.label, line: f.line, vars };
    });
    const statics = [];
    for (const c of this.classes) for (const x of c.stat) statics.push({ cls: c.name, n: x.name, t: x.ty, fin: x.fin, v: val(c.st[x.name], x.ty) });
    this.snaps.push(Object.assign({ line, s, e, frames, heap, statics, out: this.out.length, note: this.note }, extra)); this.note = '';
  }
}

/* --------------------------------------------------------- library methods */
/* Each entry: {p: param types, r: return type, f: implementation, ap: on the Java Quick Reference} */
const lib = (p, r, f, ap) => ({ p, r, f, ap: !!ap });
const WS = /\s/;
const LIB = {
  String: {
    length: [lib([], 'int', (R, s) => s.v.length, 1)],
    substring: [
      lib(['int', 'int'], 'String', (R, s, a, b) => { const n = s.v.length; if (a < 0 || b > n || a > b) throw R.thrown('StringIndexOutOfBoundsException', 'begin ' + a + ', end ' + b + ', length ' + n); return new JStr(s.v.slice(a, b)); }, 1),
      lib(['int'], 'String', (R, s, a) => { const n = s.v.length; if (a < 0 || a > n) throw R.thrown('StringIndexOutOfBoundsException', 'begin ' + a + ', end ' + n + ', length ' + n); return new JStr(s.v.slice(a)); }, 1)],
    indexOf: [lib(['String'], 'int', (R, s, t) => s.v.indexOf(t.v), 1), lib(['char'], 'int', (R, s, t) => s.v.indexOf(String.fromCharCode(t))),
      lib(['String', 'int'], 'int', (R, s, t, i) => s.v.indexOf(t.v, i))],
    equals: [lib(['Object'], 'boolean', (R, s, t) => R.equals(s, t), 1)],
    compareTo: [lib(['String'], 'int', (R, s, t) => { const a = s.v, b = t.v, n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a.charCodeAt(i) - b.charCodeAt(i); return a.length - b.length; }, 1)],
    split: [lib(['String'], 'String[]', (R, s, d) => {
      let parts; if (s.v === '') parts = ['']; else {
        parts = s.v.split(d.v.length === 1 && !'.$|()[{^?*+\\'.includes(d.v) ? d.v : new RegExp(d.v));
        while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
        if (parts.length === 1 && parts[0] === '') parts = [];
      }
      return new JArr('String', parts.map(x => new JStr(x)));
    }, 1)],
    charAt: [lib(['int'], 'char', (R, s, i) => { if (i < 0 || i >= s.v.length) throw R.thrown('StringIndexOutOfBoundsException', 'String index out of range: ' + i); return s.v.charCodeAt(i); })],
    equalsIgnoreCase: [lib(['String'], 'boolean', (R, s, t) => t !== null && s.v.toLowerCase() === t.v.toLowerCase())],
    toUpperCase: [lib([], 'String', (R, s) => new JStr(s.v.toUpperCase()))], toLowerCase: [lib([], 'String', (R, s) => new JStr(s.v.toLowerCase()))],
    contains: [lib(['String'], 'boolean', (R, s, t) => s.v.includes(t.v))], isEmpty: [lib([], 'boolean', (R, s) => s.v === '')],
    trim: [lib([], 'String', (R, s) => new JStr(s.v.trim()))], replace: [lib(['String', 'String'], 'String', (R, s, a, b) => new JStr(s.v.split(a.v).join(b.v)))],
    startsWith: [lib(['String'], 'boolean', (R, s, t) => s.v.startsWith(t.v))], endsWith: [lib(['String'], 'boolean', (R, s, t) => s.v.endsWith(t.v))],
    lastIndexOf: [lib(['String'], 'int', (R, s, t) => s.v.lastIndexOf(t.v))], concat: [lib(['String'], 'String', (R, s, t) => new JStr(s.v + t.v))],
    toString: [lib([], 'String', (R, s) => s, 1)],
    hashCode: [lib([], 'int', (R, s) => { let h = 0; for (const c of s.v) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h; })]
  },
  Integer: {
    intValue: [lib([], 'int', (R, b) => b.v)], doubleValue: [lib([], 'double', (R, b) => b.v)], equals: [lib(['Object'], 'boolean', (R, a, b) => R.equals(a, b), 1)],
    compareTo: [lib(['Integer'], 'int', (R, a, b) => a.v < b.v ? -1 : a.v > b.v ? 1 : 0)], toString: [lib([], 'String', (R, b) => new JStr(R.toStr(b)), 1)], hashCode: [lib([], 'int', (R, b) => b.v)]
  },
  Double: {
    intValue: [lib([], 'int', (R, b) => toInt(b.v))], doubleValue: [lib([], 'double', (R, b) => b.v)], equals: [lib(['Object'], 'boolean', (R, a, b) => R.equals(a, b), 1)],
    compareTo: [lib(['Double'], 'int', (R, a, b) => a.v < b.v ? -1 : a.v > b.v ? 1 : 0)], toString: [lib([], 'String', (R, b) => new JStr(R.toStr(b)), 1)], isNaN: [lib([], 'boolean', (R, b) => Number.isNaN(b.v))]
  },
  Boolean: { booleanValue: [lib([], 'boolean', (R, b) => b.v)], equals: [lib(['Object'], 'boolean', (R, a, b) => R.equals(a, b), 1)], toString: [lib([], 'String', (R, b) => new JStr(R.toStr(b)), 1)] },
  Character: { charValue: [lib([], 'char', (R, b) => b.v)], equals: [lib(['Object'], 'boolean', (R, a, b) => R.equals(a, b), 1)], toString: [lib([], 'String', (R, b) => new JStr(R.toStr(b)), 1)] },
  Scanner: {
    next: [lib([], 'String', (R, s) => new JStr(token(R, s)), 1)],
    nextInt: [lib([], 'int', (R, s) => { const p = s.p, w = token(R, s); const okI = /^[+-]?\d+$/.test(w); if (!okI || Number(w) > 2147483647 || Number(w) < -2147483648) { s.p = p; throw R.thrown('InputMismatchException', okI ? 'For input string: "' + w + '"' : null); } return Number(w) | 0; }, 1)],
    nextDouble: [lib([], 'double', (R, s) => { const p = s.p, w = token(R, s); if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(w)) { s.p = p; throw R.thrown('InputMismatchException', null); } return Number(w); }, 1)],
    nextBoolean: [lib([], 'boolean', (R, s) => { const p = s.p, w = token(R, s); if (!/^(true|false)$/i.test(w)) { s.p = p; throw R.thrown('InputMismatchException', null); } return /^true$/i.test(w); }, 1)],
    nextLine: [lib([], 'String', (R, s) => { open(R, s); if (s.p >= s.t.length) throw R.thrown('NoSuchElementException', 'No line found'); let j = s.t.indexOf('\n', s.p); const v = s.t.slice(s.p, j < 0 ? s.t.length : j); s.p = j < 0 ? s.t.length : j + 1; return new JStr(v.replace(/\r$/, '')); }, 1)],
    hasNext: [lib([], 'boolean', (R, s) => { open(R, s); return /\S/.test(s.t.slice(s.p)); }, 1)],
    hasNextInt: [lib([], 'boolean', (R, s) => { open(R, s); return /^\s*[+-]?\d+(\s|$)/.test(s.t.slice(s.p)); })],
    hasNextDouble: [lib([], 'boolean', (R, s) => { open(R, s); return /^\s*[+-]?(\d+\.?\d*|\.\d+)(\s|$)/.test(s.t.slice(s.p)); })],
    hasNextLine: [lib([], 'boolean', (R, s) => { open(R, s); return s.p < s.t.length; })],
    close: [lib([], 'void', (R, s) => { s.closed = true; }, 1)]
  },
  File: { exists: [lib([], 'boolean', (R, f) => !!(R.o.files && f.name in R.o.files))], getName: [lib([], 'String', (R, f) => new JStr(f.name.split('/').pop()))] },
  Object: { equals: [lib(['Object'], 'boolean', (R, a, b) => R.equals(a, b), 1)], toString: [lib([], 'String', (R, a) => new JStr(R.toStr(a)), 1)], hashCode: [lib([], 'int', (R, a) => R.id(a) * 7919)] }
};
function open(R, s) { if (s.closed) throw R.thrown('IllegalStateException', 'Scanner closed'); }
function token(R, s) {
  open(R, s); let i = s.p; while (i < s.t.length && WS.test(s.t[i])) i++;
  if (i >= s.t.length) throw R.thrown('NoSuchElementException', null);
  let j = i; while (j < s.t.length && !WS.test(s.t[j])) j++; s.p = j; return s.t.slice(i, j);
}
const badIndex = (R, i, n) => R.thrown('IndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + n);
/* ArrayList methods; E stands for the element type */
const LISTLIB = {
  size: [lib([], 'int', (R, l) => l.a.length, 1)],
  add: [lib(['E'], 'boolean', (R, l, x) => { l.a.push(x); l.mod++; return true; }, 1),
    lib(['int', 'E'], 'void', (R, l, i, x) => { if (i < 0 || i > l.a.length) throw R.thrown('IndexOutOfBoundsException', 'Index: ' + i + ', Size: ' + l.a.length); l.a.splice(i, 0, x); l.mod++; }, 1)],
  get: [lib(['int'], 'E', (R, l, i) => { if (i < 0 || i >= l.a.length) throw badIndex(R, i, l.a.length); return l.a[i]; }, 1)],
  set: [lib(['int', 'E'], 'E', (R, l, i, x) => { if (i < 0 || i >= l.a.length) throw badIndex(R, i, l.a.length); const o = l.a[i]; l.a[i] = x; return o; }, 1)],
  remove: [lib(['int'], 'E', (R, l, i) => { if (i < 0 || i >= l.a.length) throw badIndex(R, i, l.a.length); l.mod++; return l.a.splice(i, 1)[0]; }, 1),
    lib(['Object'], 'boolean', (R, l, x) => { const i = l.a.findIndex(y => x === null ? y === null : R.equals(x, y)); if (i < 0) return false; l.a.splice(i, 1); l.mod++; return true; })],
  isEmpty: [lib([], 'boolean', (R, l) => l.a.length === 0)], clear: [lib([], 'void', (R, l) => { l.a.length = 0; l.mod++; })],
  contains: [lib(['Object'], 'boolean', (R, l, x) => l.a.some(y => x === null ? y === null : R.equals(x, y)))],
  indexOf: [lib(['Object'], 'int', (R, l, x) => l.a.findIndex(y => x === null ? y === null : R.equals(x, y)))],
  addAll: [lib(['ArrayList<E>'], 'boolean', (R, l, m) => { l.a.push(...m.a); l.mod++; return m.a.length > 0; })],
  equals: [lib(['Object'], 'boolean', (R, l, x) => R.equals(l, x), 1)], toString: [lib([], 'String', (R, l) => new JStr(R.toStr(l)), 1)]
};
const toInt = d => Number.isNaN(d) ? 0 : d >= 2147483647 ? 2147483647 : d <= -2147483648 ? -2147483648 : Math.trunc(d) | 0;
const parseI = (R, s) => { if (s === null || !/^[+-]?\d+$/.test(s.v) || Number(s.v) > 2147483647 || Number(s.v) < -2147483648) throw R.thrown('NumberFormatException', s === null ? 'null' : 'For input string: "' + s.v + '"'); return Number(s.v); };
const parseD = (R, s) => { if (s === null) throw R.thrown('NullPointerException', null); const w = s.v.trim(); if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(w)) throw R.thrown('NumberFormatException', w === '' ? 'empty String' : 'For input string: "' + s.v + '"'); return Number(w); };
const arrText = (R, a) => a === null ? 'null' : '[' + a.a.map(x => isPrim(a.ety) ? fmtPrim(x, a.ety) : R.toStr(x)).join(', ') + ']';
const cmpVal = (R, a, b) => a instanceof JStr ? LIB.String.compareTo[0].f(R, a, b) : a.v - b.v;
const STATIC = {
  Math: {
    abs: [lib(['int'], 'int', (R, x) => Math.abs(x) | 0, 1), lib(['double'], 'double', (R, x) => Math.abs(x), 1)],
    pow: [lib(['double', 'double'], 'double', (R, a, b) => Math.pow(a, b), 1)], sqrt: [lib(['double'], 'double', (R, x) => Math.sqrt(x), 1)],
    random: [lib([], 'double', R => R.rand(), 1)],
    max: [lib(['int', 'int'], 'int', (R, a, b) => Math.max(a, b)), lib(['double', 'double'], 'double', (R, a, b) => Math.max(a, b))],
    min: [lib(['int', 'int'], 'int', (R, a, b) => Math.min(a, b)), lib(['double', 'double'], 'double', (R, a, b) => Math.min(a, b))],
    floor: [lib(['double'], 'double', (R, x) => Math.floor(x))], ceil: [lib(['double'], 'double', (R, x) => Math.ceil(x))]
  },
  Integer: {
    parseInt: [lib(['String'], 'int', (R, s) => parseI(R, s), 1)], toString: [lib(['int'], 'String', (R, x) => new JStr(String(x)))],
    valueOf: [lib(['int'], 'Integer', (R, x) => R.box('Integer', x)), lib(['String'], 'Integer', (R, s) => R.box('Integer', parseI(R, s)))],
    compare: [lib(['int', 'int'], 'int', (R, a, b) => a < b ? -1 : a > b ? 1 : 0)]
  },
  Double: {
    parseDouble: [lib(['String'], 'double', (R, s) => parseD(R, s), 1)], toString: [lib(['double'], 'String', (R, x) => new JStr(fmtDouble(x)))],
    valueOf: [lib(['double'], 'Double', (R, x) => R.box('Double', x)), lib(['String'], 'Double', (R, s) => R.box('Double', parseD(R, s)))],
    compare: [lib(['double', 'double'], 'int', (R, a, b) => a < b ? -1 : a > b ? 1 : 0)]
  },
  Boolean: { parseBoolean: [lib(['String'], 'boolean', (R, s) => s !== null && s.v.toLowerCase() === 'true')] },
  Character: {
    isDigit: [lib(['char'], 'boolean', (R, c) => c >= 48 && c <= 57)], isLetter: [lib(['char'], 'boolean', (R, c) => /[A-Za-z]/.test(String.fromCharCode(c)))],
    isUpperCase: [lib(['char'], 'boolean', (R, c) => c >= 65 && c <= 90)], isLowerCase: [lib(['char'], 'boolean', (R, c) => c >= 97 && c <= 122)],
    toUpperCase: [lib(['char'], 'char', (R, c) => String.fromCharCode(c).toUpperCase().charCodeAt(0))], toLowerCase: [lib(['char'], 'char', (R, c) => String.fromCharCode(c).toLowerCase().charCodeAt(0))]
  },
  String: {
    valueOf: ['int', 'double', 'boolean', 'char'].map(t => lib([t], 'String', (R, x) => new JStr(fmtPrim(x, t)))).concat([lib(['Object'], 'String', (R, x) => new JStr(R.toStr(x)))])
  },
  Arrays: {
    toString: ['int', 'double', 'boolean', 'char', 'Object'].map(t => lib([t + '[]'], 'String', (R, a) => new JStr(arrText(R, a)))),
    deepToString: [lib(['Object[]'], 'String', (R, a) => { const g = x => x === null ? 'null' : x instanceof JArr ? isArr(x.ety) || !isPrim(x.ety) ? '[' + x.a.map(g).join(', ') + ']' : arrText(R, x) : R.toStr(x); return new JStr(g(a)); })],
    sort: [lib(['int[]'], 'void', (R, a) => { a.a.sort((x, y) => x - y); }), lib(['double[]'], 'void', (R, a) => { a.a.sort((x, y) => x - y); }), lib(['String[]'], 'void', (R, a) => { a.a.sort((x, y) => cmpVal(R, x, y)); })],
    fill: ['int', 'double', 'boolean', 'char', 'Object'].map(t => lib([t + '[]', t], 'void', (R, a, x) => { a.a.fill(x); })),
    equals: ['int', 'double', 'boolean', 'char', 'Object'].map(t => lib([t + '[]', t + '[]'], 'boolean', (R, a, b) => a === b || !!a && !!b && a.a.length === b.a.length && a.a.every((x, i) => isPrim(t) ? x === b.a[i] : R.equals(x, b.a[i])))),
    copyOf: ['int', 'double', 'boolean', 'char'].map(t => lib([t + '[]', 'int'], t + '[]', (R, a, n) => new JArr(t, Array.from({ length: n }, (_, i) => i < a.a.length ? a.a[i] : dflt(t)))))
  },
  Collections: { sort: [lib(['List'], 'void', (R, l) => { l.a.sort((x, y) => cmpVal(R, x, y)); l.mod++; })] }
};
const CONST = { Integer: { MAX_VALUE: ['int', 2147483647], MIN_VALUE: ['int', -2147483648] }, Double: { MAX_VALUE: ['double', Number.MAX_VALUE], MIN_VALUE: ['double', 5e-324] }, Math: { PI: ['double', Math.PI], E: ['double', Math.E] } };
const IMPORTS = { ArrayList: 'java.util', List: 'java.util', Scanner: 'java.util', Arrays: 'java.util', Collections: 'java.util', File: 'java.io', IOException: 'java.io', FileNotFoundException: 'java.io' };

/* ---------------------------------------------------- compiler to closures */
/* Definite assignment: x.da holds the variables that certainly have a value at this point, x.ma those that may have one. */
const state = x => ({ da: new Set(x.da), ma: new Set(x.ma) });
const either = (p, q) => new Set([...p, ...q]);
const merge = (p, q) => !p ? q : !q ? p : { da: new Set([...p.da].filter(v => q.da.has(v))), ma: either(p.ma, q.ma) };
const enter = (x, s) => { if (s) { x.da = s.da; x.ma = s.ma; } };
const blank = v => v.fin && !v.init;                     // final, and declared without a value
const an = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t;
class Compiler {
  constructor(ast, src, opt) {
    this.src = src; this.o = opt; this.errors = []; this.classes = new Map(); this.notes = new Map(); this.R = null; this.ast = ast;
    if (ast.methods.length || ast.body.length || !ast.classes.length) {
      const body = { k: 'block', body: ast.body, line: 1, col: 1, s: 0, e: 0 };
      const main = { k: 'method', name: 'main', ret: 'void', mods: { pub: true, stat: true }, params: [], thr: ['Exception'], body, line: 1, col: 1 };
      const hasMain = ast.methods.some(m => m.name === 'main') || ast.classes.some(c => c.methods.some(m => m.name === 'main' && m.mods.stat && m.ret === 'void'));      // loose methods, but no loose statements: the main of a class runs
      const ms = ast.methods.map(m => Object.assign({}, m, { mods: Object.assign({}, m.mods, { stat: true }) }));
      ast.classes.unshift({ name: ast.classes.some(c => c.name === 'Main') ? 'Main$' : 'Main', implicit: true, mods: { pub: true }, fields: [], ctors: [], methods: hasMain && !ast.body.length ? ms : ms.concat([main]), line: 1, col: 1 });
    }
  }
  /* Main$ holds the loose code of a program that has its own class Main. The name says nothing to a student, so no message shows it */
  err(msg, at, hint) { const own = t => t && t.replace(/ in class Main\$|\n  location: class Main\$/g, '').replace('Check the spelling and that the method is in the Main$ class.', 'Check the spelling. Call a method of your class Main with the class in front: Main.name(...)'); throw new CompileError(own(msg), at, own(hint)); }
  guard(fn) { try { return fn(); } catch (e) { if (e instanceof CompileError) { this.errors.push(e); return null; } throw e; } }
  remark(k, text, at) { if (!this.notes.has(k)) this.notes.set(k, { text, line: at.line }); }

  checkType(ty, at) {
    let b = ty; while (isArr(b)) b = elemOf(b);
    if (isPrim(b) || b === 'void') return ty;
    const g = argOf(b), n = baseOf(b);
    if (g !== null && g !== '') this.checkType(g, at);
    if (this.classes.has(n) || n in LIB || n in EXC || n === 'ArrayList' || n === 'List' || n === 'Math') { this.needImport(n, at); return ty; }
    const lc = { string: 'String', integer: 'Integer', Int: 'int', Boolean: 'boolean', bool: 'boolean', arraylist: 'ArrayList', Arraylist: 'ArrayList', Str: 'String' }[n];
    this.err('cannot find symbol\n  symbol: class ' + n, at, lc ? 'Java is case-sensitive. Did you mean ' + lc + '?' : 'No class named ' + n + ' exists in this program.');
  }
  needImport(n, at) {
    const p = IMPORTS[n]; if (!p || !this.o.strictImports) return;
    if (!this.ast.imports.some(i => i === p + '.' + n || i === p + '.*')) this.err('cannot find symbol\n  symbol: class ' + n, at, 'Add this line at the top: import ' + p + '.' + n + ';');
  }

  compile() {
    for (const c of this.ast.classes) this.guard(() => {
      if (this.classes.has(c.name)) this.err('duplicate class: ' + c.name, c);
      this.classes.set(c.name, { name: c.name, node: c, fields: new Map(), methods: new Map(), ctors: [], inst: [], stat: [], st: Object.create(null), implicit: !!c.implicit });
    });
    for (const c of this.classes.values()) this.members(c);
    for (const c of this.classes.values()) this.bodies(c);
    return this.errors.length === 0;
  }
  members(c) {
    for (const f of c.node.fields) for (const v of f.vars) this.guard(() => {
      this.checkType(v.ty, f);
      if (c.fields.has(v.name)) this.err('variable ' + v.name + ' is already defined in class ' + c.name, v);
      const info = { name: v.name, ty: v.ty, stat: f.mods.stat, fin: f.mods.fin, priv: f.mods.priv, init: v.init, line: v.line, col: v.col, cls: c, field: true };
      c.fields.set(v.name, info); (info.stat ? c.stat : c.inst).push(info);
    });
    const callable = (m, isC) => this.guard(() => {
      for (const p of m.params) this.checkType(p.ty, p);
      if (!isC) this.checkType(m.ret, m);
      const sig = m.params.map(p => p.ty);
      const list = isC ? c.ctors : c.methods.get(m.name) || [];
      if (list.some(o => o.params.length === sig.length && o.params.every((p, i) => p.ty === sig[i])))
        this.err((isC ? 'constructor ' + c.name : 'method ' + m.name) + '(' + sig.join(',') + ') is already defined in class ' + c.name, m, 'Overloaded versions must differ in their parameter types.');
      const info = { name: m.name, label: isC ? 'new ' + c.name : c.implicit ? m.name : c.name + '.' + m.name, cls: c, params: m.params, ret: isC ? null : m.ret, stat: !isC && m.mods.stat, priv: m.mods.priv, thr: m.thr, node: m, line: m.line, n: 0, slots: [], run: null, ctor: isC };
      list.push(info); if (!isC) c.methods.set(m.name, list);
      if (!isC && m.name === c.name) this.remark('voidctor' + c.name, 'Line ' + m.line + ': "' + m.name + '" has a return type, so Java treats it as an ordinary method, not a constructor.', m);
    });
    for (const m of c.node.ctors) callable(m, true);
    for (const m of c.node.methods) callable(m, false);
    if (!c.ctors.length) c.ctors.push({ name: c.name, label: 'new ' + c.name, cls: c, params: [], ret: null, stat: false, priv: false, thr: [], node: null, line: c.node.line, n: 0, slots: [], run: () => 0, ctor: true, dflt: true });
  }
  ctxFor(c, m) { return { cls: c, m, scopes: [new Map()], stat: m ? m.stat : false, n: 0, slots: [], da: new Set(), ma: new Set(), loops: [], thr: m ? m.thr : [], catches: [], ctor: m && m.ctor }; }
  bodies(c) {
    for (const f of c.fields.values()) this.guard(() => {
      if (!f.init) { if (f.fin && !c.node.ctors.length) this.err('variable ' + f.name + ' not initialized in the default constructor', f, 'A final variable needs its value here or in a constructor.'); return; }
      const x = this.ctxFor(c, null); x.stat = f.stat; x.f = f;
      const e = this.initExpr(f.init, f.ty, x); f.initF = e; f.initN = x.n; f.initS = x.slots;
    });
    const each = m => {
      if (!m.node) return; const x = this.ctxFor(c, m);
      this.guard(() => { for (const p of m.params) { const v = this.declare(x, p.name, p.ty, p, p.fin); v.param = true; x.da.add(v); } });
      const r = this.stmts(m.node.body.body, x), clean = !this.errors.some(e => e.line >= m.node.line && e.line <= (m.node.endLine || 1e9));
      m.n = x.max || x.n; m.slots = x.slots; m.run = r.f;
      if (this.o.stubs && m.ret && m.ret !== 'void' && !m.node.body.body.length) {       // graders let one part be checked while another is still empty
        m.run = () => { throw new LimitError(m.name + ' is still empty.', m.line, 'Write its body, then run again. Java itself does not even compile ' + an(m.ret) + ' method without a return.', 'empty'); }; return;
      }
      if (m.ctor && !r.done && clean) this.guard(() => this.allSet(x, { line: m.node.endLine || m.line, col: 1 }));
      if (m.ret && m.ret !== 'void' && !r.done && clean)
        this.errors.push(new CompileError('missing return statement', { line: m.node.endLine || m.line, col: 1 }, 'Every path through ' + an(m.ret) + ' method must return a value. What happens when no if is true, or a loop never runs?'));
    };
    c.ctors.forEach(each); for (const l of c.methods.values()) l.forEach(each);
  }

  /* a constructor has to give every blank final field its value */
  allSet(x, at) { for (const f of x.cls.fields.values()) if (blank(f) && !x.da.has(f)) this.err('variable ' + f.name + ' might not have been initialized', at, 'The constructor ends here, and the final variable ' + f.name + ' may still have no value.'); }
  /* one loop body and the state after the loop. endless: the condition is the literal true. once: the condition comes after the body.
   * tail compiles what runs between two rounds (the update of a for loop, the condition of a do loop). */
  loop(x, body, endless, once, tail) {
    const s0 = state(x), lo = x.slots.length, l = { brk: false }; let b;
    x.loops.push(l); try { b = this.scoped(x, () => this.stmt(body, x)); } finally { x.loops.pop(); }
    const end = merge(b.done ? null : state(x), l.cont); enter(x, end);
    const t = tail ? tail() : null;
    if (end) for (const v of x.ma) if (v.fin && !s0.ma.has(v) && (v.field || v.slot < lo)) this.errors.push(new CompileError('variable ' + v.name + ' might be assigned in loop', v.set, 'A final variable gets its value only once.'));
    enter(x, merge(endless ? null : once ? state(x) : { da: s0.da, ma: end ? either(s0.ma, x.ma) : s0.ma }, l.out));
    return { f: b.f, t, done: endless && !l.brk };
  }

  /* scopes */
  declare(x, name, ty, at, fin) {
    for (const s of x.scopes) if (s.has(name)) this.err('variable ' + name + ' is already defined in ' + (x.m ? (x.m.ctor ? 'constructor ' : 'method ') + x.m.name + '(' + x.m.params.map(p => p.ty).join(',') + ')' : 'class ' + x.cls.name), at, 'Drop the type to reuse the existing variable, or pick a new name.');
    const v = { name, ty, slot: x.slots.length, fin: !!fin, local: true, line: at.line };
    x.slots.push({ name, ty }); x.n = x.max = x.slots.length; x.scopes[x.scopes.length - 1].set(name, v); return v;
  }
  lookup(x, name) { for (let i = x.scopes.length - 1; i >= 0; i--) if (x.scopes[i].has(name)) return x.scopes[i].get(name); return x.cls.fields.get(name) || null; }

  /* statements: returns {f, done}; f(frame) -> 0 normal, 1 break, 2 continue, 3 return */
  stmts(list, x) {
    const fs = []; let done = false, dead = false;
    for (const s of list) {
      if (done && !dead) { dead = true; this.errors.push(new CompileError('unreachable statement', s, 'Nothing after a return, break or endless loop can run.')); }
      const r = this.guard(() => this.stmt(s, x));
      if (r) { const no = this.o.skip; fs.push(no && list === this.ast.body && s.line >= no[0] && s.line <= no[1] ? () => 0 : r.f); if (r.done) done = true; }   // skip: lines whose loose statements compile, but do not run
    }
    if (fs.length === 1) return { f: fs[0], done };
    return { f: fr => { for (let i = 0; i < fs.length; i++) { const c = fs[i](fr); if (c) return c; } return 0; }, done };
  }
  scoped(x, fn) {
    x.scopes.push(new Map()); const lo = x.slots.length;
    try {
      const r = fn(), hi = x.slots.length; if (hi === lo || !r) return r; const g = r.f;
      return { f: fr => { const c = g(fr); for (let i = lo; i < hi; i++) { fr.s[i] = undefined; if (fr.live) fr.live.delete(i); } return c; }, done: r.done };
    } finally { x.scopes.pop(); }
  }
  boolCond(n, x, kind) {
    const c = this.expr(n, x);
    if (unboxed(c.ty) !== 'boolean') this.err('incompatible types: ' + show(c.ty) + ' cannot be converted to boolean', n, n.k === 'assign' ? 'Use == to compare. A single = assigns.' : 'The condition of ' + kind + ' must be true or false.');
    return this.conv(c, 'boolean', n);
  }
  stmt(n, x) {
    const C = this, step = (fr, s, e) => C.R.step(fr, n, s, e);
    switch (n.k) {
      case 'block': return this.scoped(x, () => this.stmts(n.body, x));
      case 'empty':
        if (n.stray) this.remark('stray' + n.line, 'Line ' + n.line + ': the ; right after the ' + n.stray + ' header is an empty body, so the block below it is not controlled by the ' + n.stray + '.', n);
        return { f: () => 0 };
      case 'local': {
        const fs = [];
        for (const v of n.vars) {
          this.checkType(v.ty, n);
          if (!v.init) { const d = this.declare(x, v.name, v.ty, v, n.fin); fs.push(fr => { step(fr); (fr.live || (fr.live = new Set())).add(d.slot); fr.s[d.slot] = undefined; }); continue; }
          const d = this.declare(x, v.name, v.ty, v, n.fin); d.init = v.init; d.now = true;      // the new name already counts on the right side, but it has no value there
          let g = null, bad = null; try { g = this.initExpr(v.init, v.ty, x, v); } catch (e) { bad = e; }
          d.now = false; x.da.add(d); x.ma.add(d); if (n.fin && v.init.k === 'lit') d.cv = v.init.v;
          if (bad) throw bad;
          fs.push(fr => { step(fr); fr.s[d.slot] = g(fr); });
        }
        return { f: fr => { for (const g of fs) g(fr); return 0; } };
      }
      case 'expr': { const e = this.expr(n.x, x, true); return { f: fr => { step(fr); e.f(fr); return 0; } }; }
      case 'if': {
        const c = this.boolCond(n.c, x, 'if'), text = this.text(n.c), s0 = state(x);
        const a = this.scoped(x, () => this.stmt(n.a, x)), s1 = a.done ? null : state(x); enter(x, s0);
        const b = n.b ? this.scoped(x, () => this.stmt(n.b, x)) : null; enter(x, merge(s1, b && b.done ? null : state(x)));
        const fa = a.f, fb = b && b.f;
        return { f: fr => { step(fr, n.c.s, n.c.e); const v = c(fr); C.said(text, v); return v ? fa(fr) : fb ? fb(fr) : 0; }, done: !!(b && a.done && b.done) };
      }
      case 'while': case 'dowhile': {
        const cv = this.constBool(n.c, x), text = this.text(n.c);
        if (n.k === 'while') {
          const c = this.boolCond(n.c, x, 'while');
          if (cv === false) this.err('unreachable statement', n.body);
          const l = this.loop(x, n.body, cv === true, false), g = l.f;
          return { done: l.done, f: fr => { for (;;) { step(fr, n.c.s, n.c.e); const v = c(fr); C.said(text, v); if (!v) return 0; const k = g(fr); if (k === 1) return 0; if (k === 3) return 3; } } };
        }
        const l = this.loop(x, n.body, cv === true, true, () => this.boolCond(n.c, x, 'while')), g = l.f, c = l.t;
        return { done: l.done, f: fr => { for (;;) { const k = g(fr); if (k === 1) return 0; if (k === 3) return 3; step(fr, n.c.s, n.c.e); const v = c(fr); C.said(text, v); if (!v) return 0; } } };
      }
      case 'for': return this.scoped(x, () => {
        const init = n.init.map(s => this.stmt(s, x).f); const cv = n.c ? this.constBool(n.c, x) : true, text = n.c && this.text(n.c);
        const c = n.c ? this.boolCond(n.c, x, 'for') : null;
        const l = this.loop(x, n.body, cv === true, false, () => n.upd.map(s => this.stmt(s, x).f)), upd = l.t, g = l.f;
        return { done: l.done, f: fr => {
          for (const s of init) s(fr);
          for (;;) {
            if (c) { step(fr, n.c.s, n.c.e); const v = c(fr); C.said(text, v); if (!v) return 0; }
            const k = g(fr); if (k === 1) return 0; if (k === 3) return 3;
            for (const s of upd) s(fr);
          }
        } };
      });
      case 'foreach': return this.scoped(x, () => {
        const e = this.expr(n.x, x), at = { line: n.vline, col: n.vcol }; this.checkType(n.ty, at); let ety, list = false;
        if (isArr(e.ty)) ety = elemOf(e.ty); else if (isList(e.ty)) { ety = argOf(e.ty) || 'Object'; list = true; }
        else this.err('for-each not applicable to expression type\n  required: array or java.lang.Iterable\n  found:    ' + show(e.ty), n.x, e.ty === 'String' ? 'Loop over the indices and use substring(i, i + 1) instead.' : 'Only arrays and ArrayLists can follow the colon.');
        const d = this.declare(x, n.name, n.ty, at, n.fin); x.da.add(d); x.ma.add(d);
        const cv = this.convTy(ety, n.ty, at, n.ty === 'int' && ety !== 'int' ? 'The loop variable holds an element, not an index.' : '');
        const g = this.loop(x, n.body, false, false).f, src = e.f;
        return { f: fr => {
          const col = src(fr); if (col === null) { step(fr, n.s, n.headEnd); throw C.R.thrown('NullPointerException', 'Cannot ' + (list ? 'invoke "java.util.ArrayList.iterator()"' : 'read the array length') + ' because ' + C.because(n.x) + ' is null'); }
          const a = col.a; let i = 0; const mod = col.mod;
          for (;;) {
            step(fr, n.s, n.headEnd);
            if (list ? i === a.length : i >= a.length) { C.said('more elements to visit', false); return 0; }
            if (list && (col.mod !== mod || i > a.length)) throw C.R.thrown('ConcurrentModificationException', null);
            const v = a[i++]; fr.s[d.slot] = cv ? cv(v) : v; C.said2(n.name + ' is a copy of element ' + (i - 1));
            const k = g(fr); if (k === 1) return 0; if (k === 3) return 3;
          }
        } };
      });
      case 'return': {
        const m = x.m;
        if (m.ctor || m.ret === 'void') {
          if (n.e_ || n.e && n.e.k) this.err('incompatible types: unexpected return value', n.e, m.ctor ? 'A constructor never returns a value.' : 'This method is void, so it cannot return a value.');
          if (m.ctor) this.allSet(x, n);
          return { f: fr => { step(fr); return 3; }, done: true };
        }
        if (!(n.e && n.e.k)) this.err('incompatible types: missing return value', n, 'The header promises to return ' + an(m.ret) + '.');
        const e = this.expr(n.e, x), g = this.conv(e, m.ret, n.e); return { f: fr => { step(fr); fr.ret = g(fr); return 3; }, done: true };
      }
      case 'break': case 'continue': {
        const l = x.loops[x.loops.length - 1]; if (!l) this.err(n.k + ' outside ' + (n.k === 'break' ? 'switch or ' : 'of ') + 'loop', n);
        if (n.k === 'break') { l.brk = true; l.out = merge(l.out, state(x)); } else l.cont = merge(l.cont, state(x)); const code = n.k === 'break' ? 1 : 2; return { f: fr => { step(fr); return code; }, done: true };
      }
      case 'throw': {
        const e = this.expr(n.e && n.e.k ? n.e : n.x, x); if (!(e.ty in EXC)) this.err('incompatible types: ' + show(e.ty) + ' cannot be converted to Throwable', n);
        this.throwsCheck(e.ty, x, n); const g = e.f; return { f: fr => { step(fr); const v = g(fr); if (v === null) throw C.R.thrown('NullPointerException', null); const t = C.R.thrown(v.cls, v.msg); t.exc._id = v._id; throw t; }, done: true };
      }
      case 'try': {
        const s0 = state(x); x.catches.push(n.cs.map(c => c.ty)); const b = this.scoped(x, () => this.stmt(n.body, x)); x.catches.pop(); let end = b.done ? null : state(x); const may = either(s0.ma, x.ma);
        const cs = n.cs.map(c => { if (!(c.ty in EXC)) this.err('incompatible types: ' + c.ty + ' cannot be converted to Throwable', c); let slot; enter(x, { da: new Set(s0.da), ma: new Set(may) }); const r = this.scoped(x, () => { const d = this.declare(x, c.name, c.ty, c, false); x.da.add(d); x.ma.add(d); slot = d.slot; return this.stmt(c.body, x); }); if (!r.done) end = merge(end, state(x)); return { ty: c.ty, slot, f: r.f, done: r.done }; });
        enter(x, end || { da: s0.da, ma: may });
        const fin = n.fin ? (() => { const da = x.da; x.da = new Set(s0.da); const f = this.scoped(x, () => this.stmt(n.fin, x)).f; x.da = either(da, x.da); return f; })() : null, g = b.f;
        const main = fr => {
          const depth = C.R.stack.length;
          try { return g(fr); } catch (e) {
            if (e instanceof RangeError) e = C.R.thrown('StackOverflowError', null);
            if (!(e instanceof JavaThrow)) throw e; const h = cs.find(c => excIs(e.exc.cls, c.ty)); if (!h) throw e;
            C.R.stack.length = depth; fr.s[h.slot] = e.exc; return h.f(fr);
          }
        };
        return { done: b.done && cs.every(c => c.done), f: !fin ? main : fr => { let k; try { k = main(fr); } catch (e) { const z = fin(fr); if (z) return z; throw e; } return fin(fr) || k; } };
      }
    }
    throw new Error('unknown statement ' + n.k);
  }
  text(n) { return this.src.slice(n.s, n.e).replace(/\s+/g, ' '); }
  said(t, v) { if (this.R.snaps) this.R.note = t + ' is ' + v; }
  said2(t) { if (this.R.snaps) this.R.note = t; }
  because(n) { return n.k === 'name' || n.k === 'field' ? '"' + this.text(n) + '"' : n.k === 'call' ? 'the return value of "' + (n.own ? n.own + '.' : '') + n.id + '(' + (n.sig || '') + ')"' : '"' + this.text(n) + '"'; }
  constBool(n, x) { if (n.k === 'lit' && n.ty === 'boolean') return n.v; void x; return undefined; }
  throwsCheck(cls, x, at) {
    if (!CHECKED(cls) || x.thr.some(t => excIs(cls, t)) || x.catches.some(l => l.some(t => excIs(cls, t)))) return;
    this.err('unreported exception ' + cls + '; must be caught or declared to be thrown', at, 'Add "throws IOException" to the method header.');
  }

  /* conversions */
  convTy(from, to, at, hint, cv) {
    if (!assignable(from, to, cv)) {
      if (isNum(from) && isNum(to)) this.err('incompatible types: possible lossy conversion from ' + from + ' to ' + to, at, hint || (from === 'double' && to === 'int' ? 'Use (int) to drop the decimal part on purpose, or store the result in a double.' : ''));
      let h = hint;
      if (!h && from === 'void') h = 'That method is void: it gives nothing back.';
      if (!h && to === 'int' && from === 'String') h = 'Integer.parseInt turns text into an int.';
      if (!h && to === 'String' && isPrim(from)) h = 'Join it to an empty String: "" + value.';
      if (!h && to === 'Double' && from === 'int') h = 'Autoboxing turns int into Integer only. Write a double, such as 5.0.';
      this.err('incompatible types: ' + show(from) + ' cannot be converted to ' + show(to), at, h);
    }
    if (from === to || isPrim(from) && isPrim(to)) return null;
    if (isPrim(from)) { const b = BOX[from]; return v => this.R.box(b, v); }
    if (isPrim(to)) { const why = at && at.k ? this.because(at) : 'the return value of "java.util.Iterator.next()"'; return v => { if (v === null) throw this.R.thrown('NullPointerException', 'Cannot invoke "java.lang.' + from + '.' + UNBOX[from] + 'Value()" because ' + why + ' is null'); return v.v; }; }
    return null;
  }
  conv(e, to, at, hint) { const c = this.convTy(e.ty, to, at, hint, e.cv), g = e.f; return c ? fr => c(g(fr)) : g; }
  initExpr(n, ty, x, at) {
    if (n.k === 'arrinit') {
      if (!isArr(ty)) this.err('illegal initializer for ' + ty, n, 'Only arrays can be filled with { }.');
      const et = elemOf(ty), fs = n.items.map(i => this.initExpr(i, et, x)); return fr => new JArr(et, fs.map(f => f(fr)));
    }
    const e = this.expr(n, x); void at;
    if (e.ty.endsWith('<>') && isList(ty)) { const g = e.f, a = argOf(ty); return fr => { const l = g(fr); l.ety = a; return l; }; }
    return this.conv(e, ty, n);
  }

  /* expressions: {ty, f, cv?, loc?} ; loc(frame) -> [container, key] for assignment */
  expr(n, x, asStmt) {
    const C = this;
    switch (n.k) {
      case 'lit': {
        if (n.ty === 'String') { const v = n.v; return { ty: 'String', cv: v, f: () => C.R.str(v) }; }
        const v = n.v; return { ty: n.ty, cv: v, f: () => v };
      }
      case 'this':
        if (x.stat) this.err('non-static variable this cannot be referenced from a static context', n, 'A static method belongs to the class, so there is no current object.');
        return { ty: x.cls.name, f: fr => fr.self };
      case 'thiscall': {
        if (!x.ctor) this.err('call to this must be first statement in constructor', n);
        const m = this.pick(x.cls.ctors, x.cls.name, n.args, x, n, 'constructor'), as = m.as, t = m.m; for (const f of x.cls.fields.values()) if (blank(f) && !f.stat) { x.da.add(f); x.ma.add(f); } return { ty: 'void', f: fr => { C.R.invoke(t, fr.self, as.map(a => a(fr))); } };
      }
      case 'name': return this.nameExpr(n, x);
      case 'field': return this.fieldExpr(n, x);
      case 'index': {
        const a = this.expr(n.arr, x), at = { line: n.bline, col: n.bcol };
        if (!isArr(a.ty)) this.err('array required, but ' + show(a.ty) + ' found', at, isList(a.ty) ? 'Use .get(index) with an ArrayList.' : a.ty === 'String' ? 'Use substring(i, i + 1) to read one character of a String.' : '');
        const i = this.expr(n.i, x), g = a.f, h = this.conv(i, 'int', n.i), ty = elemOf(a.ty), arrN = n.arr;
        const loc = fr => { const v = g(fr), k = h(fr); if (v === null) throw C.R.thrown('NullPointerException', 'Cannot load from ' + ty + ' array because ' + C.because(arrN) + ' is null'); if (k < 0 || k >= v.a.length) throw C.R.thrown('ArrayIndexOutOfBoundsException', 'Index ' + k + ' out of bounds for length ' + v.a.length); return [v.a, k]; };
        return { ty, loc, f: fr => { const l = loc(fr); return l[0][l[1]]; } };
      }
      case 'un': {
        const e = this.expr(n.x, x), t = unboxed(e.ty);
        if (n.op === '!') { if (t !== 'boolean') this.err("bad operand type " + show(e.ty) + " for unary operator '!'", n, 'Put parentheses around the whole condition: !(a > b).'); const g = this.conv(e, 'boolean', n); return { ty: 'boolean', f: fr => !g(fr) }; }
        if (!isNum(t)) this.err('bad operand type ' + show(e.ty) + " for unary operator '" + n.op + "'", n);
        const ty = t === 'double' ? 'double' : 'int', g = this.conv(e, t, n), neg = n.op === '-', cv = typeof e.cv === 'number' ? (neg ? (ty === 'int' ? -e.cv | 0 : -e.cv) : e.cv) : undefined;
        return { ty, cv, f: !neg ? g : ty === 'int' ? fr => -g(fr) | 0 : fr => -g(fr) };
      }
      case 'incdec': {
        const t = this.target(n.x, x, n, true), p = unboxed(t.ty); if (!isNum(p)) this.err('bad operand type ' + show(t.ty) + " for unary operator '" + n.op + "'", n);
        const d = n.op === '++' ? 1 : -1, box = p !== t.ty, loc = t.loc, pre = n.pre;
        if (!asStmt) this.remark('incexpr', 'Using ' + n.op + ' inside a larger expression is outside the AP CSA subset. Put it on its own line.', n);
        return { ty: t.ty, f: fr => { const l = loc(fr); const o = l[0][l[1]]; if (box && o === null) throw C.R.thrown('NullPointerException', null); const ov = box ? o.v : o, nv = p === 'int' ? (ov + d) | 0 : p === 'char' ? (ov + d) & 65535 : ov + d; const w = box ? C.R.box(t.ty, nv) : nv; l[0][l[1]] = w; return pre ? w : o; } };
      }
      case 'assign': {
        if (n.op === '=') {
          const t = this.target(n.t, x, n, false); const g = this.initExpr(n.x, t.ty, x, n); if (t.v) { x.da.add(t.v); x.ma.add(t.v); }
          if (!asStmt) this.remark('asgexpr', 'An assignment used as a value is easy to misread. Was == intended?', n);
          const loc = t.loc; return { ty: t.ty, f: fr => { const l = loc(fr); return l[0][l[1]] = g(fr); } };
        }
        const t = this.target(n.t, x, n, true), e = this.expr(n.x, x), op = n.op[0], loc = t.loc;
        if (t.ty === 'String' && op === '+') { if (e.ty === 'void') this.err("'void' type not allowed here", n.x); const s = this.strOf(e); return { ty: 'String', f: fr => { const l = loc(fr), a = l[0][l[1]]; return l[0][l[1]] = new JStr((a === null ? 'null' : a.v) + s(fr)); } }; }
        const a = unboxed(t.ty), b = unboxed(e.ty); if (!isNum(a) || !isNum(b)) this.err("bad operand types for binary operator '" + op + "'\n  first type:  " + show(t.ty) + '\n  second type: ' + show(e.ty), n);
        const dbl = a === 'double' || b === 'double', fn = this.arith(op, dbl), g = this.conv(e, b, n), box = a !== t.ty;
        return { ty: t.ty, f: fr => { const l = loc(fr), o = l[0][l[1]]; if (box && o === null) throw C.R.thrown('NullPointerException', null); let v = fn(box ? o.v : o, g(fr)); if (dbl && a !== 'double') v = toInt(v); if (a === 'char') v &= 65535; return l[0][l[1]] = box ? C.R.box(t.ty, v) : v; } };
      }
      case 'cond': {
        const c = this.boolCond(n.c, x, '?:'), a = this.expr(n.a, x), b = this.expr(n.b, x); let ty;
        const ua = unboxed(a.ty), ub = unboxed(b.ty);
        if (a.ty === b.ty) ty = a.ty; else if (isNum(ua) && isNum(ub)) ty = ua === 'double' || ub === 'double' ? 'double' : 'int'; else if (assignable(a.ty, b.ty)) ty = b.ty; else if (assignable(b.ty, a.ty)) ty = a.ty; else ty = 'Object';
        const f = this.conv(a, ty, n), g = this.conv(b, ty, n); this.remark('ternary', 'The ?: operator is outside the AP CSA subset. if / else is always enough.', n); return { ty, f: fr => c(fr) ? f(fr) : g(fr) };
      }
      case 'cast': {
        this.checkType(n.ty, n); const e = this.expr(n.x, x), to = n.ty, fu = unboxed(e.ty);
        if (isNum(to) && isNum(fu)) {
          if (isNum(e.ty) || assignable(fu, to)) {
            const g = this.conv(e, fu, n), cv = typeof e.cv === 'number' ? (to === 'int' ? toInt(e.cv) : to === 'char' ? toInt(e.cv) & 65535 : e.cv) : undefined;
            return { ty: to, cv, f: to === 'int' && fu === 'double' ? fr => toInt(g(fr)) : to === 'char' ? fr => toInt(g(fr)) & 65535 : g };
          }
        }
        if (to === e.ty) return e;
        if (isPrim(to) !== isPrim(e.ty) || isPrim(to)) {
          if (assignable(e.ty, to)) return { ty: to, f: this.conv(e, to, n) };
          if (isPrim(to) && e.ty === 'Object') { const g = e.f, b = BOX[to]; return { ty: to, f: fr => { const v = g(fr); if (!(v instanceof JBox) || v.ty !== b) throw C.R.thrown('ClassCastException', 'class ' + C.clsName(v) + ' cannot be cast to class ' + b); return v.v; } }; }
          this.err('incompatible types: ' + show(e.ty) + ' cannot be converted to ' + show(to), n, to === 'int' && e.ty === 'String' ? 'A cast cannot read text. Use Integer.parseInt.' : '');
        }
        if (!assignable(e.ty, to) && !assignable(to, e.ty)) this.err('incompatible types: ' + show(e.ty) + ' cannot be converted to ' + show(to), n);
        const g = e.f; return { ty: to, f: fr => { const v = g(fr); if (v !== null && !C.isA(v, to)) throw C.R.thrown('ClassCastException', 'class ' + C.clsName(v) + ' cannot be cast to class ' + to); return v; } };
      }
      case 'inst': { const e = this.expr(n.x, x); this.checkType(n.ty, n); const g = e.f, to = n.ty; return { ty: 'boolean', f: fr => { const v = g(fr); return v !== null && C.isA(v, to); } }; }
      case 'new': return this.newExpr(n, x);
      case 'newarr': {
        this.checkType(n.ety, n);
        if (n.init) { const ty = n.ety + '[]'.repeat(n.extra); return { ty, f: this.initExpr(n.init, ty, x) }; }
        const ds = n.dims.map(d => this.conv(this.expr(d, x), 'int', d)), ty = n.ety + '[]'.repeat(n.dims.length + n.extra);
        const mk = (t, k, sz) => { const et = elemOf(t); if (sz[k] < 0) throw C.R.thrown('NegativeArraySizeException', String(sz[k])); if (sz[k] > 5e6) throw C.R.thrown('IllegalArgumentException', 'array too large for this runner'); const a = new Array(sz[k]); if (k + 1 < sz.length) for (let i = 0; i < a.length; i++) a[i] = mk(et, k + 1, sz); else a.fill(dflt(et)); return new JArr(et, a); };
        return { ty, f: fr => mk(ty, 0, ds.map(d => d(fr))) };
      }
      case 'arrinit': this.err('illegal start of expression', n, 'The { } shortcut only works in a declaration.');
      // falls through
      case 'bin': return this.binExpr(n, x);
      case 'call': return this.callExpr(n, x);
    }
    throw new Error('unknown expression ' + n.k);
  }
  clsName(v) { return v instanceof JStr ? 'String' : v instanceof JBox ? v.ty : v instanceof JObj ? v.cls.name : v instanceof JList ? 'ArrayList' : v instanceof JArr ? v.ety + '[]' : v instanceof JExc ? v.cls : 'Object'; }
  isA(v, to) { if (to === 'Object') return true; if (isList(to)) return v instanceof JList; if (v instanceof JExc) return excIs(v.cls, to); return this.clsName(v) === to; }

  /* anything assignable: returns loc, ty and (for locals) the variable */
  target(n, x, whole, reads) {
    if (n.k !== 'name' && n.k !== 'field' && n.k !== 'index') this.err('unexpected type\n  required: variable\n  found:    value', n);
    const v = n.k === 'name' ? this.lookup(x, n.id) : n.k === 'field' && n.obj.k === 'this' ? x.cls.fields.get(n.id) : null;
    const once = v && blank(v) && !v.param && (v.local || x.ctor && !v.stat);           // a final variable that this code may set, but only once
    if (v && v.fin && !once) this.err(v.param ? 'final parameter ' + v.name + ' may not be assigned' : 'cannot assign a value to final variable ' + v.name, whole, 'final means the value never changes.');
    if (v && reads && !x.da.has(v) && (v.local || once)) this.unset(v, x, n);
    if (once && x.ma.has(v)) this.err('variable ' + v.name + ' might already have been assigned', whole, 'A final variable gets its value only once.');
    if (v) v.set = whole;
    if (v && v.local) { const s = v.slot; return { ty: v.ty, v, loc: fr => [fr.s, s] }; }
    const e = n.k === 'name' ? this.nameExpr(n, x, true) : n.k === 'field' ? this.fieldExpr(n, x, true) : this.expr(n, x);
    if (!e.loc) this.err('cannot assign a value to final variable ' + (n.id || ''), whole, n.id === 'length' ? 'The length of an array is fixed when it is created.' : '');
    if (e.fin && !once) this.err('cannot assign a value to final variable ' + n.id, whole, 'final means the value never changes.');
    return once ? Object.assign(e, { v }) : e;
  }
  unset(v, x, n) {
    this.err('variable ' + v.name + ' might not have been initialized', n, v.field ? 'The constructor uses ' + v.name + ' before it gives it a value.'
      : !v.now ? 'Give ' + v.name + ' a starting value when you declare it.'
      : x.cls.fields.has(v.name) ? 'This line creates a new local variable ' + v.name + ', and that one has no value yet. To change the instance variable, leave out the type.'
      : 'This line creates ' + v.name + ', so it has no value on the right side yet.');
  }
  /* reading a field by its name: a blank final has no value before the constructor sets it, and initializers run from top to bottom */
  readable(v, x, n) {
    if (blank(v) && !v.stat && x.cls === v.cls && (!x.m || x.ctor) && !x.da.has(v)) this.unset(v, x, n);
    if (x.f && n.k === 'name' && v.cls === x.cls && v.stat === x.f.stat) { const l = v.stat ? v.cls.stat : v.cls.inst; if (v === x.f) this.err('self-reference in initializer', n); if (l.indexOf(v) > l.indexOf(x.f)) this.err('illegal forward reference', n, 'Declare ' + v.name + ' above ' + x.f.name + '.'); }
  }
  nameExpr(n, x, set) {
    const v = this.lookup(x, n.id);
    if (!v) {
      if (this.classes.has(n.id) || n.id in STATIC || n.id in LIB || n.id === 'System') return { ty: 'void', cls: n.id, f: () => null };
      let hint = 'Check the spelling, and check that it is declared in this block or an enclosing one.';
      const ci = [...x.scopes.flatMap(s => [...s.keys()]), ...x.cls.fields.keys()].find(k => k.toLowerCase() === n.id.toLowerCase()); if (ci) hint = 'Java is case-sensitive. Did you mean ' + ci + '?';
      else if (/^[A-Za-z]/.test(n.id) && x.m && this.hidden(x.m.node, n.id)) hint = n.id + ' was declared inside a block { } that has already ended, so it no longer exists here.';
      else if (this.src.includes('"' + n.id)) hint += '';
      this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + x.cls.name, n, hint);
    }
    if (v.local) {
      if (!x.da.has(v)) this.unset(v, x, n);
      const s = v.slot; return { ty: v.ty, cv: v.cv, loc: fr => [fr.s, s], f: fr => fr.s[s] };
    }
    if (v.stat) { if (!set) this.readable(v, x, n); const st = v.cls.st, k = v.name; return { ty: v.ty, fin: v.fin, loc: () => [st, k], f: () => st[k] }; }
    if (x.stat) this.err('non-static variable ' + v.name + ' cannot be referenced from a static context', n, 'A static method has no current object, so it cannot see instance variables.');
    if (!set) this.readable(v, x, n);
    const k = v.name; return { ty: v.ty, fin: v.fin, loc: fr => [fr.self.f, k], f: fr => fr.self.f[k] };
  }
  hidden(node, id) { let hit = false; const walk = o => { if (hit || !o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } if (o.name === id && 'init' in o || o.k === 'foreach' && o.name === id) { hit = true; return; } for (const k in o) if (typeof o[k] === 'object') walk(o[k]); }; if (node) walk(node.body); return hit; }
  fieldExpr(n, x, set) {
    const at = { line: n.nline, col: n.ncol }, C = this;
    if (n.obj.k === 'name' && !this.lookup(x, n.obj.id)) {
      const c = n.obj.id, u = this.classes.get(c);
      if (u) {
        const f = u.fields.get(n.id); if (!f) this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + c, at);
        if (f.priv && x.cls !== u) this.err(n.id + ' has private access in ' + c, at, 'private members can only be used inside the ' + c + ' class.');
        if (!f.stat) this.err('non-static variable ' + n.id + ' cannot be referenced from a static context', at, n.id + ' belongs to each object. Use an object, not the class name.');
        return { ty: f.ty, fin: f.fin, loc: () => [u.st, f.name], f: () => u.st[f.name] };
      }
      if (CONST[c] && CONST[c][n.id]) { const k = CONST[c][n.id]; return { ty: k[0], cv: k[1], f: () => k[1] }; }
      if (c === 'System') { if (n.id === 'out') return { ty: 'PrintStream', f: () => null }; if (n.id === 'in') return { ty: 'InputStream', f: () => null }; }
      if (c in STATIC || c in LIB) this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + c, at);
    }
    const o = this.expr(n.obj, x), g = o.f;
    if (isArr(o.ty)) {
      if (n.id === 'length') return { ty: 'int', f: fr => { const a = g(fr); if (a === null) throw C.R.thrown('NullPointerException', 'Cannot read the array length because ' + C.because(n.obj) + ' is null'); return a.a.length; } };
      this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + o.ty, at, n.id === 'size' ? 'Arrays use .length.' : '');
    }
    if (isPrim(o.ty)) this.err(o.ty + ' cannot be dereferenced', at, 'A primitive has no fields or methods.');
    const u = this.classes.get(o.ty);
    if (!u) this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + show(o.ty), at, n.id === 'length' ? (o.ty === 'String' ? 'For a String, length() needs parentheses.' : isList(o.ty) ? 'An ArrayList uses size().' : '') : '');
    const f = u.fields.get(n.id);
    if (!f) this.err('cannot find symbol\n  symbol:   variable ' + n.id + '\n  location: class ' + u.name, at, u.methods.has(n.id) ? n.id + ' is a method. Add parentheses: ' + n.id + '().' : '');
    if (f.priv && x.cls !== u) this.err(n.id + ' has private access in ' + u.name, at, 'private members can only be used inside the ' + u.name + ' class. Look for a public accessor method.');
    if (f.stat) return { ty: f.ty, fin: f.fin, loc: () => [u.st, f.name], f: () => u.st[f.name] };
    if (!set && n.obj.k === 'this') this.readable(f, x, n);
    const loc = fr => { const v = g(fr); if (v === null) throw C.R.thrown('NullPointerException', 'Cannot read field "' + n.id + '" because ' + C.because(n.obj) + ' is null'); return [v.f, f.name]; };
    return { ty: f.ty, fin: f.fin, loc, f: fr => { const l = loc(fr); return l[0][l[1]]; } };
  }
  arith(op, dbl) {
    const C = this;
    if (dbl) return { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b }[op];
    return { '+': (a, b) => (a + b) | 0, '-': (a, b) => (a - b) | 0, '*': Math.imul, '/': (a, b) => { if (b === 0) throw C.R.thrown('ArithmeticException', '/ by zero'); return (a / b) | 0; }, '%': (a, b) => { if (b === 0) throw C.R.thrown('ArithmeticException', '/ by zero'); return (a % b) | 0; } }[op];
  }
  strOf(e) { const t = e.ty, g = e.f, C = this; return isPrim(t) ? fr => fmtPrim(g(fr), t) : fr => C.R.toStr(g(fr)); }
  binExpr(n, x) {
    const op = n.op, a = this.expr(n.a, x);
    let b; if (op === '&&' || op === '||') { const s = new Set(x.da); b = this.expr(n.b, x); x.da = s; } else b = this.expr(n.b, x);
    const at = { line: n.oline, col: n.ocol }, ua = unboxed(a.ty), ub = unboxed(b.ty), C = this;
    const bad = h => this.err("bad operand types for binary operator '" + op + "'\n  first type:  " + show(a.ty) + '\n  second type: ' + show(b.ty), at, h);
    for (const [e, m] of [[a, n.a], [b, n.b]]) if (e.ty === 'void') this.err(e.cls ? 'cannot find symbol\n  symbol: variable ' + e.cls : "'void' type not allowed here", m, e.cls ? '' : 'A void method gives back no value to use.');
    if (op === '+' && (a.ty === 'String' || b.ty === 'String')) {
      if (a.cv !== undefined && b.cv !== undefined && a.cv !== null && b.cv !== null) { const v = (a.ty === 'String' ? a.cv : fmtPrim(a.cv, a.ty)) + (b.ty === 'String' ? b.cv : fmtPrim(b.cv, b.ty)); return { ty: 'String', cv: v, f: () => C.R.str(v) }; }
      const f = this.strOf(a), g = this.strOf(b); return { ty: 'String', f: fr => new JStr(f(fr) + g(fr)) };
    }
    if ('+-*/%'.includes(op)) {
      if (!isNum(ua) || !isNum(ub)) bad(a.ty === 'String' || b.ty === 'String' ? 'Only + works with Strings.' : '');
      const dbl = ua === 'double' || ub === 'double', fn = this.arith(op, dbl), f = this.conv(a, ua, n.a), g = this.conv(b, ub, n.b);
      let cv; if (typeof a.cv === 'number' && typeof b.cv === 'number' && !(!dbl && b.cv === 0)) cv = fn(a.cv, b.cv);
      return { ty: dbl ? 'double' : 'int', cv, f: fr => fn(f(fr), g(fr)) };
    }
    if (op === '&&' || op === '||' || op === '&' || op === '|' || op === '^') {
      if (ua !== 'boolean' || ub !== 'boolean') bad(n.b.k !== 'bin' && isNum(ub) ? 'Each side needs a complete comparison, such as x > 1 && x < 5.' : '');
      const f = this.conv(a, 'boolean', n.a), g = this.conv(b, 'boolean', n.b);
      if (op.length === 1) this.remark('bitbool', 'Use ' + op + op + ' instead of a single ' + op + '. The single form does not short-circuit.', n);
      return { ty: 'boolean', f: op === '&&' ? fr => f(fr) && g(fr) : op === '||' ? fr => f(fr) || g(fr) : op === '&' ? fr => { const p = f(fr), q = g(fr); return p && q; } : op === '|' ? fr => { const p = f(fr), q = g(fr); return p || q; } : fr => f(fr) !== g(fr) };
    }
    if (op === '==' || op === '!=') {
      const eq = op === '=='; let f = a.f, g = b.f;
      if (isPrim(a.ty) || isPrim(b.ty)) {
        const ok = isNum(ua) && isNum(ub) || ua === 'boolean' && ub === 'boolean';
        if (!ok) { if (isPrim(a.ty) && isPrim(b.ty)) this.err('incomparable types: ' + show(a.ty) + ' and ' + show(b.ty), at); bad(a.ty === 'null' || b.ty === 'null' ? 'A primitive is never null.' : 'These types can never be equal.'); }
        f = this.conv(a, ua, n.a); g = this.conv(b, ub, n.b);
      } else {
        if (!(assignable(a.ty, b.ty) || assignable(b.ty, a.ty))) this.err('incomparable types: ' + show(a.ty) + ' and ' + show(b.ty), at);
        if (a.ty === 'String' && b.ty === 'String') this.remark('streq' + n.line, 'Line ' + n.line + ': ' + op + ' on Strings compares references, not letters. Use equals.', n);
      }
      return { ty: 'boolean', f: eq ? fr => f(fr) === g(fr) : fr => f(fr) !== g(fr) };
    }
    if (!isNum(ua) || !isNum(ub)) bad(a.ty === 'String' ? 'Compare Strings with compareTo.' : ua === 'boolean' ? 'Java cannot chain comparisons. Write a < x && x < b.' : '');
    const f = this.conv(a, ua, n.a), g = this.conv(b, ub, n.b);
    return { ty: 'boolean', f: op === '<' ? fr => f(fr) < g(fr) : op === '>' ? fr => f(fr) > g(fr) : op === '<=' ? fr => f(fr) <= g(fr) : fr => f(fr) >= g(fr) };
  }
  /* overload resolution: no boxing first, then boxing; most specific wins */
  pick(list, name, argN, x, at, kind, owner) {
    const args = argN.map(a => { const e = this.expr(a, x); if (e.ty === 'void') this.err(e.cls ? 'cannot find symbol\n  symbol: variable ' + e.cls : "'void' type not allowed here", a, 'A void method gives back no value to pass along.'); return e; });
    const loose = (f, t) => assignable(f, t), strict = (f, t) => isPrim(f) === isPrim(t) && assignable(f, t);
    const ptypes = m => m.params ? m.params.map(p => p.ty) : m.p;
    for (const ok of [strict, loose]) {
      let c = list.filter(m => { const p = ptypes(m); return p.length === args.length && p.every((t, i) => ok(args[i].ty, t)); });
      if (c.length > 1) { const best = c.filter(m => c.every(o => o === m || ptypes(m).every((t, i) => assignable(t, ptypes(o)[i])))); if (best.length) c = best; }
      if (c.length) { const m = c[0], p = ptypes(m); return { m, as: args.map((a, i) => this.conv(a, p[i], argN[i])), args }; }
    }
    const found = args.length ? args.map(a => show(a.ty)).join(',') : 'no arguments';
    const same = list.filter(m => ptypes(m).length === args.length);
    if (same.length === 1) {
      const p = ptypes(same[0]), i = p.findIndex((ty, k) => !assignable(args[k].ty, ty)), f = args[i].ty, ty = p[i];
      this.err('incompatible types: ' + (isNum(f) && isNum(ty) ? 'possible lossy conversion from ' + f + ' to ' + ty : show(f) + ' cannot be converted to ' + show(ty)), argN[i], name + ' expects (' + p.map(show).join(', ') + ').');
    }
    if (list.length === 1) {
      const p = ptypes(list[0]);
      const why = p.length !== args.length ? 'actual and formal argument lists differ in length' : (() => { const i = p.findIndex((t, k) => !assignable(args[k].ty, t)); const f = args[i].ty, t = p[i]; return 'argument mismatch; ' + (isNum(f) && isNum(t) ? 'possible lossy conversion from ' + f + ' to ' + t : show(f) + ' cannot be converted to ' + show(t)); })();
      this.err((kind || 'method') + ' ' + name + (owner ? ' in class ' + owner : '') + ' cannot be applied to given types;\n  required: ' + (p.length ? p.map(show).join(',') : 'no arguments') + '\n  found:    ' + found + '\n  reason: ' + why, at,
        'The arguments must match the parameters in number, order and type.');
    }
    this.err('no suitable ' + (kind || 'method') + ' found for ' + name + '(' + (args.length ? found : 'no arguments') + ')', at, 'Compare the arguments with each version of ' + name + '.');
  }
  newExpr(n, x) {
    const C = this, b = baseOf(n.ty); this.checkType(n.ty, n);
    if (isPrim(n.ty)) this.err("'[' expected", n);
    if (b === 'ArrayList' || b === 'List') {
      if (b === 'List') this.err('List is abstract; cannot be instantiated', n, 'Create an ArrayList.');
      const g = argOf(n.ty);
      if (n.args.length === 1) { const e = this.expr(n.args[0], x); if (isList(e.ty)) { const h = e.f; this.remark('copyctor', 'new ArrayList<...>(otherList) works in Java but is not on the Java Quick Reference.', n); return { ty: n.ty, f: fr => { const l = new JList(g || argOf(e.ty)); l.a = h(fr).a.slice(); return l; } }; } if (e.ty === 'int') { this.remark('capctor', 'new ArrayList<...>(n) sets a capacity, not a size. The list still starts empty.', n); return { ty: n.ty, f: fr => { e.f(fr); return new JList(g); } }; } }
      if (n.args.length) this.err('no suitable constructor found for ArrayList', n);
      if (g === null) this.remark('raw', 'Name the element type: ArrayList<String>, not just ArrayList.', n);
      return { ty: n.ty, f: () => new JList(g || 'Object') };
    }
    const u = this.classes.get(b);
    if (u) {
      const p = this.pick(u.ctors, u.name, n.args, x, n, 'constructor', u.name), m = p.m, as = p.as;
      if (m.priv && x.cls !== u) this.err(u.name + '(' + m.params.map(q => q.ty).join(',') + ') has private access in ' + u.name, n);
      for (const t of m.thr) this.throwsCheck(t, x, n);
      return { ty: u.name, f: fr => { const a = as.map(q => q(fr)); return C.make(u, m, a); } };
    }
    if (b === 'Math') this.err('Math() has private access in Math', n, 'Math has only class methods. Nobody can create a Math object.');
    if (b === 'String') {
      if (!n.args.length) return { ty: 'String', f: () => new JStr('') };
      const p = this.pick([lib(['String'], 'String', null, 1)], 'String', n.args, x, n, 'constructor', 'String'); return { ty: 'String', f: fr => new JStr(p.as[0](fr).v) };
    }
    if (b === 'File') { const p = this.pick([lib(['String'], 'File', null, 1)], 'File', n.args, x, n, 'constructor', 'File'); return { ty: 'File', f: fr => new JFile(p.as[0](fr).v) }; }
    if (b === 'Scanner') {
      const p = this.pick([lib(['File'], 'Scanner', null, 1), lib(['InputStream'], 'Scanner'), lib(['String'], 'Scanner')], 'Scanner', n.args, x, n, 'constructor', 'Scanner'), t = p.args[0].ty;
      if (t === 'File') { this.throwsCheck('FileNotFoundException', x, n); return { ty: 'Scanner', f: fr => { const f = p.as[0](fr), fs = C.R.o.files || {}; if (!(f.name in fs)) throw C.R.thrown('FileNotFoundException', f.name + ' (No such file or directory)'); return new JScan(fs[f.name]); } }; }
      if (t === 'InputStream') { this.remark('stdin', 'Keyboard input is not tested in AP CSA. This runner has no keyboard, so it reads prepared text.', n); return { ty: 'Scanner', f: () => new JScan(C.R.o.stdin || '') }; }
      return { ty: 'Scanner', f: fr => new JScan(p.as[0](fr).v) };
    }
    if (b in EXC) { const p = this.pick([lib([], b), lib(['String'], b)], b, n.args, x, n, 'constructor', b); return { ty: b, f: fr => new JExc(b, p.as.length ? (p.as[0](fr) || { v: null }).v : null) }; }
    if (b === 'Integer' || b === 'Double') { const p = this.pick([lib([UNBOX[b]], b)], b, n.args, x, n, 'constructor', b); this.remark('newbox', 'new ' + b + '(...) is deprecated. Autoboxing does it for you.', n); return { ty: b, f: fr => new JBox(b, p.as[0](fr)) }; }
    if (b === 'Object') return { ty: 'Object', f: () => ({}) };
    this.err(b + ' cannot be created here', n);
  }
  make(u, m, args) {
    const R = this.R, o = new JObj(u); R.id(o); for (const f of u.inst) o.f[f.name] = dflt(f.ty);
    if (u.inst.some(f => f.initF)) { const fr = { m: { label: 'new ' + u.name, slots: [] }, s: [], self: o, line: u.node.line }; R.stack.push(fr); for (const f of u.inst) if (f.initF) { fr.line = f.line; o.f[f.name] = f.initF(fr); } R.stack.pop(); }
    R.invoke(m, o, args); return o;
  }
  printCall(n, x) {
    if (!['println', 'print', 'printf'].includes(n.id)) this.err('cannot find symbol\n  symbol:   method ' + n.id + '\n  location: class PrintStream', { line: n.nline, col: n.ncol }, 'Did you mean println or print?');
    const C = this, nl = n.id === 'println' ? '\n' : '';
    if (n.id === 'printf') { this.remark('printf', 'printf is outside the AP CSA subset.', n); const as = n.args.map(a => this.expr(a, x)); return { ty: 'void', f: fr => { C.R.print(C.format(as[0].f(fr).v, as.slice(1).map(a => ({ ty: a.ty, v: a.f(fr) })))); } }; }
    if (n.args.length > 1) this.err('no suitable method found for ' + n.id, n, 'Join the pieces with + instead of commas.');
    if (!n.args.length) { if (n.id === 'print') this.err('no suitable method found for print(no arguments)', n); return { ty: 'void', f: () => { C.R.print('\n'); } }; }
    const e = this.expr(n.args[0], x); if (e.ty === 'void') this.err(e.cls ? 'cannot find symbol\n  symbol: variable ' + e.cls : "'void' type not allowed here", n.args[0], 'A void method returns nothing, so there is nothing to print.');
    if (e.ty === 'null') this.err('reference to println is ambiguous', n);
    if (e.ty === 'char[]') { const g = e.f; return { ty: 'void', f: fr => { C.R.print(g(fr).a.map(c => String.fromCharCode(c)).join('') + nl); } }; }
    const s = this.strOf(e); return { ty: 'void', f: fr => { C.R.print(s(fr) + nl); } };
  }
  format(f, as) { let i = 0; const C = this; return f.replace(/%(-?)(0?)(\d*)(?:\.(\d+))?([dfsbcn%])/g, (m, left, z, w, p, k) => { if (k === '%') return '%'; if (k === 'n') return '\n'; const a = as[i++]; let v = a.v instanceof JBox ? a.v.v : a.v, s; if (k === 'f') s = v.toFixed(p === undefined ? 6 : +p); else if (k === 'c') s = String.fromCharCode(v); else s = isPrim(a.ty) ? fmtPrim(a.v, a.ty) : C.R.toStr(a.v); w = +w || 0; return left ? s.padEnd(w) : s.padStart(w, z ? '0' : ' '); }); }
  libCall(table, owner, n, x, self, E, objN) {
    const at = { line: n.nline, col: n.ncol }, C = this, l = Object.prototype.hasOwnProperty.call(table, n.id) ? table[n.id] : null;
    if (!l) {
      let h = ''; if (n.id === 'length' && isList(owner)) h = 'An ArrayList uses size(). Strings use length(), arrays use .length.';
      if (n.id === 'size' && owner === 'String') h = 'A String uses length().'; if (owner === 'Math' && n.id === 'round') h = 'On the exam, round with (int) (x + 0.5).';
      this.err('cannot find symbol\n  symbol:   method ' + n.id + '\n  location: class ' + show(owner), at, h);
    }
    const sub = t => E === null ? t : t.replace(/\bE\b/g, E), ms = E === null ? l : l.map(m => Object.assign({}, m, { p: m.p.map(sub), r: sub(m.r) }));
    const p = this.pick(ms, n.id, n.args, x, at, 'method', owner), m = p.m, as = p.as, k = m.f, raw = l[ms.indexOf(m)]; n.own = isList(owner) ? 'java.util.ArrayList' : baseOf(owner); n.sig = raw.p.map(q => q === 'E' ? 'Object' : q).join(', ');
    if (!m.ap && !this.o.quiet) this.remark('lib' + owner + n.id, baseOf(owner) + '.' + n.id + ' works in Java but is not on the Java Quick Reference.', n);
    if (!self) return { ty: m.r, f: fr => { const a = as.map(q => q(fr)); return k(C.R, ...a); } };
    return { ty: m.r, f: fr => {
      const o = self(fr); if (o === null) throw C.R.thrown('NullPointerException', 'Cannot invoke "' + n.own + '.' + n.id + '(' + n.sig + ')" because ' + C.because(objN) + ' is null');
      const a = as.map(q => q(fr)); for (let i = 0; i < a.length; i++) if (a[i] === null && owner === 'String' && m.p[i] === 'String' && n.id !== 'equalsIgnoreCase') throw C.R.thrown('NullPointerException', null); return k(C.R, o, ...a);
    } };
  }
  callExpr(n, x) {
    const at = { line: n.nline, col: n.ncol }, C = this;
    const user = (u, self, objN, viaClass) => {
      const l = u.methods.get(n.id);
      if (!l) {
        if (self && LIB.Object[n.id]) return this.libCall(LIB.Object, u.name, n, x, self, null, objN);
        this.err('cannot find symbol\n  symbol:   method ' + n.id + '(' + n.args.map(a => { try { return show(this.expr(a, x).ty); } catch (e) { return '?'; } }).join(',') + ')\n  location: class ' + u.name, at, u.fields.has(n.id) ? n.id + ' is a variable, not a method. Remove the parentheses.' : n.id === u.name ? 'Create objects with new ' + u.name + '(...).' : 'Check the spelling and that the method is in the ' + u.name + ' class.');
      }
      const p = this.pick(l, n.id, n.args, x, at, 'method', u.name), m = p.m, as = p.as; n.own = u.name; n.sig = m.params.map(q => q.ty).join(', '); const sig = n.id + '(' + m.params.map(q => q.ty).join(',') + ')';
      if (m.priv && x.cls !== u) this.err(sig + ' has private access in ' + u.name, at, 'private methods can only be called inside the ' + u.name + ' class.');
      if (!m.stat && (viaClass || !self && x.stat)) this.err('non-static method ' + sig + ' cannot be referenced from a static context', at, viaClass ? 'Call it on an object, not on the class name.' : 'Create an object first and call ' + n.id + ' on it.');
      for (const t of m.thr) this.throwsCheck(t, x, n);
      if (m.stat) return { ty: m.ret, f: fr => { if (self) self(fr); const a = as.map(q => q(fr)); return C.R.invoke(m, null, a); } };
      if (!self) return { ty: m.ret, f: fr => { const a = as.map(q => q(fr)); return C.R.invoke(m, fr.self, a); } };
      return { ty: m.ret, f: fr => { const o = self(fr); if (o === null) throw C.R.thrown('NullPointerException', 'Cannot invoke "' + u.name + '.' + sig.replace(/,/g, ', ') + '" because ' + C.because(objN) + ' is null'); const a = as.map(q => q(fr)); return C.R.invoke(m, o, a); } };
    };
    if (!n.obj) return user(x.cls, null, null, false);
    if (n.obj.k === 'name' && !this.lookup(x, n.obj.id)) {
      const c = n.obj.id, u = this.classes.get(c); if (u) return user(u, null, null, true);
      if (STATIC[c]) {
        if (!Object.prototype.hasOwnProperty.call(STATIC[c], n.id) && LIB[c] && LIB[c][n.id]) this.err('non-static method ' + n.id + ' cannot be referenced from a static context', at, 'Call it on an object, not on the class name.');
        this.needImport(c, n.obj); return this.libCall(STATIC[c], c, n, x, null, null, null);
      }
    }
    const o = this.expr(n.obj, x);
    if (o.ty === 'PrintStream') return this.printCall(n, x);
    if (o.ty === 'void') this.err(o.cls ? 'cannot find symbol\n  symbol:   method ' + n.id + '\n  location: class ' + o.cls : 'void cannot be dereferenced', at, o.cls ? '' : 'A void method returns nothing, so you cannot call a method on it.');
    if (isPrim(o.ty)) this.err(o.ty + ' cannot be dereferenced', at, n.id === 'equals' ? 'Compare primitives with ==.' : 'A primitive has no methods.');
    if (o.ty === 'null') this.err('<null> cannot be dereferenced', at);
    if (isArr(o.ty) && LIB.Object[n.id]) { if (n.id === 'equals') this.remark('arreq', 'equals on an array only checks whether both names refer to the same array.', n); return this.libCall(LIB.Object, o.ty, n, x, o.f, null, n.obj); }
    if (isArr(o.ty)) this.err('cannot find symbol\n  symbol:   method ' + n.id + '()\n  location: class ' + o.ty, at, n.id === 'length' ? 'For an array, .length has no parentheses.' : n.id === 'get' || n.id === 'size' ? 'That is ArrayList syntax. Arrays use [ ] and .length.' : 'Arrays have no methods.');
    const u = this.classes.get(o.ty); if (u) return user(u, o.f, n.obj, false);
    if (isList(o.ty)) return this.libCall(LISTLIB, o.ty, n, x, o.f, argOf(o.ty) || 'Object', n.obj);
    if (o.ty in EXC) { if (n.id === 'getMessage') return { ty: 'String', f: fr => { const e = o.f(fr); return e.msg === null ? null : new JStr(e.msg); } }; if (n.id === 'printStackTrace') return { ty: 'void', f: fr => { C.R.print(C.R.toStr(o.f(fr)) + '\n'); } }; return this.libCall(LIB.Object, o.ty, n, x, o.f, null, n.obj); }
    if (LIB[o.ty]) return this.libCall(LIB[o.ty], o.ty, n, x, o.f, null, n.obj);
    this.err('cannot find symbol\n  symbol:   method ' + n.id, at);
  }
}

/* -------------------------------------------------------------- public API */
const HINTS = {
  ArithmeticException: 'Some int was divided by 0. Check the divisor before dividing.',
  ArrayIndexOutOfBoundsException: 'Valid indices run from 0 to length - 1.',
  StringIndexOutOfBoundsException: 'substring(a, b) needs 0 <= a <= b <= length().',
  IndexOutOfBoundsException: 'Valid indices run from 0 to size() - 1.',
  NullPointerException: 'A reference was null when the program tried to use the object behind it.',
  ConcurrentModificationException: 'Do not add or remove inside an enhanced for loop. Use an indexed loop.',
  StackOverflowError: 'The method kept calling itself. Check that the base case is reached.',
  InputMismatchException: 'The next piece of the input is not of the type you asked for.',
  NoSuchElementException: 'There was nothing left to read. Is something missing in the input? For a file, check hasNext() first.',
  FileNotFoundException: 'Check the file name. It must match exactly.',
  NumberFormatException: 'The text is not a valid number.',
  ClassCastException: 'The object is not of the type named in the cast.'
};
function parse(src) { return new Parser(src).program(); }
const errInfo = e => ({ kind: 'compile', line: e.line, col: e.col, message: e.message, hint: e.hint });

function build(src, opt) {
  opt = opt || {}; let ast;
  try { ast = parse(src); } catch (e) { if (e instanceof CompileError) return { errors: [errInfo(e)], notes: [] }; if (e instanceof RangeError) return { errors: [{ kind: 'compile', line: 1, col: 1, message: 'code too deeply nested', hint: '' }], notes: [] }; throw e; }
  const c = new Compiler(ast, src, opt); c.compile();
  c.errors.sort((a, b) => a.line - b.line || a.col - b.col);
  return { compiler: c, errors: c.errors.map(errInfo), notes: [...c.notes.values()] };
}
function check(src, opt) { const b = build(src, opt); return { ok: !b.errors.length, errors: b.errors, notes: b.notes }; }

function run(src, opt) {
  opt = opt || {}; const b = build(src, opt);
  const res = { ok: false, out: '', steps: 0, error: null, errors: b.errors, notes: b.notes, trace: null, counts: {} };
  if (b.errors.length) { res.error = b.errors[0]; return res; }
  const C = b.compiler, R = new Runtime(opt); C.R = R;
  const cls = [...C.classes.values()]; R.classes = cls;
  const main = cls.map(c => (c.methods.get('main') || []).find(m => m.stat && m.ret === 'void')).filter(Boolean);
  const m = (opt.main && main.find(k => k.cls.name === opt.main)) || main[0];
  if (!m) { res.error = { kind: 'compile', line: 1, col: 1, message: 'no main method found', hint: 'The code compiles, but nothing starts it. Add a main method, or statements that use the class.' }; res.compiles = true; return res; }
  try {
    for (const c of cls) for (const f of c.stat) c.st[f.name] = dflt(f.ty);
    for (const c of cls) for (const f of c.stat) if (f.initF) { const fr = { m: { label: c.name, slots: [] }, s: [], self: null, line: f.line }; R.stack.push(fr); const keep = R.snaps; R.snaps = null; c.st[f.name] = f.initF(fr); R.snaps = keep; R.stack.pop(); }
    const f = { m, s: new Array(m.n), self: null, ret: undefined, line: m.line }; if (m.params.length) f.s[0] = new JArr('String', []);
    R.stack.push(f); m.run(f); res.ok = true;
    if (R.snaps) R.snap(0, 0, 0, { end: true });
  } catch (e0) {
    let e = e0; if (e instanceof RangeError) e = R.thrown('StackOverflowError', null);
    if (e instanceof JavaThrow) {
      const x = e.exc; res.error = { kind: 'runtime', type: x.cls, line: x.line, message: PKG(x.cls) + x.cls + (x.msg === null ? '' : ': ' + x.msg), hint: HINTS[x.cls] || '', at: (x.at || []).slice(0, 12) };
      if (R.snaps) R.snap(x.line, 0, 0, { end: true, error: res.error });
    } else if (e instanceof LimitError) { res.error = { kind: e.kind, line: e.line, message: e.message, hint: e.hint, at: (e.at || []).slice(0, 12) }; if (R.snaps) R.snap(e.line, 0, 0, { end: true, error: res.error }); }
    else throw e0;
  }
  res.out = R.out; res.steps = R.steps; res.counts = R.counts; res.trace = R.snaps; res.truncated = R.truncated; return res;
}
/* class outline for rubric checks; null when the code does not parse */
function inspect(src) {
  let a; try { a = parse(src); } catch (e) { return null; }
  const pub = m => ({ public: !!m.mods.pub, private: !!m.mods.priv, static: !!m.mods.stat, final: !!m.mods.fin });
  const sig = m => Object.assign({ name: m.name, ret: m.ret, params: m.params.map(p => p.ty), line: m.line }, pub(m));
  return { classes: a.classes.map(c => Object.assign({ name: c.name, line: c.line, fields: c.fields.flatMap(f => f.vars.map(v => Object.assign({ name: v.name, ty: v.ty, init: !!v.init, line: v.line }, pub(f)))), ctors: c.ctors.map(sig), methods: c.methods.map(sig) }, pub(c))), methods: a.methods.map(sig), body: a.body.length };
}
return { run, check, parse, inspect, lex, fmtDouble, version: '1.0' };
});
