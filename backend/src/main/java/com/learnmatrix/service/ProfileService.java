package com.learnmatrix.service;

import com.learnmatrix.battle.repository.BattleRepository;
import com.learnmatrix.dto.ProfileDTO;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.onlinejudge.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProfileService {

    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final BattleRepository battleRepository;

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

        System.out.println("=== UPDATE PROFILE DEBUG ===");
        System.out.println("User ID: " + userId);
        System.out.println("Current username: " + user.getUsername());
        System.out.println("Requested username: " + request.getUsername());

        // Update username if provided and different from current
        if (request.getUsername() != null && !request.getUsername().equals(user.getUsername())) {
            System.out.println("Username is different, checking availability...");
            // Check if username is already taken by another user
            if (userRepository.existsByUsername(request.getUsername())) {
                System.out.println("Username already taken!");
                throw new RuntimeException("Username already taken");
            }
            System.out.println("Username available, updating from '" + user.getUsername() + "' to '"
                    + request.getUsername() + "'");
            user.setUsername(request.getUsername());
        } else {
            System.out.println("Username not changed (null or same as current)");
        }

        // Update user fields
        if (request.getFirstName() != null || request.getLastName() != null) {
            String firstName = request.getFirstName() != null ? request.getFirstName() : "";
            String lastName = request.getLastName() != null ? request.getLastName() : "";
            user.setFullName((firstName + " " + lastName).trim());
        }
        if (request.getBio() != null)
            user.setBio(request.getBio());
        if (request.getPhone() != null)
            user.setPhone(request.getPhone());
        if (request.getGithub() != null)
            user.setGithub(request.getGithub());
        if (request.getLinkedin() != null)
            user.setLinkedin(request.getLinkedin());
        if (request.getFacebook() != null)
            user.setFacebook(request.getFacebook());
        if (request.getTwitter() != null)
            user.setTwitter(request.getTwitter());
        if (request.getSkills() != null) {
            user.setSkills(String.join(",", request.getSkills()));
        }
        if (request.getGender() != null) {
            System.out.println("Updating gender to: " + request.getGender());
            user.setGender(request.getGender());
            System.out.println("Gender after set: " + user.getGender());
        }

        User savedUser = userRepository.save(user);
        System.out.println("User saved with username: " + savedUser.getUsername());
        System.out.println("=== END UPDATE DEBUG ===");

        return mapToProfileDTO(savedUser);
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

    @Transactional
    public void revokeContributorStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (Boolean.TRUE.equals(user.getIsContributor())) {
            log.info("Revoking contributor status for user {}", userId);
            user.setIsContributor(false);
            // Remove contributor role (Role ID 2) if present
            if (user.getRoles() != null) {
                user.getRoles().removeIf(role -> role.getRoleId() == 2);
            }
            userRepository.save(user);
            log.info("Contributor status revoked and saved for user {}", userId);
        } else {
            log.warn("User {} is not a contributor, skipping revocation", userId);
        }
    }

    @Transactional(readOnly = true)
    public List<ProfileDTO> getAllContributors() {
        return userRepository.findByIsContributorTrue().stream()
                .map(this::mapToProfileDTO)
                .collect(Collectors.toList());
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

        int userScore = user.getScore() != null ? user.getScore() : 0;
        int totalXp = user.getTotalXp() != null ? user.getTotalXp() : 0;
        Long rankLong = userRepository.findUserRankByScore(userScore);
        int rank = rankLong != null && rankLong > 0 ? rankLong.intValue() : 1;
        Long totalBattlesLong = battleRepository.countCompletedBattlesByUser(userId);
        Long battleWinsLong = battleRepository.countWinsByUser(userId);
        Long battleLossesLong = battleRepository.countLossesByUser(userId);
        Long battleDrawsLong = battleRepository.countDrawsByUser(userId);
        int totalBattles = totalBattlesLong != null ? totalBattlesLong.intValue() : 0;
        int battleWins = battleWinsLong != null ? battleWinsLong.intValue() : 0;
        int battleLosses = battleLossesLong != null ? battleLossesLong.intValue() : 0;
        int battleDraws = battleDrawsLong != null ? battleDrawsLong.intValue() : 0;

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
                .facebook(user.getFacebook())
                .twitter(user.getTwitter())
                .skills(skillsList)
                .gender(user.getGender())
                .joinedDate(user.getCreatedAt())
                .isPublic(true)
                .isContributor(user.getIsContributor() != null ? user.getIsContributor() : false)
                .isAdmin(user.getRoles() != null && user.getRoles().stream()
                        .anyMatch(role -> role.getRoleId() == 3))
                .stats(ProfileDTO.ProfileStats.builder()
                        .problemsSolved((int) problemsSolved)
                        .totalSubmissions((int) totalSubmissions)
                        .acceptanceRate(Math.round(acceptanceRate * 10.0) / 10.0)
                        .contestRating(userScore)
                        .score(userScore)
                        .totalXp(totalXp)
                        .rank(rank)
                        .totalBattles(totalBattles)
                        .battleWins(battleWins)
                        .battleLosses(battleLosses)
                        .battleDraws(battleDraws)
                        .build())
                .build();
    }
}
