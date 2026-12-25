import java.io.*;
import java.lang.reflect.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import javax.tools.*;

/* Compiles and runs many small programs in one JVM. Used by scripts/java-batch.cjs.
 * Input lines:  id <TAB> main class <TAB> base64(source)
 * Output lines: id <TAB> status <TAB> line <TAB> base64(message) <TAB> base64(stdout)
 * status: ok, compile, runtime, timeout
 */
public class JavaBatch {
    static class Src extends SimpleJavaFileObject {
        final String code;
        Src(String name, String code) { super(URI.create("string:///" + name + ".java"), Kind.SOURCE); this.code = code; }
        public CharSequence getCharContent(boolean ignore) { return code; }
    }
    static class Out extends SimpleJavaFileObject {
        final ByteArrayOutputStream buf = new ByteArrayOutputStream();
        Out(String name) { super(URI.create("mem:///" + name + ".class"), Kind.CLASS); }
        public OutputStream openOutputStream() { return buf; }
    }
    static class Mem extends ForwardingJavaFileManager<StandardJavaFileManager> {
        final Map<String, Out> made = new HashMap<>();
        Mem(StandardJavaFileManager m) { super(m); }
        public JavaFileObject getJavaFileForOutput(Location l, String name, JavaFileObject.Kind k, FileObject o) {
            Out out = new Out(name); made.put(name, out); return out;
        }
    }
    static class Loader extends ClassLoader {
        final Map<String, Out> made;
        Loader(Map<String, Out> made) { super(ClassLoader.getPlatformClassLoader()); this.made = made; }
        protected Class<?> findClass(String n) throws ClassNotFoundException {
            Out o = made.get(n); if (o == null) throw new ClassNotFoundException(n);
            byte[] b = o.buf.toByteArray(); return defineClass(n, b, 0, b.length);
        }
    }
    static final InheritableThreadLocal<ByteArrayOutputStream> SINK = new InheritableThreadLocal<>();
    static final JavaCompiler JC = ToolProvider.getSystemJavaCompiler();
    static final ThreadLocal<StandardJavaFileManager> FM =
        ThreadLocal.withInitial(() -> JC.getStandardFileManager(null, Locale.ENGLISH, StandardCharsets.UTF_8));

    static String b64(String s) { return Base64.getEncoder().encodeToString(s.getBytes(StandardCharsets.UTF_8)); }

    static String one(String id, String main, String code) {
        DiagnosticCollector<JavaFileObject> dc = new DiagnosticCollector<>();
        Mem fm = new Mem(FM.get());
        boolean ok = JC.getTask(new StringWriter(), fm, dc, List.of("-g", "-Xlint:none", "-proc:none"), null, List.of(new Src(main, code))).call();
        if (!ok) {
            for (Diagnostic<?> d : dc.getDiagnostics())
                if (d.getKind() == Diagnostic.Kind.ERROR)
                    return id + "\tcompile\t" + d.getLineNumber() + "\t" + b64(d.getMessage(Locale.ENGLISH)) + "\t";
        }
        ByteArrayOutputStream sink = new ByteArrayOutputStream();
        String[] res = {"timeout", "0", ""};
        Thread t = new Thread(null, () -> {
            SINK.set(sink);
            try {
                Method m = new Loader(fm.made).loadClass(main).getDeclaredMethod("main", String[].class);
                m.setAccessible(true); m.invoke(null, (Object) new String[0]);
                res[0] = "ok";
            } catch (InvocationTargetException e) {
                Throwable c = e.getCause(); if (c instanceof ExceptionInInitializerError && c.getCause() != null) c = c.getCause();
                int line = 0;
                for (StackTraceElement f : c.getStackTrace()) if (fm.made.containsKey(f.getClassName())) { line = f.getLineNumber(); break; }
                res[1] = "" + line; res[2] = b64(c.getClass().getName() + (c.getMessage() == null ? "" : ": " + c.getMessage())); res[0] = "runtime";
            } catch (Throwable e) { res[2] = b64("harness: " + e); res[0] = "harness"; }
        }, "case-" + id, 4L << 20);
        t.setDaemon(true); t.start();
        try { t.join(6000); } catch (InterruptedException e) { }
        String out = sink.toString(StandardCharsets.UTF_8); if (out.length() > 300000) out = out.substring(0, 300000);
        return id + "\t" + res[0] + "\t" + res[1] + "\t" + res[2] + "\t" + b64(out);
    }

    public static void main(String[] a) throws Exception {
        PrintStream real = System.out;
        System.setOut(new PrintStream(new OutputStream() {
            public void write(int b) { ByteArrayOutputStream s = SINK.get(); if (s != null) s.write(b); }
            public void write(byte[] b, int o, int n) { ByteArrayOutputStream s = SINK.get(); if (s != null) s.write(b, o, n); }
        }, true, "UTF-8"));
        ExecutorService ex = Executors.newFixedThreadPool(Math.max(2, Math.min(8, Runtime.getRuntime().availableProcessors() / 2)));
        List<Future<String>> fs = new ArrayList<>();
        for (String line : Files.readAllLines(Path.of(a[0]))) {
            if (line.isBlank()) continue;
            String[] p = line.split("\t");
            fs.add(ex.submit(() -> one(p[0], p[1], new String(Base64.getDecoder().decode(p[2]), StandardCharsets.UTF_8))));
        }
        StringBuilder sb = new StringBuilder(); for (Future<String> f : fs) sb.append(f.get()).append("\n");
        Files.writeString(Path.of(a[1]), sb.toString()); real.println(fs.size()); real.flush();
        Runtime.getRuntime().halt(0);
    }
}
