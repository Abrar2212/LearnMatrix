package com.learnmatrix.onlinejudge.controller;

import com.learnmatrix.dto.ApiResponse;
import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.entity.ProgrammingLanguage;
import com.learnmatrix.onlinejudge.entity.TestCase;
import com.learnmatrix.onlinejudge.entity.Submission;
import com.learnmatrix.onlinejudge.repository.ProgrammingLanguageRepository;
import com.learnmatrix.onlinejudge.repository.TestCaseRepository;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import com.learnmatrix.onlinejudge.service.CodeExecutionService;
import com.learnmatrix.onlinejudge.service.SubmissionService;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/online-judge/submissions")
@RequiredArgsConstructor
@Slf4j
public class SubmissionController {

    private final CodeExecutionService codeExecutionService;
    private final TestCaseRepository testCaseRepository;
    private final ProgrammingLanguageRepository languageRepository;
    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final SubmissionService submissionService;
    private final JwtTokenProvider jwtTokenProvider;

    /** The signed-in user from the Bearer token, or null. Never trust a userId sent by the client. */
    private User currentUser(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7);
        if (!jwtTokenProvider.validateToken(token)) {
            return null;
        }
        return userRepository.findByUsername(jwtTokenProvider.getUsernameFromToken(token)).orElse(null);
    }

    private static ResponseEntity<Map<String, Object>> signInRequired() {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "ERROR");
        result.put("message", "Please sign in to run code");
        result.put("errorMessage", "Please sign in to run code");
        return ResponseEntity.status(401).body(result);
    }

    @PostMapping("/run")
    public ResponseEntity<Map<String, Object>> runCode(@RequestBody Map<String, Object> request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (currentUser(authHeader) == null) {
            return signInRequired();
        }
        try {
            String code = (String) request.get("sourceCode");
            Integer languageId = ((Number) request.get("languageId")).intValue();
            Long problemId = ((Number) request.get("problemId")).longValue();
            String customInput = (String) request.get("input");

            // Get language code from language ID
            ProgrammingLanguage language = languageRepository.findById(languageId)
                    .orElseThrow(() -> new RuntimeException("Language not found"));
            String languageCode = language.getLanguageCode();

            log.info("Running code for problem {} with language {}", problemId, languageCode);

            Map<String, Object> result = new HashMap<>();

            // If custom input provided, just run with that
            if (customInput != null && !customInput.isEmpty()) {
                Map<String, Object> execResult = codeExecutionService.executeCode(code, languageCode, customInput);
                result.putAll(execResult);
                result.put("submissionId", 0);
                result.put("testCasesPassed", 0);
                result.put("totalTestCases", 0);
                result.put("score", 0.0);
                result.put("memoryUsed", 2048);
                return ResponseEntity.ok(result);
            }

            // Otherwise run against first 3 test cases (sample test cases)
            List<TestCase> allTestCases = testCaseRepository.findByProblemProblemIdOrderByTestCaseOrderAsc(problemId);
            List<TestCase> testCases = allTestCases.size() > 3 ? allTestCases.subList(0, 3) : allTestCases;

            if (testCases.isEmpty()) {
                result.put("status", "ERROR");
                result.put("errorMessage", "No test cases found for this problem");
                return ResponseEntity.ok(result);
            }

            int passed = 0;
            long totalTime = 0;
            String firstOutput = "";
            String firstError = "";
            boolean allSuccess = true;
            List<Map<String, Object>> testResults = new ArrayList<>();

            for (int i = 0; i < testCases.size(); i++) {
                TestCase testCase = testCases.get(i);
                Map<String, Object> execResult = codeExecutionService.executeCode(code, languageCode,
                        testCase.getInput());

                String status = (String) execResult.get("status");
                String output = (String) execResult.get("output");

                if (i == 0) {
                    firstOutput = output != null ? output : "";
                    firstError = (String) execResult.get("errorMessage");
                }

                boolean testPassed = "SUCCESS".equals(status) &&
                        output != null &&
                        output.trim().equals(testCase.getExpectedOutput().trim());

                if (testPassed)
                    passed++;
                else
                    allSuccess = false;

                totalTime += ((Number) execResult.getOrDefault("executionTime", 0)).longValue();

                Map<String, Object> testResult = new HashMap<>();
                testResult.put("testCaseNumber", i + 1);
                testResult.put("passed", testPassed);
                testResult.put("input", testCase.getInput());
                testResult.put("expectedOutput", testCase.getExpectedOutput());
                testResult.put("actualOutput", output);
                testResult.put("status", status);
                testResults.add(testResult);

                // Log test case details
                log.info("Test Case {} - Status: {}", i + 1, status);
                log.info("  Input: {}", testCase.getInput());
                log.info("  Expected Output: {}", testCase.getExpectedOutput());
                log.info("  Actual Output: [{}]", output != null ? output : "(null)");
                log.info("  Output Length: {} chars", output != null ? output.length() : 0);
                log.info("  Result: {}", testPassed ? "✓ PASSED" : "✗ FAILED");

                // If there's a compilation error or runtime error on first test, stop
                if (i == 0 && !"SUCCESS".equals(status)) {
                    break;
                }
            }

            result.put("submissionId", 0);
            result.put("status", allSuccess && passed == testCases.size() ? "SUCCESS"
                    : passed > 0 ? "PARTIAL" : firstError != null ? "ERROR" : "WRONG_ANSWER");
            result.put("executionTime", totalTime / testCases.size());
            result.put("memoryUsed", 2048);
            result.put("testCasesPassed", passed);
            result.put("totalTestCases", testCases.size());
            result.put("score", (double) passed / testCases.size() * 100);
            result.put("output", firstOutput);
            result.put("testResults", testResults);

            if (firstError != null && passed == 0) {
                result.put("errorMessage", firstError);
            }

            // Log detailed output
            log.info("========== CODE RUN RESULTS ==========");
            log.info("Problem ID: {}", problemId);
            log.info("Language: {}", languageCode);
            log.info("Test Cases Passed: {}/{}", passed, testCases.size());
            log.info("Score: {}", result.get("score"));
            log.info("Execution Time: {} ms", result.get("executionTime"));
            log.info("Output: {}", firstOutput);
            testResults.forEach(tr -> {
                Boolean isTestPassed = (Boolean) tr.get("passed");
                log.info("Test Case {}: {} - Expected: '{}' | Got: '{}'",
                        tr.get("testCaseNumber"),
                        isTestPassed ? "PASSED" : "FAILED",
                        tr.get("expectedOutput"),
                        tr.get("actualOutput"));
            });
            log.info("=====================================");

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error running code", e);
            Map<String, Object> result = new HashMap<>();
            result.put("status", "ERROR");
            result.put("errorMessage", "Error executing code: " + e.getMessage());
            return ResponseEntity.ok(result);
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitCode(
            @RequestBody Map<String, Object> request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        User user = currentUser(authHeader);
        if (user == null) {
            return signInRequired();
        }
        try {
            String code = (String) request.get("sourceCode");
            Integer languageId = ((Number) request.get("languageId")).intValue();
            Long problemId = ((Number) request.get("problemId")).longValue();

            // Get language and problem
            ProgrammingLanguage language = languageRepository.findById(languageId)
                    .orElseThrow(() -> new RuntimeException("Language not found"));
            Problem problem = problemRepository.findById(problemId)
                    .orElseThrow(() -> new RuntimeException("Problem not found"));
            String languageCode = language.getLanguageCode();

            log.info("Submitting code for problem {} with language {}", problemId, languageCode);

            List<TestCase> testCases = testCaseRepository.findByProblemProblemIdOrderByTestCaseOrderAsc(problemId);

            if (testCases.isEmpty()) {
                Map<String, Object> result = new HashMap<>();
                result.put("status", "ERROR");
                result.put("errorMessage", "No test cases found for this problem");
                return ResponseEntity.ok(result);
            }

            int passed = 0;
            long totalTime = 0;
            boolean allSuccess = true;
            String firstError = null;
            int testCaseNumber = 0;
            List<Map<String, Object>> testOutputs = new ArrayList<>();

            for (TestCase testCase : testCases) {
                testCaseNumber++;
                Map<String, Object> execResult = codeExecutionService.executeCode(code, languageCode,
                        testCase.getInput());

                String status = (String) execResult.get("status");
                String output = (String) execResult.get("output");

                if (firstError == null && !"SUCCESS".equals(status)) {
                    firstError = (String) execResult.get("errorMessage");
                }

                boolean testPassed = "SUCCESS".equals(status) &&
                        output != null &&
                        output.trim().equals(testCase.getExpectedOutput().trim());

                if (testPassed)
                    passed++;
                else
                    allSuccess = false;

                totalTime += ((Number) execResult.getOrDefault("executionTime", 0)).longValue();

                // Collect test output details
                Map<String, Object> testOutput = new HashMap<>();
                testOutput.put("testCaseNumber", testCaseNumber);
                testOutput.put("input", testCase.getInput());
                testOutput.put("expectedOutput", testCase.getExpectedOutput());
                testOutput.put("actualOutput", output);
                testOutput.put("status", status);
                testOutput.put("passed", testPassed);
                testOutputs.add(testOutput);

                // Log test case details
                log.info("Test Case {} - Status: {}", testCaseNumber, status);
                log.info("  Input: {}", testCase.getInput());
                log.info("  Expected Output: {}", testCase.getExpectedOutput());
                log.info("  Actual Output: [{}]", output != null ? output : "(null)");
                log.info("  Output Length: {} chars", output != null ? output.length() : 0);
                log.info("  Result: {}", testPassed ? "✓ PASSED" : "✗ FAILED");

                // If compilation error, stop
                if ("COMPILATION_ERROR".equals(status))
                    break;
            }

            Map<String, Object> result = new HashMap<>();
            result.put("submissionId", System.currentTimeMillis());

            if (passed == testCases.size() && allSuccess) {
                result.put("status", "ACCEPTED");
            } else if (firstError != null && passed == 0) {
                result.put("status", "ERROR");
                result.put("errorMessage", firstError);
            } else {
                result.put("status", "WRONG_ANSWER");
            }

            result.put("executionTime", totalTime / testCases.size());
            result.put("memoryUsed", 2048);
            result.put("testCasesPassed", passed);
            result.put("totalTestCases", testCases.size());
            result.put("score", (double) passed / testCases.size() * 100);
            result.put("testOutputs", testOutputs);

            // Save submission to database
            String finalStatus = (String) result.get("status");
            Integer avgExecutionTime = ((Number) result.get("executionTime")).intValue();
            Integer memory = ((Number) result.get("memoryUsed")).intValue();
            Double score = (Double) result.get("score");

            Submission submission = submissionService.createSubmission(
                    user, problem, language, code, finalStatus,
                    avgExecutionTime, memory, passed, testCases.size(),
                    score, firstError, null);

            result.put("submissionId", submission.getSubmissionId());

            // Log submission results
            log.info("========== CODE SUBMISSION RESULTS ==========");
            log.info("Problem ID: {}", problemId);
            log.info("Language: {}", languageCode);
            log.info("Submission Status: {}", result.get("status"));
            log.info("Test Cases Passed: {}/{}", passed, testCases.size());
            log.info("Score: {}", result.get("score"));
            log.info("Execution Time: {} ms", result.get("executionTime"));
            if (firstError != null) {
                log.info("Error: {}", firstError);
            }
            testOutputs.forEach(to -> {
                log.info("Test Case {}: {} - Expected: [{}] Got: [{}]",
                        to.get("testCaseNumber"),
                        (Boolean) to.get("passed") ? "✓ PASSED" : "✗ FAILED",
                        to.get("expectedOutput"),
                        to.get("actualOutput"));
            });
            log.info("===========================================");

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error submitting code", e);
            Map<String, Object> result = new HashMap<>();
            result.put("status", "ERROR");
            result.put("errorMessage", "Error executing code: " + e.getMessage());
            return ResponseEntity.ok(result);
        }
    }

    @GetMapping("/user")
    public ResponseEntity<ApiResponse<Object>> getUserSubmissions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        try {
            User user = currentUser(authHeader);
            if (user == null) {
                return ResponseEntity.ok(ApiResponse.success("Submissions retrieved", Map.of(
                        "content", new Object[0],
                        "totalElements", 0,
                        "totalPages", 0,
                        "size", size,
                        "number", page)));
            }

            Page<Submission> submissions = submissionService.getUserSubmissions(
                    user.getUserId(), PageRequest.of(page, size));

            List<Map<String, Object>> submissionList = submissions.getContent().stream()
                    .map(sub -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("submissionId", sub.getSubmissionId());
                        map.put("problemTitle", sub.getProblem().getTitle());
                        map.put("problemSlug", sub.getProblem().getSlug());
                        map.put("languageName", sub.getLanguage().getLanguageName());
                        map.put("status", sub.getStatus());
                        map.put("executionTime", sub.getExecutionTime());
                        map.put("memoryUsed", sub.getMemoryUsed());
                        map.put("testCasesPassed", sub.getTestCasesPassed());
                        map.put("totalTestCases", sub.getTotalTestCases());
                        map.put("score", sub.getScore());
                        map.put("submittedAt", sub.getSubmittedAt().toString());
                        map.put("sourceCode", sub.getSourceCode());
                        return map;
                    })
                    .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("content", submissionList);
            response.put("totalElements", submissions.getTotalElements());
            response.put("totalPages", submissions.getTotalPages());
            response.put("size", size);
            response.put("number", page);

            return ResponseEntity.ok(ApiResponse.success("Submissions retrieved", response));
        } catch (Exception e) {
            log.error("Error fetching user submissions", e);
            return ResponseEntity.ok(ApiResponse.success("Submissions retrieved", Map.of(
                    "content", new Object[0],
                    "totalElements", 0,
                    "totalPages", 0,
                    "size", size,
                    "number", page)));
        }
    }
}
