package com.learnmatrix.onlinejudge.service;

import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class CodeExecutionServiceTest {

    private final CodeExecutionService local = new CodeExecutionService("", "", true);

    @Test
    void refusesToRunWhenNothingIsConfigured() {
        Map<String, Object> r = new CodeExecutionService("", "", false).executeCode("print(1)", "python3", "");
        assertEquals("ERROR", r.get("status"));
    }

    @Test
    void runsJavaWithTheDefaultSolutionClass() {
        String code = "import java.util.*;\npublic class Solution {\n  public static void main(String[] a) {\n"
                + "    Scanner sc = new Scanner(System.in);\n    System.out.println(sc.nextInt() * 2);\n  }\n}\n";
        Map<String, Object> r = local.executeCode(code, "java", "21");
        assertEquals("SUCCESS", r.get("status"), String.valueOf(r.get("errorMessage")));
        assertEquals("42", r.get("output"));
    }

    @Test
    void infiniteLoopHitsTheTimeLimit() {
        String code = "public class Solution { public static void main(String[] a) { while (true) {} } }";
        Map<String, Object> r = assertTimeoutPreemptively(Duration.ofSeconds(40),
                () -> local.executeCode(code, "java", ""));
        assertEquals("TIME_LIMIT_EXCEEDED", r.get("status"));
    }

    @Test
    void compileErrorsDoNotLeakServerPaths() {
        Map<String, Object> r = local.executeCode("public class Solution { oops }", "java", "");
        assertEquals("COMPILATION_ERROR", r.get("status"));
        String msg = (String) r.get("errorMessage");
        assertTrue(msg.startsWith("Solution.java:"), msg);
    }

    @Test
    void wrapsNonMainPublicClassForJudge0() {
        String wrapped = CodeExecutionService.toJudge0Java("public final class Solution { public static void main(String[] a) {} }");
        assertFalse(wrapped.contains("public final class Solution"));
        assertTrue(wrapped.contains("class Main { public static void main(String[] args) throws Exception { Solution.main(args); } }"));
        String alreadyMain = "public class Main { public static void main(String[] a) {} }";
        assertEquals(alreadyMain, CodeExecutionService.toJudge0Java(alreadyMain));
    }
}
