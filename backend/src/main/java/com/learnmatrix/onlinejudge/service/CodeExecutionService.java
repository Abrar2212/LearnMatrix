package com.learnmatrix.onlinejudge.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Runs submitted code.
 * Production: Judge0 (app.judge0.url), which sandboxes every run.
 * Dev: app.judge.local-runner=true runs code directly on this machine with NO sandbox.
 * With neither set, execution is refused, so a forgotten setting can never expose the host.
 */
@Service
@Slf4j
public class CodeExecutionService {

    private static final int RUN_TIMEOUT_SECONDS = 5;
    private static final int COMPILE_TIMEOUT_SECONDS = 20;
    private static final int MAX_OUTPUT_BYTES = 64 * 1024;
    private static final Pattern PUBLIC_CLASS = Pattern.compile("public\\s+(?:final\\s+)?class\\s+(\\w+)");
    // Judge0 CE language ids, see <judge0-url>/languages
    private static final Map<String, Integer> JUDGE0_LANGUAGE_IDS = Map.of(
            "java", 62, "python", 71, "python3", 71, "cpp", 54, "c++", 54, "c", 50);

    private final String judge0Url;
    private final String judge0ApiKey;
    private final boolean localRunner;
    private final RestClient http;

    public CodeExecutionService(@Value("${app.judge0.url:}") String judge0Url,
            @Value("${app.judge0.api-key:}") String judge0ApiKey,
            @Value("${app.judge.local-runner:false}") boolean localRunner) {
        this.judge0Url = judge0Url.replaceAll("/+$", "");
        this.judge0ApiKey = judge0ApiKey;
        this.localRunner = localRunner;
        SimpleClientHttpRequestFactory timeouts = new SimpleClientHttpRequestFactory();
        timeouts.setConnectTimeout(5_000);
        timeouts.setReadTimeout(30_000);
        this.http = RestClient.builder().requestFactory(timeouts).build();
        if (this.judge0Url.isBlank() && localRunner) {
            log.warn("Local code runner is ON: submitted code runs on this machine with no sandbox. Never enable it on a public server.");
        }
    }

    public Map<String, Object> executeCode(String code, String languageCode, String input) {
        String lang = languageCode.toLowerCase();
        try {
            if (!judge0Url.isBlank()) {
                return runOnJudge0(code, lang, input);
            }
            if (localRunner) {
                return runLocally(code, lang, input);
            }
            return result("ERROR", null, "Code execution is not configured on this server", 0);
        } catch (Exception e) {
            log.error("Execution error", e);
            return result("ERROR", null, "Code execution failed. Please try again.", 0);
        }
    }

    // ---------- Judge0 ----------

    private Map<String, Object> runOnJudge0(String code, String lang, String input) {
        Integer languageId = JUDGE0_LANGUAGE_IDS.get(lang);
        if (languageId == null) {
            return result("ERROR", null, "Unsupported language: " + lang, 0);
        }
        if (lang.equals("java")) {
            code = toJudge0Java(code);
        }
        Map<String, Object> body = Map.of(
                "source_code", b64(code),
                "language_id", languageId,
                "stdin", b64(input == null ? "" : input),
                "cpu_time_limit", RUN_TIMEOUT_SECONDS);

        Map<?, ?> res = http.post()
                .uri(judge0Url + "/submissions?base64_encoded=true&wait=true")
                .headers(h -> {
                    if (!judge0ApiKey.isBlank()) { // RapidAPI-hosted Judge0
                        h.set("X-RapidAPI-Key", judge0ApiKey);
                        h.set("X-RapidAPI-Host", URI.create(judge0Url).getHost());
                    }
                })
                .body(body)
                .retrieve()
                .body(Map.class);

        int statusId = ((Number) ((Map<?, ?>) res.get("status")).get("id")).intValue();
        String stdout = unb64(res.get("stdout"));
        String stderr = unb64(res.get("stderr"));
        String message = unb64(res.get("message"));
        long millis = res.get("time") == null ? 0 : Math.round(Double.parseDouble(res.get("time").toString()) * 1000);

        return switch (statusId) {
            case 3 -> result("SUCCESS", stdout, null, millis);
            case 5 -> result("TIME_LIMIT_EXCEEDED", stdout, "Execution time exceeded " + RUN_TIMEOUT_SECONDS + " seconds", millis);
            case 6 -> result("COMPILATION_ERROR", null, firstNonBlank(unb64(res.get("compile_output")), "Compilation failed"), millis);
            case 7, 8, 9, 10, 11, 12 -> result("RUNTIME_ERROR", stdout, firstNonBlank(stderr, message, "Runtime error occurred"), millis);
            default -> result("ERROR", stdout, firstNonBlank(message, stderr, "Code execution failed"), millis);
        };
    }

    /** Judge0 saves Java as Main.java and runs `java Main`, so a public class with another name gets a Main that calls it. */
    static String toJudge0Java(String code) {
        Matcher m = PUBLIC_CLASS.matcher(code);
        if (!m.find() || m.group(1).equals("Main")) {
            return code;
        }
        String cls = m.group(1);
        return code.substring(0, m.start()) + "class " + cls + code.substring(m.end())
                + "\nclass Main { public static void main(String[] args) throws Exception { " + cls + ".main(args); } }\n";
    }

    // ---------- Local runner (dev only, no sandbox) ----------

