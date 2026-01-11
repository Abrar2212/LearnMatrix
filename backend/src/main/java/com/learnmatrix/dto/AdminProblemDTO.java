package com.learnmatrix.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AdminProblemDTO {
    private Long problemId;
    private Long createdBy;
    private String creatorUsername;
    private String creatorFullName;
    private String creatorProfilePictureUrl;
    private String title;
    private String slug;
    private String difficulty;
    private String description;
    private String inputFormat;
    private String outputFormat;
    private String constraints;
    private String sampleInput;
    private String sampleOutput;
    private String explanation;
    private String hints;
    private String status;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime approvedAt;
}
