package com.learnmatrix.battle.repository;

import com.learnmatrix.battle.entity.Battle;
import com.learnmatrix.battle.entity.Battle.BattleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BattleRepository extends JpaRepository<Battle, Long> {

    List<Battle> findByChallenger_UserIdOrOpponent_UserIdOrderByCreatedAtDesc(Long challengerId, Long opponentId);

    List<Battle> findByChallenger_UserIdAndStatusOrOpponent_UserIdAndStatus(
            Long challengerId, BattleStatus status1, Long opponentId, BattleStatus status2);

    @Query("SELECT b FROM Battle b WHERE (b.challenger.userId = :userId OR b.opponent.userId = :userId) " +
            "AND b.status = :status ORDER BY b.createdAt DESC")
    List<Battle> findUserBattlesByStatus(@Param("userId") Long userId, @Param("status") BattleStatus status);

    @Query("SELECT COUNT(b) FROM Battle b WHERE (b.challenger.userId = :userId OR b.opponent.userId = :userId) " +
            "AND b.status = 'COMPLETED'")
    Long countCompletedBattlesByUser(@Param("userId") Long userId);

    @Query("SELECT COUNT(b) FROM Battle b WHERE b.status = 'COMPLETED' AND b.winner.userId = :userId")
    Long countWinsByUser(@Param("userId") Long userId);

    @Query("SELECT COUNT(b) FROM Battle b WHERE b.status = 'COMPLETED' AND (" +
            "(b.battleType <> 'SELF' AND b.winner IS NOT NULL AND b.winner.userId <> :userId AND (b.challenger.userId = :userId OR b.opponent.userId = :userId)) OR " +
            "(b.battleType = 'SELF' AND b.winner IS NULL AND b.challenger.userId = :userId))")
    Long countLossesByUser(@Param("userId") Long userId);

    @Query("SELECT COUNT(b) FROM Battle b WHERE b.status = 'COMPLETED' AND b.battleType <> 'SELF' " +
            "AND b.winner IS NULL AND (b.challenger.userId = :userId OR b.opponent.userId = :userId)")
    Long countDrawsByUser(@Param("userId") Long userId);
}
