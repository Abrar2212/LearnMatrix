package com.learnmatrix.battle.repository;

import com.learnmatrix.battle.entity.BattleSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BattleSubmissionRepository extends JpaRepository<BattleSubmission, Long> {

    List<BattleSubmission> findByBattle_BattleIdOrderBySubmittedAtDesc(Long battleId);

    Optional<BattleSubmission> findFirstByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(Long battleId,
            Long userId);

    List<BattleSubmission> findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(Long battleId, Long userId);

    List<BattleSubmission> findByUser_UserIdOrderBySubmittedAtDesc(Long userId);
}
