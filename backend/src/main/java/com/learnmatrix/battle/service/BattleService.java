package com.learnmatrix.battle.service;

import com.learnmatrix.battle.dto.*;
import com.learnmatrix.battle.entity.Battle;
import com.learnmatrix.battle.entity.Battle.BattleStatus;
import com.learnmatrix.battle.entity.Battle.BattleType;
import com.learnmatrix.battle.entity.BattleSubmission;
import com.learnmatrix.battle.repository.BattleRepository;
import com.learnmatrix.battle.repository.BattleSubmissionRepository;
import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BattleService {

    private final BattleRepository battleRepository;
    private final BattleSubmissionRepository battleSubmissionRepository;
    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;

    @Transactional
    public BattleDTO createBattle(CreateBattleRequest request, Long userId) {
        User challenger = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Problem problem = problemRepository.findById(request.getProblemId())
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        Battle battle = new Battle();
        battle.setChallenger(challenger);
        battle.setProblem(problem);
        battle.setBattleType(request.getBattleType());
        battle.setTimeLimit(request.getTimeLimit());

        if (request.getBattleType() == BattleType.FRIEND && request.getOpponentId() != null) {
            User opponent = userRepository.findById(request.getOpponentId())
                    .orElseThrow(() -> new RuntimeException("Opponent not found"));
            battle.setOpponent(opponent);
            battle.setStatus(BattleStatus.PENDING);
        } else if (request.getBattleType() == BattleType.SELF) {
            battle.setStatus(BattleStatus.ACTIVE);
            battle.setStartTime(LocalDateTime.now());
        }

        battle = battleRepository.save(battle);
        return convertToDTO(battle);
    }

    @Transactional
    public BattleDTO startBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        if (battle.getStatus() != BattleStatus.PENDING && battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle cannot be started");
        }

        battle.setStatus(BattleStatus.ACTIVE);
        battle.setStartTime(LocalDateTime.now());
        battle = battleRepository.save(battle);

        return convertToDTO(battle);
    }

    @Transactional
    public BattleDTO endBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        // If already completed, just return the battle DTO
        if (battle.getStatus() == BattleStatus.COMPLETED) {
            System.out.println("Battle " + battleId + " is already COMPLETED");
            return convertToDTO(battle);
        }

        if (battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle is not active, current status: " + battle.getStatus());
        }

        System.out.println("Ending battle " + battleId + ", setting status to COMPLETED");
        battle.setStatus(BattleStatus.COMPLETED);
        battle.setEndTime(LocalDateTime.now());

        // Calculate XP and determine winner
        calculateBattleResults(battle);

        battle = battleRepository.save(battle);
        System.out.println("Battle " + battleId + " saved with status: " + battle.getStatus());
        return convertToDTO(battle);
    }

    private void calculateBattleResults(Battle battle) {
        BattleSubmission challengerSubmission = battleSubmissionRepository
                .findFirstByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                        battle.getBattleId(), battle.getChallenger().getUserId())
                .orElse(null);

        if (battle.getBattleType() == BattleType.SELF) {
            // Check if submission status is "Accepted" or "ACCEPTED" (case-insensitive)
            boolean isAccepted = challengerSubmission != null &&
                    challengerSubmission.getStatus() != null &&
                    challengerSubmission.getStatus().equalsIgnoreCase("Accepted");

            if (isAccepted) {
                int xpEarned = calculateXP(battle, challengerSubmission);
                battle.setChallengerXpEarned(xpEarned);
                battle.setWinner(battle.getChallenger());

                // Update user XP
                User challenger = battle.getChallenger();
                challenger.setTotalXp(challenger.getTotalXp() + xpEarned);
                userRepository.save(challenger);
            } else {
                battle.setChallengerXpEarned(-10); // Penalty for failure
                User challenger = battle.getChallenger();
                challenger.setTotalXp(Math.max(0, challenger.getTotalXp() - 10));
                userRepository.save(challenger);
            }
        } else if (battle.getBattleType() == BattleType.FRIEND && battle.getOpponent() != null) {
            BattleSubmission opponentSubmission = battleSubmissionRepository
                    .findFirstByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                            battle.getBattleId(), battle.getOpponent().getUserId())
                    .orElse(null);

            int challengerXP = 0;
            int opponentXP = 0;

            // Check status case-insensitively
            boolean challengerAccepted = challengerSubmission != null &&
                    challengerSubmission.getStatus() != null &&
                    challengerSubmission.getStatus().equalsIgnoreCase("Accepted");

            boolean opponentAccepted = opponentSubmission != null &&
                    opponentSubmission.getStatus() != null &&
                    opponentSubmission.getStatus().equalsIgnoreCase("Accepted");

            if (challengerAccepted) {
                challengerXP = calculateXP(battle, challengerSubmission);
            }

            if (opponentAccepted) {
                opponentXP = calculateXP(battle, opponentSubmission);
            }

            battle.setChallengerXpEarned(challengerXP);
            battle.setOpponentXpEarned(opponentXP);

            if (challengerXP > opponentXP) {
                battle.setWinner(battle.getChallenger());
            } else if (opponentXP > challengerXP) {
                battle.setWinner(battle.getOpponent());
            }

            // Update user XPs
            User challenger = battle.getChallenger();
            challenger.setTotalXp(challenger.getTotalXp() + challengerXP);
            userRepository.save(challenger);

            User opponent = battle.getOpponent();
            opponent.setTotalXp(opponent.getTotalXp() + opponentXP);
            userRepository.save(opponent);
        }
    }

    private int calculateXP(Battle battle, BattleSubmission submission) {
        int baseXP = 50; // Base XP for solving the problem

        // Time bonus: 2 XP per minute saved
        if (battle.getStartTime() != null && submission.getSubmittedAt() != null) {
            long minutesUsed = Duration.between(battle.getStartTime(), submission.getSubmittedAt()).toMinutes();
            long minutesSaved = battle.getTimeLimit() - minutesUsed;
            if (minutesSaved > 0) {
                baseXP += (int) (minutesSaved * 2);
            }
        }

        // Score bonus
        if (submission.getScore() != null) {
            baseXP += submission.getScore().intValue();
        }

        return Math.max(baseXP, 10); // Minimum 10 XP
    }

    public BattleDTO getBattle(Long battleId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));
        return convertToDTO(battle);
    }

    public List<BattleDTO> getUserBattles(Long userId) {
        List<Battle> battles = battleRepository.findByChallenger_UserIdOrOpponent_UserIdOrderByCreatedAtDesc(userId,
                userId);
        return battles.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<BattleDTO> getActiveBattles(Long userId) {
        List<Battle> battles = battleRepository.findUserBattlesByStatus(userId, BattleStatus.ACTIVE);
        return battles.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public BattleSubmissionDTO submitBattleCode(SubmitBattleCodeRequest request, Long userId) {
        Battle battle = battleRepository.findById(request.getBattleId())
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Problem problem = problemRepository.findById(request.getProblemId())
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        BattleSubmission submission = new BattleSubmission();
        submission.setBattle(battle);
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguageId(request.getLanguageId());
        submission.setSourceCode(request.getSourceCode());

        // Set status and result from online judge submission
        submission.setStatus(request.getStatus() != null ? request.getStatus() : "Pending");
        submission.setScore(request.getScore());
        submission.setTestCasesPassed(request.getTestCasesPassed());
        submission.setTotalTestCases(request.getTotalTestCases());
        submission.setExecutionTime(request.getExecutionTime());
        submission.setMemoryUsed(request.getMemoryUsed());

        submission = battleSubmissionRepository.save(submission);
        return convertToSubmissionDTO(submission);
    }

    public List<BattleSubmissionDTO> getBattleSubmissions(Long battleId) {
        List<BattleSubmission> submissions = battleSubmissionRepository
                .findByBattle_BattleIdOrderBySubmittedAtDesc(battleId);
        return submissions.stream().map(this::convertToSubmissionDTO).collect(Collectors.toList());
    }

    private BattleDTO convertToDTO(Battle battle) {
        BattleDTO dto = new BattleDTO();
        dto.setBattleId(battle.getBattleId());
        dto.setChallengerId(battle.getChallenger().getUserId());
        dto.setChallengerUsername(battle.getChallenger().getUsername());

        if (battle.getOpponent() != null) {
            dto.setOpponentId(battle.getOpponent().getUserId());
            dto.setOpponentUsername(battle.getOpponent().getUsername());
        }

        dto.setProblemId(battle.getProblem().getProblemId());
        dto.setProblemTitle(battle.getProblem().getTitle());
        dto.setProblemSlug(battle.getProblem().getSlug());
        dto.setBattleType(battle.getBattleType());
        dto.setStatus(battle.getStatus());
        dto.setTimeLimit(battle.getTimeLimit());
        dto.setStartTime(battle.getStartTime());
        dto.setEndTime(battle.getEndTime());

        if (battle.getWinner() != null) {
            dto.setWinnerId(battle.getWinner().getUserId());
            dto.setWinnerUsername(battle.getWinner().getUsername());
        }

        dto.setChallengerXpEarned(battle.getChallengerXpEarned());
        dto.setOpponentXpEarned(battle.getOpponentXpEarned());
        dto.setCreatedAt(battle.getCreatedAt());

        return dto;
    }

    private BattleSubmissionDTO convertToSubmissionDTO(BattleSubmission submission) {
        BattleSubmissionDTO dto = new BattleSubmissionDTO();
        dto.setBattleSubmissionId(submission.getBattleSubmissionId());
        dto.setBattleId(submission.getBattle().getBattleId());
        dto.setUserId(submission.getUser().getUserId());
        dto.setUsername(submission.getUser().getUsername());
        dto.setProblemId(submission.getProblem().getProblemId());
        dto.setLanguageId(submission.getLanguageId());
        dto.setStatus(submission.getStatus());
        dto.setScore(submission.getScore());
        dto.setExecutionTime(submission.getExecutionTime());
        dto.setMemoryUsed(submission.getMemoryUsed());
        dto.setTestCasesPassed(submission.getTestCasesPassed());
        dto.setTotalTestCases(submission.getTotalTestCases());
        dto.setSubmittedAt(submission.getSubmittedAt());
        return dto;
    }
}
