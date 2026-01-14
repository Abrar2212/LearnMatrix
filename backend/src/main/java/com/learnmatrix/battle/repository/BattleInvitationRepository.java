package com.learnmatrix.battle.repository;

import com.learnmatrix.battle.entity.BattleInvitation;
import com.learnmatrix.battle.entity.BattleInvitation.InvitationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BattleInvitationRepository extends JpaRepository<BattleInvitation, Long> {

    List<BattleInvitation> findByInvitee_UserIdAndStatusOrderByCreatedAtDesc(Long inviteeId, InvitationStatus status);

    List<BattleInvitation> findByInviter_UserIdOrderByCreatedAtDesc(Long inviterId);
}
