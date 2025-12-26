package com.learnmatrix.onlinejudge.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

@Service
@Slf4j
public class CodeExecutionService {

    private static final String TEMP_DIR = System.getProperty("java.io.tmpdir") + "learnmatrix/";
    private static final int TIMEOUT_SECONDS = 5;

    public Map<String, Object> executeCode(String code, String languageCode, String input) {
        Map<String, Object> result = new HashMap<>();

        try {
            // Create temp directory
            Files.createDirectories(Paths.get(TEMP_DIR));
            String timestamp = String.valueOf(System.currentTimeMillis());

            switch (languageCode.toLowerCase()) {
                case "java":
                    return executeJava(code, input, timestamp);
                case "python":
                case "python3":
                    return executePython(code, input, timestamp);
                case "cpp":
                case "c++":
                    return executeCpp(code, input, timestamp);
                case "c":
                    return executeC(code, input, timestamp);
                default:
                    result.put("status", "ERROR");
                    result.put("errorMessage", "Unsupported language: " + languageCode);
                    return result;
            }
        } catch (Exception e) {
            log.error("Execution error", e);
            result.put("status", "ERROR");
            result.put("errorMessage", e.getMessage());
            return result;
        }
    }

    private Map<String, Object> executeJava(String code, String input, String timestamp) throws Exception {
        Map<String, Object> result = new HashMap<>();
        String className = extractJavaClassName(code);
        if (className == null)
            className = "Solution";

        String fileName = className + ".java";
        Path sourceFile = Paths.get(TEMP_DIR, timestamp + "_" + fileName);

        try {
            // Write source file
            Files.writeString(sourceFile, code);

            // Compile
            long compileStart = System.currentTimeMillis();
            ProcessBuilder compileBuilder = new ProcessBuilder("javac", sourceFile.toString());
            compileBuilder.directory(new File(TEMP_DIR));
            Process compileProcess;
            try {
                compileProcess = compileBuilder.start();
            } catch (IOException e) {
                result.put("status", "ERROR");
                result.put("errorMessage",
                        "Java compiler (javac) not found. Please install JDK and ensure it's in system PATH.");
                return result;
            }

            String compileError = readStream(compileProcess.getErrorStream());
            boolean compiled = compileProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            if (!compiled || compileProcess.exitValue() != 0) {
                result.put("status", "COMPILATION_ERROR");
                result.put("errorMessage", compileError.isEmpty() ? "Compilation failed" : compileError);
                return result;
            }

            // Execute
            long execStart = System.currentTimeMillis();
            ProcessBuilder runBuilder = new ProcessBuilder("java", "-cp", TEMP_DIR, timestamp + "_" + className);
            Process runProcess = runBuilder.start();

            // Write input
            if (input != null && !input.isEmpty()) {
                try (OutputStream os = runProcess.getOutputStream()) {
                    os.write(input.getBytes());
                    os.flush();
                }
            }

            String output = readStream(runProcess.getInputStream());
            String error = readStream(runProcess.getErrorStream());
            boolean completed = runProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long execTime = System.currentTimeMillis() - execStart;

            if (!completed) {
                runProcess.destroyForcibly();
                result.put("status", "TIME_LIMIT_EXCEEDED");
                result.put("errorMessage", "Execution time exceeded " + TIMEOUT_SECONDS + " seconds");
            } else if (runProcess.exitValue() != 0) {
                result.put("status", "RUNTIME_ERROR");
                result.put("errorMessage", error.isEmpty() ? "Runtime error occurred" : error);
                result.put("output", output);
            } else {
                result.put("status", "SUCCESS");
                result.put("output", output);
            }

            result.put("executionTime", execTime);

        } finally {
            // Cleanup
            try {
                Files.deleteIfExists(sourceFile);
                Files.deleteIfExists(Paths.get(TEMP_DIR, timestamp + "_" + className + ".class"));
            } catch (Exception e) {
                log.warn("Cleanup failed", e);
            }
        }

        return result;
    }

    private Map<String, Object> executePython(String code, String input, String timestamp) throws Exception {
        Map<String, Object> result = new HashMap<>();
        Path sourceFile = Paths.get(TEMP_DIR, timestamp + ".py");

        try {
            Files.writeString(sourceFile, code);

            // Try python3 first, then python
            String pythonCommand = "python3";
            try {
                ProcessBuilder testBuilder = new ProcessBuilder(pythonCommand, "--version");
                Process testProcess = testBuilder.start();
                testProcess.waitFor(2, TimeUnit.SECONDS);
                if (testProcess.exitValue() != 0) {
                    pythonCommand = "python";
                }
            } catch (Exception e) {
                pythonCommand = "python";
            }

            long execStart = System.currentTimeMillis();
            ProcessBuilder builder = new ProcessBuilder(pythonCommand, sourceFile.toString());
            Process process = builder.start();

            if (input != null && !input.isEmpty()) {
                try (OutputStream os = process.getOutputStream()) {
                    os.write(input.getBytes());
                    os.flush();
                }
            }

            String output = readStream(process.getInputStream());
            String error = readStream(process.getErrorStream());
            boolean completed = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long execTime = System.currentTimeMillis() - execStart;

            if (!completed) {
                process.destroyForcibly();
                result.put("status", "TIME_LIMIT_EXCEEDED");
                result.put("errorMessage", "Execution time exceeded " + TIMEOUT_SECONDS + " seconds");
            } else if (process.exitValue() != 0) {
                result.put("status", "RUNTIME_ERROR");
                result.put("errorMessage", error.isEmpty() ? "Runtime error occurred" : error);
                result.put("output", output);
            } else {
                result.put("status", "SUCCESS");
                result.put("output", output);
            }

            result.put("executionTime", execTime);

        } catch (IOException e) {
            result.put("status", "ERROR");
            result.put("errorMessage", "Python not found. Please install Python and ensure it's in system PATH.");
            return result;
        } finally {
            Files.deleteIfExists(sourceFile);
        }

        return result;
    }

