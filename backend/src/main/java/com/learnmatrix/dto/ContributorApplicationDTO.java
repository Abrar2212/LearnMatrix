package com.learnmatrix.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContributorApplicationDTO {

    private Long id;
    private Long userId;
    private String username;
    private String fullName;
    private String profilePictureUrl;
    private String motivation;
    private String experience;
    private String portfolio;
    private String githubProfile;
    private String status;
    private String adminNotes;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;
}
