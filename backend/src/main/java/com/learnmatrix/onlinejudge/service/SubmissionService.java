package com.learnmatrix.onlinejudge.service;

import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.entity.ProgrammingLanguage;
import com.learnmatrix.onlinejudge.entity.Submission;
import com.learnmatrix.onlinejudge.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final SubmissionRepository submissionRepository;

    @Transactional
    public Submission createSubmission(User user, Problem problem, ProgrammingLanguage language,
            String sourceCode, String status, Integer executionTime,
            Integer memoryUsed, Integer testCasesPassed, Integer totalTestCases,
            Double score, String errorMessage, String compileOutput) {
        Submission submission = new Submission();
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguage(language);
        submission.setSourceCode(sourceCode);
        submission.setStatus(status);
        submission.setExecutionTime(executionTime);
        submission.setMemoryUsed(memoryUsed);
        submission.setTestCasesPassed(testCasesPassed);
        submission.setTotalTestCases(totalTestCases);
        submission.setScore(score);
        submission.setErrorMessage(errorMessage);
        submission.setCompileOutput(compileOutput);

        return submissionRepository.save(submission);
    }

    public Page<Submission> getUserSubmissions(Long userId, Pageable pageable) {
        return submissionRepository.findByUserUserIdOrderBySubmittedAtDesc(userId, pageable);
    }

    public Page<Submission> getUserSubmissionsForProblem(Long userId, Long problemId, Pageable pageable) {
        return submissionRepository.findByUserUserIdAndProblemProblemIdOrderBySubmittedAtDesc(
                userId, problemId, pageable);
    }
}
