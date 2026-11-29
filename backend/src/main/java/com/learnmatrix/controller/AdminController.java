package com.learnmatrix.controller;

import com.learnmatrix.dto.AdminProblemDTO;
import com.learnmatrix.dto.ContributorApplicationDTO;
import com.learnmatrix.entity.ContributorApplication;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import com.learnmatrix.service.ContributorApplicationService;
import com.learnmatrix.service.ContributorProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ContributorApplicationService applicationService;
    private final ContributorProblemService problemService;
    private final com.learnmatrix.service.ProfileService profileService;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    /** Spring runs this before every endpoint in this controller: only ADMIN users (role_id 3, same check as ProfileService) get through. */
    @ModelAttribute
    void requireAdmin(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
        if (token == null || !jwtTokenProvider.validateToken(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        boolean isAdmin = userRepository.findByUsername(jwtTokenProvider.getUsernameFromToken(token))
                .map(user -> user.getRoles().stream().anyMatch(role -> role.getRoleId() == 3))
                .orElse(false);
        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ContributorApplicationDTO>> getAllApplications() {
        List<ContributorApplicationDTO> applications = applicationService.getAllApplicationsDTO();
        return ResponseEntity.ok(applications);
    }

    @GetMapping("/applications/pending")
    public ResponseEntity<List<ContributorApplicationDTO>> getPendingApplications() {
        List<ContributorApplicationDTO> applications = applicationService.getPendingApplicationsDTO();
        return ResponseEntity.ok(applications);
    }

    @PostMapping("/applications/{applicationId}/approve")
    public ResponseEntity<?> approveApplication(
            @PathVariable Long applicationId,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("notes") : null;
        ContributorApplication approved = applicationService.approveApplication(applicationId, notes);
        return ResponseEntity.ok(approved);
    }

    @PostMapping("/applications/{applicationId}/reject")
    public ResponseEntity<?> rejectApplication(
            @PathVariable Long applicationId,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("notes") : null;
        ContributorApplication rejected = applicationService.rejectApplication(applicationId, notes);
        return ResponseEntity.ok(rejected);
    }

    @GetMapping("/problems")
    public ResponseEntity<List<AdminProblemDTO>> getAllProblems() {
        List<AdminProblemDTO> problems = problemService.getAllProblemsForAdmin();
        return ResponseEntity.ok(problems);
    }

    @GetMapping("/problems/pending")
    public ResponseEntity<List<AdminProblemDTO>> getPendingProblems() {
        List<AdminProblemDTO> problems = problemService.getPendingProblemsForAdmin();
        return ResponseEntity.ok(problems);
    }

    @PostMapping("/problems/{problemId}/approve")
    public ResponseEntity<?> approveProblem(
            @PathVariable Long problemId,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("notes") : null;
        Problem approved = problemService.approveProblem(problemId, notes);
        return ResponseEntity.ok(approved);
    }

    @PostMapping("/problems/{problemId}/reject")
    public ResponseEntity<?> rejectProblem(
            @PathVariable Long problemId,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("notes") : null;
        Problem rejected = problemService.rejectProblem(problemId, notes);
        return ResponseEntity.ok(rejected);
    }

    @DeleteMapping("/problems/{problemId}")
    public ResponseEntity<?> deleteProblem(@PathVariable Long problemId) {
        problemService.deleteProblem(problemId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/contributors")
    public ResponseEntity<List<com.learnmatrix.dto.ProfileDTO>> getAllContributors() {
        return ResponseEntity.ok(profileService.getAllContributors());
    }

    @PostMapping("/contributors/{userId}/revoke")
    public ResponseEntity<?> revokeContributor(@PathVariable Long userId) {
        profileService.revokeContributorStatus(userId);
        return ResponseEntity.ok().build();
    }
}
