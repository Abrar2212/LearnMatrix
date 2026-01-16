package com.learnmatrix.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnmatrix.dto.AdminProblemDTO;
import com.learnmatrix.dto.ContributorProblemDTO;
import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.entity.Problem.ProblemStatus;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContributorProblemService {

    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;

    @Transactional
    public ContributorProblemDTO createProblem(Long userId, ContributorProblemDTO dto) {
        log.info("Creating problem for user: {}", userId);

        // Verify user exists and is a contributor
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(user.getIsContributor())) {
            log.error("User {} is not a contributor. isContributor = {}", userId, user.getIsContributor());
            throw new RuntimeException("User is not a contributor");
        }
        log.info("User {} is a contributor. Authorized to create problem.", userId);

        // Check if slug already exists
        if (problemRepository.existsBySlug(dto.getSlug())) {
            throw new RuntimeException("Problem with this slug already exists");
        }

        // Create problem entity
        Problem problem = new Problem();
        problem.setCreatedBy(userId);
        problem.setTitle(dto.getTitle());
        problem.setSlug(dto.getSlug());
        problem.setDifficulty(dto.getDifficulty());
        problem.setDescription(dto.getDescription());
        problem.setInputFormat(dto.getInputFormat());
        problem.setOutputFormat(dto.getOutputFormat());
        problem.setConstraints(dto.getConstraints());
        problem.setSampleInput(dto.getSampleInput());
        problem.setSampleOutput(dto.getSampleOutput());
        problem.setExplanation(dto.getExplanation());
        problem.setHints(dto.getHints());
        problem.setSolution(dto.getSolution());
        problem.setStatus(ProblemStatus.PENDING);
        problem.setIsActive(true);

        // Save problem
        problem = problemRepository.save(problem);

        log.info("Problem created successfully with ID: {}", problem.getProblemId());

        // Notify Admins
        List<User> admins = userRepository.findByIsAdminTrue();
        for (User admin : admins) {
            notificationService.createNotification(
                    admin.getUserId(),
                    userId,
                    com.learnmatrix.entity.Notification.NotificationType.CONTRIB_PROB,
                    "PROBLEM",
                    problem.getProblemId(),
                    user.getFullName() + " submitted a new problem: " + problem.getTitle());
        }

        return convertToDTO(problem);
    }

    @Transactional(readOnly = true)
    public List<ContributorProblemDTO> getUserProblems(Long userId) {
        log.info("Fetching problems for user: {}", userId);
        List<Problem> problems = problemRepository.findByCreatedByOrderByCreatedAtDesc(userId);
        return problems.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AdminProblemDTO> getAllProblemsForAdmin() {
        log.info("Fetching all problems for admin");
        List<Problem> problems = problemRepository.findAll();
        return problems.stream()
                .map(this::convertToAdminDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AdminProblemDTO> getPendingProblemsForAdmin() {
        log.info("Fetching pending problems for admin");
        List<Problem> problems = problemRepository.findByStatusOrderByCreatedAtDesc(ProblemStatus.PENDING);
        return problems.stream()
                .map(this::convertToAdminDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Problem> getAllProblems() {
        log.info("Fetching all problems for admin");
        return problemRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Problem> getPendingProblems() {
        log.info("Fetching pending problems for admin");
        return problemRepository.findByStatusOrderByCreatedAtDesc(ProblemStatus.PENDING);
    }

    @Transactional
    public Problem approveProblem(Long problemId, String notes) {
        log.info("Approving problem: {}", problemId);

        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        problem.setStatus(ProblemStatus.APPROVED);
        problem.setApprovedAt(LocalDateTime.now());

        problem = problemRepository.save(problem);

        // Notify Creator
        notificationService.createNotification(
                problem.getCreatedBy(),
                problem.getCreatedBy(),
                com.learnmatrix.entity.Notification.NotificationType.PROB_APPROVED,
                "PROBLEM",
                problem.getProblemId(),
                "Your problem \"" + problem.getTitle() + "\" has been approved!");

        return problem;
    }

    @Transactional
    public Problem rejectProblem(Long problemId, String reason) {
        log.info("Rejecting problem: {}", problemId);

        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        problem.setStatus(ProblemStatus.REJECTED);
        problem.setRejectionReason(reason);

        problem = problemRepository.save(problem);

        // Notify Creator
        notificationService.createNotification(
                problem.getCreatedBy(),
                problem.getCreatedBy(),
                com.learnmatrix.entity.Notification.NotificationType.PROB_REJECTED,
                "PROBLEM",
                problem.getProblemId(),
                "Your problem \"" + problem.getTitle() + "\" has been rejected.");

        return problem;
    }

    @Transactional
    public void deleteProblem(Long problemId) {
        log.info("Deleting problem: {}", problemId);
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        // Clean up related data if necessary (e.g., test cases, submissions)
        // For now, assuming cascade delete or manual cleanup isn't strictly enforced by
        // DB constraints yet
        // A safer approach might be to soft delete by setting isActive=false
        problemRepository.delete(problem);
    }

    private ContributorProblemDTO convertToDTO(Problem problem) {
        ContributorProblemDTO dto = new ContributorProblemDTO();
        dto.setId(problem.getProblemId());
        dto.setTitle(problem.getTitle());
        dto.setSlug(problem.getSlug());
        dto.setDifficulty(problem.getDifficulty());
        dto.setDescription(problem.getDescription());
        dto.setInputFormat(problem.getInputFormat());
        dto.setOutputFormat(problem.getOutputFormat());
        dto.setConstraints(problem.getConstraints());
        dto.setSampleInput(problem.getSampleInput());
        dto.setSampleOutput(problem.getSampleOutput());
        dto.setExplanation(problem.getExplanation());
        dto.setHints(problem.getHints());
        dto.setSolution(problem.getSolution());
        dto.setStatus(problem.getStatus().name());
        dto.setRejectionReason(problem.getRejectionReason());

        if (problem.getCreatedAt() != null) {
            dto.setCreatedAt(problem.getCreatedAt().toString());
        }
        if (problem.getUpdatedAt() != null) {
            dto.setUpdatedAt(problem.getUpdatedAt().toString());
        }
        if (problem.getApprovedAt() != null) {
            dto.setApprovedAt(problem.getApprovedAt().toString());
        }

        dto.setTags(new ArrayList<>());
        dto.setTestCases(new ArrayList<>());

        return dto;
    }

    private AdminProblemDTO convertToAdminDTO(Problem problem) {
        AdminProblemDTO dto = new AdminProblemDTO();
        dto.setProblemId(problem.getProblemId());
        dto.setCreatedBy(problem.getCreatedBy());
        dto.setTitle(problem.getTitle());
        dto.setSlug(problem.getSlug());
        dto.setDifficulty(problem.getDifficulty());
        dto.setDescription(problem.getDescription());
        dto.setInputFormat(problem.getInputFormat());
        dto.setOutputFormat(problem.getOutputFormat());
        dto.setConstraints(problem.getConstraints());
        dto.setSampleInput(problem.getSampleInput());
        dto.setSampleOutput(problem.getSampleOutput());
        dto.setExplanation(problem.getExplanation());
        dto.setHints(problem.getHints());
        dto.setStatus(problem.getStatus().name());
        dto.setRejectionReason(problem.getRejectionReason());
        dto.setCreatedAt(problem.getCreatedAt());
        dto.setApprovedAt(problem.getApprovedAt());

        // Fetch creator info
        if (problem.getCreatedBy() != null) {
            userRepository.findById(problem.getCreatedBy()).ifPresent(user -> {
                dto.setCreatorUsername(user.getUsername());
                dto.setCreatorFullName(user.getFullName());
                dto.setCreatorProfilePictureUrl(user.getProfilePictureUrl());
            });
        }

        return dto;
    }
}
