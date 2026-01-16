package com.learnmatrix.service;

import com.learnmatrix.dto.ContributorApplicationDTO;
import com.learnmatrix.entity.ContributorApplication;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.ContributorApplicationRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContributorApplicationService {

    private final ContributorApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public ContributorApplicationDTO submitApplication(Long userId, ContributorApplicationDTO dto) {
        log.info("Submitting contributor application for user: {}", userId);

        // Verify user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if user is already a contributor
        if (Boolean.TRUE.equals(user.getIsContributor())) {
            throw new RuntimeException("User is already a contributor");
        }

        // Check if there's already a pending application
        if (applicationRepository.existsByUserIdAndStatus(userId, ContributorApplication.ApplicationStatus.PENDING)) {
            throw new RuntimeException("You already have a pending application");
        }

        // Create application
        ContributorApplication application = new ContributorApplication();
        application.setUserId(userId);
        application.setMotivation(dto.getMotivation());
        application.setExperience(dto.getExperience());
        application.setPortfolioUrl(dto.getPortfolio());
        application.setGithubProfile(dto.getGithubProfile());
        application.setStatus(ContributorApplication.ApplicationStatus.PENDING);

        application = applicationRepository.save(application);
        log.info("Application submitted successfully with ID: {}", application.getId());

        // Notify Admins
        List<User> admins = userRepository.findByIsAdminTrue();
        for (User admin : admins) {
            notificationService.createNotification(
                    admin.getUserId(),
                    userId,
                    com.learnmatrix.entity.Notification.NotificationType.CONTRIB_APP,
                    "APPLICATION",
                    application.getId(),
                    user.getFullName() + " applied to be a contributor");
        }

        return convertToDTO(application);
    }

    @Transactional(readOnly = true)
    public List<ContributorApplicationDTO> getUserApplications(Long userId) {
        log.info("Fetching applications for user: {}", userId);
        List<ContributorApplication> applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ContributorApplication> getAllApplications() {
        log.info("Fetching all applications for admin");
        return applicationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<ContributorApplicationDTO> getAllApplicationsDTO() {
        log.info("Fetching all applications as DTOs for admin");
        return applicationRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ContributorApplication> getPendingApplications() {
        log.info("Fetching pending applications for admin");
        return applicationRepository.findByStatusOrderByCreatedAtDesc(ContributorApplication.ApplicationStatus.PENDING);
    }

    @Transactional(readOnly = true)
    public List<ContributorApplicationDTO> getPendingApplicationsDTO() {
        log.info("Fetching pending applications as DTOs for admin");
        return applicationRepository.findByStatusOrderByCreatedAtDesc(ContributorApplication.ApplicationStatus.PENDING)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ContributorApplication approveApplication(Long applicationId, String notes) {
        log.info("Approving application: {}", applicationId);

        ContributorApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        User user = userRepository.findById(application.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Update application status
        application.setStatus(ContributorApplication.ApplicationStatus.APPROVED);
        application.setReviewedAt(LocalDateTime.now());
        if (notes != null && !notes.isEmpty()) {
            application.setAdminNotes(notes);
        }
        applicationRepository.save(application);

        // Grant contributor access to user
        user.setIsContributor(true);
        userRepository.save(user);

        // Notify User
        notificationService.createNotification(
                user.getUserId(),
                user.getUserId(), // System/Self notification
                com.learnmatrix.entity.Notification.NotificationType.APP_APPROVED,
                "APPLICATION",
                application.getId(),
                "Your contributor application has been approved!");

        log.info("User {} granted contributor access", user.getUserId());
        return application;
    }

    @Transactional
    public ContributorApplication rejectApplication(Long applicationId, String notes) {
        log.info("Rejecting application: {}", applicationId);

        ContributorApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        User user = userRepository.findById(application.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        application.setStatus(ContributorApplication.ApplicationStatus.REJECTED);
        application.setReviewedAt(LocalDateTime.now());
        application.setAdminNotes(notes);

        application = applicationRepository.save(application);

        // Notify User
        notificationService.createNotification(
                user.getUserId(),
                user.getUserId(),
                com.learnmatrix.entity.Notification.NotificationType.APP_REJECTED,
                "APPLICATION",
                application.getId(),
                "Your contributor application has been rejected.");

        return application;
    }

    private ContributorApplicationDTO convertToDTO(ContributorApplication application) {
        ContributorApplicationDTO dto = new ContributorApplicationDTO();
        dto.setId(application.getId());
        dto.setUserId(application.getUserId());
        dto.setMotivation(application.getMotivation());
        dto.setExperience(application.getExperience());
        dto.setPortfolio(application.getPortfolioUrl());
        dto.setGithubProfile(application.getGithubProfile());
        dto.setStatus(application.getStatus().name());
        dto.setAdminNotes(application.getAdminNotes());

        // Fetch user info
        if (application.getUserId() != null) {
            userRepository.findById(application.getUserId()).ifPresent(user -> {
                dto.setUsername(user.getUsername());
                dto.setFullName(user.getFullName());
                dto.setProfilePictureUrl(user.getProfilePictureUrl());
            });
        }

        if (application.getCreatedAt() != null) {
            dto.setCreatedAt(application.getCreatedAt().toString());
        }
        if (application.getReviewedAt() != null) {
            dto.setReviewedAt(application.getReviewedAt().toString());
        }

        return dto;
    }
}
