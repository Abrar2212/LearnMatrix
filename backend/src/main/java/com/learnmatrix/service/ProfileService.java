package com.learnmatrix.service;

import com.learnmatrix.dto.ProfileDTO;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.onlinejudge.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;

    @Transactional(readOnly = true)
    public ProfileDTO getProfileById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToProfileDTO(user);
    }

    @Transactional(readOnly = true)
    public ProfileDTO getProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToProfileDTO(user);
    }

    @Transactional
    public ProfileDTO updateProfile(Long userId, ProfileDTO.ProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Update user fields
        if (request.getFirstName() != null || request.getLastName() != null) {
            String firstName = request.getFirstName() != null ? request.getFirstName() : "";
            String lastName = request.getLastName() != null ? request.getLastName() : "";
            user.setFullName((firstName + " " + lastName).trim());
        }
        if (request.getTitle() != null)
            user.setTitle(request.getTitle());
        if (request.getBio() != null)
            user.setBio(request.getBio());
        if (request.getLocation() != null)
            user.setLocation(request.getLocation());
        if (request.getCompany() != null)
            user.setCompany(request.getCompany());
        if (request.getWebsite() != null)
            user.setWebsite(request.getWebsite());
        if (request.getPhone() != null)
            user.setPhone(request.getPhone());
        if (request.getGithub() != null)
            user.setGithub(request.getGithub());
        if (request.getLinkedin() != null)
            user.setLinkedin(request.getLinkedin());
        if (request.getTwitter() != null)
            user.setTwitter(request.getTwitter());
        if (request.getSkills() != null) {
            user.setSkills(String.join(",", request.getSkills()));
        }

        userRepository.save(user);
        return mapToProfileDTO(user);
    }

    @Transactional
    public String updateAvatar(Long userId, String avatarUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setProfilePictureUrl(avatarUrl);
        userRepository.save(user);
        return avatarUrl;
    }

    @Transactional
    public String updateCoverPhoto(Long userId, String coverUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setCoverPhotoUrl(coverUrl);
        userRepository.save(user);
        return coverUrl;
    }

    private ProfileDTO mapToProfileDTO(User user) {
        String[] nameParts = user.getFullName() != null ? user.getFullName().split(" ", 2) : new String[] { "" };
        String firstName = nameParts.length > 0 ? nameParts[0] : "";
        String lastName = nameParts.length > 1 ? nameParts[1] : "";

        List<String> skillsList = Collections.emptyList();
        if (user.getSkills() != null && !user.getSkills().isEmpty()) {
            skillsList = Arrays.stream(user.getSkills().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        }

        // Get real submission statistics
        Long userId = user.getUserId();
        long totalSubmissions = submissionRepository.countByUserUserId(userId);
        long acceptedSubmissions = submissionRepository.countByUserUserIdAndStatus(userId, "ACCEPTED");
        long problemsSolved = submissionRepository.countDistinctProblemsSolvedByUser(userId);
        double acceptanceRate = totalSubmissions > 0 ? (double) acceptedSubmissions / totalSubmissions * 100 : 0.0;

        return ProfileDTO.builder()
                .id(user.getUserId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(firstName)
                .lastName(lastName)
                .title(user.getTitle())
                .bio(user.getBio())
                .avatar(user.getProfilePictureUrl())
                .coverPhoto(user.getCoverPhotoUrl())
                .location(user.getLocation())
                .company(user.getCompany())
                .website(user.getWebsite())
                .phone(user.getPhone())
                .github(user.getGithub())
                .linkedin(user.getLinkedin())
                .twitter(user.getTwitter())
                .skills(skillsList)
                .joinedDate(user.getCreatedAt())
                .isPublic(true)
                .isContributor(user.getIsContributor() != null ? user.getIsContributor() : false)
                .isAdmin(user.getRoles() != null && user.getRoles().stream()
                        .anyMatch(role -> role.getRoleId() == 3))
                .stats(ProfileDTO.ProfileStats.builder()
                        .problemsSolved((int) problemsSolved)
                        .totalSubmissions((int) totalSubmissions)
                        .acceptanceRate(Math.round(acceptanceRate * 10.0) / 10.0)
                        .contestRating(user.getTotalXp() != null ? user.getTotalXp() : 0)
                        .build())
                .build();
    }
}
