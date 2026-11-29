package com.learnmatrix.battle.repository;

import com.learnmatrix.battle.entity.Battle;
import com.learnmatrix.battle.entity.Battle.BattleStatus;
import com.learnmatrix.battle.entity.Battle.BattleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

@Repository
public interface BattleRepository extends JpaRepository<Battle, Long> {

    List<Battle> findByChallenger_UserIdOrOpponent_UserIdOrderByCreatedAtDesc(Long challengerId, Long opponentId);

    List<Battle> findByChallenger_UserIdAndStatusOrOpponent_UserIdAndStatus(
            Long challengerId, BattleStatus status1, Long opponentId, BattleStatus status2);

    @Query("SELECT b FROM Battle b WHERE (b.challenger.userId = :userId OR b.opponent.userId = :userId) " +
            "AND b.status = :status ORDER BY b.createdAt DESC")
    List<Battle> findUserBattlesByStatus(@Param("userId") Long userId, @Param("status") BattleStatus status);

    /** Completed battles involving any of these users, as [challengerId, opponentId, winnerId, battleType]. */
    @Query("SELECT c.userId, o.userId, w.userId, b.battleType FROM Battle b JOIN b.challenger c " +
            "LEFT JOIN b.opponent o LEFT JOIN b.winner w " +
            "WHERE b.status = 'COMPLETED' AND (c.userId IN :userIds OR o.userId IN :userIds)")
    List<Object[]> findCompletedBattleSides(@Param("userIds") Collection<Long> userIds);

    /** Completed battle score deltas for reconciling user scores, as [challengerId, opponentId, challengerDelta, opponentDelta]. */
    @Query("SELECT c.userId, o.userId, b.challengerScoreChange, b.opponentScoreChange " +
            "FROM Battle b JOIN b.challenger c LEFT JOIN b.opponent o " +
            "WHERE b.status = 'COMPLETED'")
    List<Object[]> findCompletedBattleScoreDeltas();

    record Results(int total, int wins, int losses, int draws) {
        public static final Results NONE = new Results(0, 0, 0, 0);
    }

    default Results countResultsByUser(Long userId) {
        return countResultsByUsers(List.of(userId)).getOrDefault(userId, Results.NONE);
    }

    /**
     * Battle totals for many users in one query (one query per stat per user made the leaderboard take seconds).
     * A SELF battle is a win when solved and a loss when not; a battle without a winner is otherwise a draw.
     * Users with no completed battles are missing from the map.
     */
    default Map<Long, Results> countResultsByUsers(Collection<Long> userIds) {
        if (userIds.isEmpty()) return Map.of();
        Map<Long, int[]> counts = new HashMap<>();
        for (Object[] row : findCompletedBattleSides(userIds)) {
            Long challenger = (Long) row[0], opponent = (Long) row[1], winner = (Long) row[2];
            boolean self = row[3] == BattleType.SELF;
            for (Long user : new HashSet<>(Arrays.asList(challenger, opponent))) {
                if (user == null || !userIds.contains(user)) continue;
                int[] c = counts.computeIfAbsent(user, k -> new int[4]);
                c[0]++;
                if (user.equals(winner)) c[1]++;
                else if (self ? winner == null && user.equals(challenger) : winner != null) c[2]++;
                if (!self && winner == null) c[3]++;
            }
        }
        Map<Long, Results> results = new HashMap<>();
        counts.forEach((user, c) -> results.put(user, new Results(c[0], c[1], c[2], c[3])));
        return results;
    }
}
