package com.learnmatrix.battle.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BattleSubmissionDTO {
    private Long battleSubmissionId;
    private Long battleId;
    private Long userId;
    private String username;
    private Long problemId;
    private Integer languageId;
    private String status;
    private Double score;
    private Integer executionTime;
    private Integer memoryUsed;
    private Integer testCasesPassed;
    private Integer totalTestCases;
    private LocalDateTime submittedAt;
}
