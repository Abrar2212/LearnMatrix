package com.learnmatrix.battle.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaderboardEntryDTO {
    private Integer rank;
    private Long userId;
    private String username;
    private String fullName;
    private String avatar;
    private Integer score;
    private Integer totalXp;
    private Integer totalBattles;
    private Integer wins;
    private Integer losses;
    private Integer draws;
    private Double winRate;
}
