package com.learnmatrix.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileDTO {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String title;
    private String bio;
    private String avatar;
    private String coverPhoto;
    private String location;
    private String company;
    private String website;
    private String phone;
    private String github;
    private String linkedin;
    private String facebook;
    private String twitter;
    private List<String> skills;
    private String gender;
    private LocalDateTime joinedDate;
    private Boolean isPublic;
    private Boolean isContributor;
    private Boolean isAdmin;
    private ProfileStats stats;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileStats {
        private Integer problemsSolved;
        private Integer totalSubmissions;
        private Double acceptanceRate;
        private Integer contestRating;
        private Integer score;
        private Integer totalXp;
        private Integer rank;
        private Integer totalBattles;
        private Integer battleWins;
        private Integer battleLosses;
        private Integer battleDraws;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileUpdateRequest {
        private String username;
        private String firstName;
        private String lastName;
        private String title;
        private String bio;
        private String location;
        private String company;
        private String website;
        private String phone;
        private String github;
        private String linkedin;
        private String facebook;
        private String twitter;
        private List<String> skills;
        private String gender;
        private Boolean isPublic;
    }
}
