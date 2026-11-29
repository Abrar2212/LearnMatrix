package com.learnmatrix.battle.entity;

import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "code_battles")
@Data
public class Battle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "battle_id")
    private Long battleId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "challenger_id", nullable = false)
    private User challenger;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "opponent_id")
    private User opponent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Enumerated(EnumType.STRING)
    @Column(name = "battle_type", nullable = false)
    private BattleType battleType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private BattleStatus status = BattleStatus.PENDING;

    @Column(name = "time_limit")
    private Integer timeLimit; // in minutes

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id")
    private User winner;

    @Column(name = "challenger_xp_earned")
    private Integer challengerXpEarned = 0;

    @Column(name = "opponent_xp_earned")
    private Integer opponentXpEarned = 0;

    @Column(name = "challenger_score_change")
    private Integer challengerScoreChange = 0;

    @Column(name = "opponent_score_change")
    private Integer opponentScoreChange = 0;

    @Column(name = "challenger_submission_count")
    private Integer challengerSubmissionCount = 0;

    @Column(name = "opponent_submission_count")
    private Integer opponentSubmissionCount = 0;

    @Column(name = "challenger_best_score")
    private Double challengerBestScore = 0.0;

    @Column(name = "opponent_best_score")
    private Double opponentBestScore = 0.0;

    @Column(name = "challenger_tests_passed")
    private Integer challengerTestsPassed = 0;

    @Column(name = "opponent_tests_passed")
    private Integer opponentTestsPassed = 0;

    @Column(name = "total_test_cases")
    private Integer totalTestCases = 0;

    @Column(name = "challenger_execution_time")
    private Integer challengerExecutionTime;

    @Column(name = "opponent_execution_time")
    private Integer opponentExecutionTime;

    @Column(name = "challenger_memory_used")
    private Integer challengerMemoryUsed;

    @Column(name = "opponent_memory_used")
    private Integer opponentMemoryUsed;

    @Column(name = "win_reason", length = 255)
    private String winReason;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "challenger_in_arena")
    private Boolean challengerInArena = false;

    @Column(name = "opponent_in_arena")
    private Boolean opponentInArena = false;

    public enum BattleType {
        SELF, FRIEND, RANDOM
    }

    public enum BattleStatus {
        PENDING, ACTIVE, COMPLETED, CANCELLED
    }
}