    private Map<String, Object> runLocally(String code, String lang, String input) throws IOException, InterruptedException {
        Path dir = Files.createTempDirectory("learnmatrix-run-"); // one folder per run: no name clashes between users
        try {
            List<String> compile = null;
            List<String> run;
            switch (lang) {
                case "java" -> {
                    Matcher m = PUBLIC_CLASS.matcher(code);
                    String cls = m.find() ? m.group(1) : "Solution";
                    Files.writeString(dir.resolve(cls + ".java"), code); // javac requires the file to match the public class
                    compile = List.of("javac", cls + ".java");
                    run = List.of("java", "-cp", ".", cls);
                }
                case "python", "python3" -> {
                    Files.writeString(dir.resolve("main.py"), code);
                    run = List.of(pythonCommand(), "main.py");
                }
                case "cpp", "c++" -> {
                    Files.writeString(dir.resolve("main.cpp"), code);
                    compile = List.of("g++", "main.cpp", "-o", "main.exe");
                    run = List.of(dir.resolve("main.exe").toString());
                }
                case "c" -> {
                    Files.writeString(dir.resolve("main.c"), code);
                    compile = List.of("gcc", "main.c", "-o", "main.exe");
                    run = List.of(dir.resolve("main.exe").toString());
                }
                default -> {
                    return result("ERROR", null, "Unsupported language: " + lang, 0);
                }
            }

            if (compile != null) {
                Run c = exec(compile, dir, "", COMPILE_TIMEOUT_SECONDS);
                if (c == null) {
                    return result("ERROR", null, compile.get(0) + " is not installed on the server", 0);
                }
                if (c.timedOut() || c.exitCode() != 0) {
                    return result("COMPILATION_ERROR", null, firstNonBlank(c.stderr(), c.stdout(), "Compilation failed"), 0);
                }
            }

            Run r = exec(run, dir, input, RUN_TIMEOUT_SECONDS);
            if (r == null) {
                return result("ERROR", null, run.get(0) + " is not installed on the server", 0);
            }
            if (r.timedOut()) {
                return result("TIME_LIMIT_EXCEEDED", r.stdout(), "Execution time exceeded " + RUN_TIMEOUT_SECONDS + " seconds", r.millis());
            }
            if (r.exitCode() != 0) {
                return result("RUNTIME_ERROR", r.stdout(), firstNonBlank(r.stderr(), "Runtime error occurred"), r.millis());
            }
            return result("SUCCESS", r.stdout(), null, r.millis());
        } finally {
            deleteQuietly(dir);
        }
    }

    private record Run(int exitCode, boolean timedOut, String stdout, String stderr, long millis) {}

    /**
     * Runs cmd inside dir; returns null if the program isn't installed.
     * Output goes to files, not pipes, so the timeout fires even if the program never exits.
     * shortcut: a program printing in a tight loop can write a lot to the temp dir before the timeout; fine for the dev-only runner.
     */
    private static Run exec(List<String> cmd, Path dir, String input, int timeoutSeconds) throws IOException, InterruptedException {
        Path in = Files.writeString(dir.resolve("stdin.txt"), input == null ? "" : input);
        Path out = dir.resolve("stdout.txt");
        Path err = dir.resolve("stderr.txt");
        long start = System.currentTimeMillis();
        Process p;
        try {
            p = new ProcessBuilder(cmd).directory(dir.toFile())
                    .redirectInput(in.toFile())
                    .redirectOutput(out.toFile())
                    .redirectError(err.toFile())
                    .start();
        } catch (IOException notInstalled) {
            return null;
        }
        boolean finished = p.waitFor(timeoutSeconds, TimeUnit.SECONDS);
        if (!finished) {
            p.destroyForcibly();
            p.waitFor(2, TimeUnit.SECONDS);
        }
        long millis = System.currentTimeMillis() - start;
        return new Run(finished ? p.exitValue() : -1, !finished, readCapped(out), readCapped(err), millis);
    }

    private static String pythonCommand() {
        try {
            Process p = new ProcessBuilder("python3", "--version").start();
            if (p.waitFor(2, TimeUnit.SECONDS) && p.exitValue() == 0) {
                return "python3";
            }
            p.destroyForcibly();
        } catch (Exception ignored) {
            // fall through to "python"
        }
        return "python";
    }

    private static String readCapped(Path file) throws IOException {
        if (!Files.exists(file)) {
            return "";
        }
        try (InputStream s = Files.newInputStream(file)) {
            return new String(s.readNBytes(MAX_OUTPUT_BYTES), StandardCharsets.UTF_8);
        }
    }

    private static void deleteQuietly(Path dir) {
        try (var paths = Files.walk(dir)) {
            paths.sorted(Comparator.reverseOrder()).forEach(p -> p.toFile().delete());
        } catch (IOException e) {
            log.warn("Could not clean up {}", dir);
        }
    }

    // ---------- helpers ----------

    private static Map<String, Object> result(String status, String output, String error, long millis) {
        Map<String, Object> r = new HashMap<>();
        r.put("status", status);
        if (output != null) {
            r.put("output", output.trim());
        }
        if (error != null) {
            r.put("errorMessage", error.trim());
        }
        r.put("executionTime", millis);
        return r;
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) {
                return v;
            }
        }
        return "";
    }

    private static String b64(String s) {
        return Base64.getEncoder().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }

    private static String unb64(Object s) {
        // Judge0 wraps base64 lines every 60 chars; the MIME decoder accepts that
        return s == null ? "" : new String(Base64.getMimeDecoder().decode(s.toString()), StandardCharsets.UTF_8);
    }
}
