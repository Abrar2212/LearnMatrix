package com.learnmatrix.controller;

import com.learnmatrix.dto.ContributorApplicationDTO;
import com.learnmatrix.dto.ContributorProblemDTO;
import com.learnmatrix.service.ContributorApplicationService;
import com.learnmatrix.service.ContributorProblemService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile/{userId}/contributor")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class ContributorController {

    private final ContributorProblemService contributorProblemService;
    private final ContributorApplicationService applicationService;

    @PostMapping("/problems")
    public ResponseEntity<?> createProblem(
            @PathVariable Long userId,
            @RequestBody ContributorProblemDTO problemDTO) {
        try {
            log.info("Received request to create problem for user: {}", userId);
            ContributorProblemDTO created = contributorProblemService.createProblem(userId, problemDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (RuntimeException e) {
            log.error("Error creating problem", e);
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error creating problem", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while creating the problem"));
        }
    }

    @GetMapping("/problems")
    public ResponseEntity<List<ContributorProblemDTO>> getUserProblems(@PathVariable Long userId) {
        try {
            log.info("Fetching problems for user: {}", userId);
            List<ContributorProblemDTO> problems = contributorProblemService.getUserProblems(userId);
            return ResponseEntity.ok(problems);
        } catch (Exception e) {
            log.error("Error fetching user problems", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @PostMapping("/application")
    public ResponseEntity<?> submitApplication(
            @PathVariable Long userId,
            @RequestBody ContributorApplicationDTO applicationDTO) {
        try {
            log.info("Received contributor application from user: {}", userId);
            ContributorApplicationDTO created = applicationService.submitApplication(userId, applicationDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (RuntimeException e) {
            log.error("Error submitting application", e);
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error submitting application", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while submitting the application"));
        }
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ContributorApplicationDTO>> getUserApplications(@PathVariable Long userId) {
        try {
            log.info("Fetching applications for user: {}", userId);
            List<ContributorApplicationDTO> applications = applicationService.getUserApplications(userId);
            return ResponseEntity.ok(applications);
        } catch (Exception e) {
            log.error("Error fetching user applications", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}