    private Map<String, Object> executeCpp(String code, String input, String timestamp) throws Exception {
        Map<String, Object> result = new HashMap<>();
        Path sourceFile = Paths.get(TEMP_DIR, timestamp + ".cpp");
        Path exeFile = Paths.get(TEMP_DIR, timestamp + ".exe");

        try {
            Files.writeString(sourceFile, code);

            // Compile
            ProcessBuilder compileBuilder = new ProcessBuilder("g++", sourceFile.toString(), "-o", exeFile.toString());
            Process compileProcess;
            try {
                compileProcess = compileBuilder.start();
            } catch (IOException e) {
                result.put("status", "ERROR");
                result.put("errorMessage",
                        "C++ compiler (g++) not found. Please install MinGW or GCC and ensure it's in system PATH.");
                return result;
            }

            String compileError = readStream(compileProcess.getErrorStream());
            boolean compiled = compileProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            if (!compiled || compileProcess.exitValue() != 0) {
                result.put("status", "COMPILATION_ERROR");
                result.put("errorMessage", compileError.isEmpty() ? "Compilation failed" : compileError);
                return result;
            }

            // Execute
            long execStart = System.currentTimeMillis();
            ProcessBuilder runBuilder = new ProcessBuilder(exeFile.toString());
            Process runProcess = runBuilder.start();

            if (input != null && !input.isEmpty()) {
                try (OutputStream os = runProcess.getOutputStream()) {
                    os.write(input.getBytes());
                    os.flush();
                }
            }

            String output = readStream(runProcess.getInputStream());
            String error = readStream(runProcess.getErrorStream());
            boolean completed = runProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long execTime = System.currentTimeMillis() - execStart;

            if (!completed) {
                runProcess.destroyForcibly();
                result.put("status", "TIME_LIMIT_EXCEEDED");
                result.put("errorMessage", "Execution time exceeded " + TIMEOUT_SECONDS + " seconds");
            } else if (runProcess.exitValue() != 0) {
                result.put("status", "RUNTIME_ERROR");
                result.put("errorMessage", error.isEmpty() ? "Runtime error occurred" : error);
                result.put("output", output);
            } else {
                result.put("status", "SUCCESS");
                result.put("output", output);
            }

            result.put("executionTime", execTime);

        } finally {
            try {
                Files.deleteIfExists(sourceFile);
            } catch (Exception e) {
                // Ignore cleanup errors
            }
            try {
                // Windows may lock the exe file briefly
                Thread.sleep(100);
                Files.deleteIfExists(exeFile);
            } catch (Exception e) {
                // Ignore cleanup errors - file will be cleaned up later
            }
        }

        return result;
    }

    private Map<String, Object> executeC(String code, String input, String timestamp) throws Exception {
        Map<String, Object> result = new HashMap<>();
        Path sourceFile = Paths.get(TEMP_DIR, timestamp + ".c");
        Path exeFile = Paths.get(TEMP_DIR, timestamp + ".exe");

        try {
            Files.writeString(sourceFile, code);

            // Compile
            ProcessBuilder compileBuilder = new ProcessBuilder("gcc", sourceFile.toString(), "-o", exeFile.toString());
            Process compileProcess;
            try {
                compileProcess = compileBuilder.start();
            } catch (IOException e) {
                result.put("status", "ERROR");
                result.put("errorMessage",
                        "C compiler (gcc) not found. Please install MinGW or GCC and ensure it's in system PATH.");
                return result;
            }

            String compileError = readStream(compileProcess.getErrorStream());
            boolean compiled = compileProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            if (!compiled || compileProcess.exitValue() != 0) {
                result.put("status", "COMPILATION_ERROR");
                result.put("errorMessage", compileError.isEmpty() ? "Compilation failed" : compileError);
                return result;
            }

            // Execute
            long execStart = System.currentTimeMillis();
            ProcessBuilder runBuilder = new ProcessBuilder(exeFile.toString());
            Process runProcess = runBuilder.start();

            if (input != null && !input.isEmpty()) {
                try (OutputStream os = runProcess.getOutputStream()) {
                    os.write(input.getBytes());
                    os.flush();
                }
            }

            String output = readStream(runProcess.getInputStream());
            String error = readStream(runProcess.getErrorStream());
            boolean completed = runProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long execTime = System.currentTimeMillis() - execStart;

            if (!completed) {
                runProcess.destroyForcibly();
                result.put("status", "TIME_LIMIT_EXCEEDED");
                result.put("errorMessage", "Execution time exceeded " + TIMEOUT_SECONDS + " seconds");
            } else if (runProcess.exitValue() != 0) {
                result.put("status", "RUNTIME_ERROR");
                result.put("errorMessage", error.isEmpty() ? "Runtime error occurred" : error);
                result.put("output", output);
            } else {
                result.put("status", "SUCCESS");
                result.put("output", output);
            }

            result.put("executionTime", execTime);

        } finally {
            Files.deleteIfExists(sourceFile);
            Files.deleteIfExists(exeFile);
        }

        return result;
    }

    private String extractJavaClassName(String code) {
        String[] lines = code.split("\n");
        for (String line : lines) {
            if (line.trim().startsWith("public class ")) {
                String[] parts = line.trim().split("\\s+");
                if (parts.length >= 3) {
                    return parts[2].replace("{", "").trim();
                }
            }
        }
        return null;
    }

    private String readStream(InputStream stream) throws IOException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
            return sb.toString().trim();
        }
    }
}
