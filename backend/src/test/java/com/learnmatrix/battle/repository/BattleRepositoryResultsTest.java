package com.learnmatrix.battle.repository;

import com.learnmatrix.battle.repository.BattleRepository.Results;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static com.learnmatrix.battle.entity.Battle.BattleType.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BattleRepositoryResultsTest {

    @Test
    void tallyMatchesTheOldPerStatQueries() {
        BattleRepository repo = mock(BattleRepository.class);
        when(repo.countResultsByUsers(any())).thenCallRealMethod();
        when(repo.countResultsByUser(any())).thenCallRealMethod();
        when(repo.findCompletedBattleSides(any())).thenReturn(List.of(
                new Object[] {1L, 2L, 1L, FRIEND},     // 1 beats 2
                new Object[] {1L, 2L, null, RANDOM},   // draw
                new Object[] {3L, null, null, SELF},   // 3 failed a self battle: loss, not a draw
                new Object[] {3L, null, 3L, SELF},     // 3 solved a self battle: win
                new Object[] {2L, 4L, 4L, FRIEND}));   // 4 wasn't asked for, so only 2's loss counts

        Map<Long, Results> results = repo.countResultsByUsers(List.of(1L, 2L, 3L));

        assertEquals(new Results(2, 1, 0, 1), results.get(1L));
        assertEquals(new Results(3, 0, 2, 1), results.get(2L));
        assertEquals(new Results(2, 1, 1, 0), results.get(3L));
        assertFalse(results.containsKey(4L));
        assertEquals(Map.of(), repo.countResultsByUsers(List.of()));
    }
}
