package com.learnmatrix.battle.dto;

import com.learnmatrix.battle.entity.Battle.BattleType;
import lombok.Data;

@Data
public class CreateBattleRequest {
    private Long problemId;
    private BattleType battleType;
    private Integer timeLimit; // in minutes
    private Long opponentId; // optional, only for FRIEND type
}
