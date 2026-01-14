package com.learnmatrix.battle.dto;

import lombok.Data;

@Data
public class SubmitBattleCodeRequest {
    private Long battleId;
    private Long problemId;
    private Integer languageId;
    private String sourceCode;

    // Result from online judge submission
    private String status;
    private Double score;
    private Integer testCasesPassed;
    private Integer totalTestCases;
    private Integer executionTime;
    private Integer memoryUsed;
}
