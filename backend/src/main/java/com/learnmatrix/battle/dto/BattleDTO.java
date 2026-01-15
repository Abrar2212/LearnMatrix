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
    private Long opponentId;
    private String opponentUsername;
    private Long problemId;
    private String problemTitle;
    private String problemSlug;
    private BattleType battleType;
    private BattleStatus status;
    private Integer timeLimit;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Long winnerId;
    private String winnerUsername;
    private Integer challengerXpEarned;
    private Integer opponentXpEarned;
    private LocalDateTime createdAt;
    private Boolean challengerInArena;
    private Boolean opponentInArena;
}
