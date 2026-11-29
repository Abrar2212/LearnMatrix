package com.learnmatrix.battle.dto;

import com.learnmatrix.battle.entity.Battle.BattleStatus;
import com.learnmatrix.battle.entity.Battle.BattleType;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BattleDTO {
    private Long battleId;
    private Long challengerId;
    private String challengerUsername;
    private Integer challengerCurrentScore;
    private Long opponentId;
    private String opponentUsername;
    private Integer opponentCurrentScore;
    private Long problemId;
    private String problemTitle;
    private String problemSlug;
    private String problemDifficulty;
    private BattleType battleType;
    private BattleStatus status;
    private Integer timeLimit;
    // Time left by the server's clock, so the browser's time zone and clock don't matter
    private Long remainingSeconds;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Long winnerId;
    private String winnerUsername;
    private Integer challengerXpEarned;
    private Integer opponentXpEarned;
    private Integer challengerScoreChange;
    private Integer opponentScoreChange;
    private Integer challengerSubmissionCount;
    private Integer opponentSubmissionCount;
    private Double challengerBestScore;
    private Double opponentBestScore;
    private Integer challengerTestsPassed;
    private Integer opponentTestsPassed;
    private Integer totalTestCases;
    private Integer challengerExecutionTime;
    private Integer opponentExecutionTime;
    private Integer challengerMemoryUsed;
    private Integer opponentMemoryUsed;
    private String winReason;
    private LocalDateTime createdAt;
    private Boolean challengerInArena;
    private Boolean opponentInArena;
}
