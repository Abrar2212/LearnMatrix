package com.learnmatrix.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContributorProblemDTO {

    private Long id;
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
    private List<String> tags;
    private String solution;
    private List<TestCaseDTO> testCases;
    private String status;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime approvedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TestCaseDTO {
        private String input;
        private String expectedOutput;
        private Boolean isHidden;
    }
}
