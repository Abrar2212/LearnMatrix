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
import com.learnmatrix.service.NotificationService;
import com.learnmatrix.entity.Notification;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BattleService {

    private final BattleRepository battleRepository;
    private final BattleSubmissionRepository battleSubmissionRepository;
    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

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
        // Create notification for opponent when inviting for a friend battle
        if (request.getBattleType() == BattleType.FRIEND && request.getOpponentId() != null) {
            String message = String.format("%s invited you to a battle on problem: %s",
                    challenger.getUsername(), problem.getTitle());
            notificationService.createNotification(
                    battle.getOpponent().getUserId(),
                    challenger.getUserId(),
                    Notification.NotificationType.BATTLE_INVITE,
                    "BATTLE",
                    battle.getBattleId(),
                    message);
        }
        return convertToDTO(battle);
    }

    @Transactional
    public BattleDTO acceptBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        if (battle.getOpponent() == null || !battle.getOpponent().getUserId().equals(userId)) {
            throw new RuntimeException("Only the opponent can accept this battle");
        }

        if (battle.getStatus() != BattleStatus.PENDING) {
            throw new RuntimeException("Battle is not in a pending state");
        }

        battle.setStatus(BattleStatus.ACTIVE);
        battle.setStartTime(LocalDateTime.now());
        battle = battleRepository.save(battle);

        // Notify challenger that opponent accepted
        String message = String.format("%s accepted your battle invitation for problem: %s",
                battle.getOpponent().getUsername(), battle.getProblem().getTitle());
        notificationService.createNotification(
                battle.getChallenger().getUserId(),
                battle.getOpponent().getUserId(),
                Notification.NotificationType.BATTLE_ACCEPTED,
                "BATTLE",
                battle.getBattleId(),
                message);

        return convertToDTO(battle);
    }

    @Transactional
    public BattleDTO joinArena(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        Long challengerId = battle.getChallenger().getUserId();
        Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

        if (!challengerId.equals(userId) && (opponentId == null || !opponentId.equals(userId))) {
            throw new RuntimeException("You are not a participant in this battle");
        }

        if (battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle is not active");
        }

        // Mark the player as joined in the arena
        if (challengerId.equals(userId)) {
            battle.setChallengerInArena(true);
        } else if (opponentId != null && opponentId.equals(userId)) {
            battle.setOpponentInArena(true);
        }

        // Start the battle timer when BOTH players have joined
        if (battle.getChallengerInArena() && battle.getOpponentInArena() && battle.getStartTime() == null) {
            battle.setStartTime(LocalDateTime.now());
        }

        battle = battleRepository.save(battle);
        return convertToDTO(battle);
    }

    @Transactional
    public void cancelBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        Long challengerId = battle.getChallenger().getUserId();
        Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

        if (!challengerId.equals(userId) && (opponentId == null || !opponentId.equals(userId))) {
            throw new RuntimeException("Only participants can cancel this battle");
        }

        battle.setStatus(BattleStatus.CANCELLED);
        battleRepository.save(battle);

        // Clean up any related notifications
        notificationService.deleteByEntity("BATTLE", battleId);
    }

    @Transactional
    public BattleDTO surrenderBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        if (battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle is not active");
        }

        Long challengerId = battle.getChallenger().getUserId();
        Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

        if (!challengerId.equals(userId) && (opponentId == null || !opponentId.equals(userId))) {
            throw new RuntimeException("You are not a participant in this battle");
        }

        // Set winner as the other player
        if (challengerId.equals(userId)) {
            battle.setWinner(battle.getOpponent());
            battle.setOpponentXpEarned(100); // Winner gets XP
            battle.setChallengerXpEarned(-30); // Surrenderer loses XP
        } else {
            battle.setWinner(battle.getChallenger());
            battle.setChallengerXpEarned(100);
            battle.setOpponentXpEarned(-30);
        }

        battle.setStatus(BattleStatus.COMPLETED);
        battle.setEndTime(LocalDateTime.now());
        battle = battleRepository.save(battle);

        // Update user XP
        updateUserXP(battle.getChallenger(), battle.getChallengerXpEarned());
        if (battle.getOpponent() != null) {
            updateUserXP(battle.getOpponent(), battle.getOpponentXpEarned());
        }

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
        // Get all submissions for both players
        List<BattleSubmission> challengerSubmissions = battleSubmissionRepository
                .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                        battle.getBattleId(), battle.getChallenger().getUserId());

        BattleSubmission challengerBest = challengerSubmissions.isEmpty() ? null : challengerSubmissions.get(0);
        int challengerSubmissionCount = challengerSubmissions.size();

        if (battle.getBattleType() == BattleType.SELF) {
            // Check if submission status is "Accepted" or "ACCEPTED" (case-insensitive)
            boolean isAccepted = challengerBest != null &&
                    challengerBest.getStatus() != null &&
                    challengerBest.getStatus().equalsIgnoreCase("Accepted");

            if (isAccepted) {
                int xpEarned = calculateXP(battle, challengerBest);
                battle.setChallengerXpEarned(xpEarned);
                battle.setWinner(battle.getChallenger());

                // Update user XP
                updateUserXP(battle.getChallenger(), xpEarned);
            } else {
                // Penalty based on submission count
                int penalty = Math.min(10 + (challengerSubmissionCount * 5), 50);
                battle.setChallengerXpEarned(-penalty);
                updateUserXP(battle.getChallenger(), -penalty);
            }
        } else if (battle.getBattleType() == BattleType.FRIEND && battle.getOpponent() != null) {
            List<BattleSubmission> opponentSubmissions = battleSubmissionRepository
                    .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                            battle.getBattleId(), battle.getOpponent().getUserId());

            BattleSubmission opponentBest = opponentSubmissions.isEmpty() ? null : opponentSubmissions.get(0);
            int opponentSubmissionCount = opponentSubmissions.size();

            // Check status case-insensitively
            boolean challengerAccepted = challengerBest != null &&
                    challengerBest.getStatus() != null &&
                    challengerBest.getStatus().equalsIgnoreCase("Accepted");

            boolean opponentAccepted = opponentBest != null &&
                    opponentBest.getStatus() != null &&
                    opponentBest.getStatus().equalsIgnoreCase("Accepted");

            int challengerXP = 0;
            int opponentXP = 0;

            // Determine winner and award XP
            if (challengerAccepted && opponentAccepted) {
                // Both solved - compare times/scores
                int challengerScore = calculateXP(battle, challengerBest);
                int opponentScore = calculateXP(battle, opponentBest);

                if (challengerScore > opponentScore) {
                    challengerXP = 100; // Winner
                    opponentXP = -30; // Loser
                    battle.setWinner(battle.getChallenger());
                } else if (opponentScore > challengerScore) {
                    challengerXP = -30; // Loser
                    opponentXP = 100; // Winner
                    battle.setWinner(battle.getOpponent());
                } else {
                    // Draw - both get smaller reward
                    challengerXP = 50;
                    opponentXP = 50;
                }
            } else if (challengerAccepted) {
                // Only challenger solved
                challengerXP = 100;
                opponentXP = -30;
                battle.setWinner(battle.getChallenger());
            } else if (opponentAccepted) {
                // Only opponent solved
                challengerXP = -30;
                opponentXP = 100;
                battle.setWinner(battle.getOpponent());
            } else {
                // Neither solved - determine winner based on who did better (fewer submissions
                // = better)
                if (challengerSubmissionCount < opponentSubmissionCount) {
                    // Challenger tried less, wins
                    challengerXP = 100;
                    opponentXP = -30;
                    battle.setWinner(battle.getChallenger());
                } else if (opponentSubmissionCount < challengerSubmissionCount) {
                    // Opponent tried less, wins
                    challengerXP = -30;
                    opponentXP = 100;
                    battle.setWinner(battle.getOpponent());
                } else {
                    // Same number of attempts - check if they have any submissions at all
                    if (challengerSubmissionCount == 0 && opponentSubmissionCount == 0) {
                        // Both did nothing - draw with penalties
                        challengerXP = -30;
                        opponentXP = -30;
                    } else {
                        // Same attempts, compare best scores
                        int challengerScore = challengerBest != null && challengerBest.getScore() != null
                                ? challengerBest.getScore().intValue()
                                : 0;
                        int opponentScore = opponentBest != null && opponentBest.getScore() != null
                                ? opponentBest.getScore().intValue()
                                : 0;

                        if (challengerScore > opponentScore) {
                            challengerXP = 100;
                            opponentXP = -30;
                            battle.setWinner(battle.getChallenger());
                        } else if (opponentScore > challengerScore) {
                            challengerXP = -30;
                            opponentXP = 100;
                            battle.setWinner(battle.getOpponent());
                        } else {
                            // Exactly equal - draw
                            challengerXP = -30;
                            opponentXP = -30;
                        }
                    }
                }
            }

            battle.setChallengerXpEarned(challengerXP);
            battle.setOpponentXpEarned(opponentXP);

            // Update user XPs
            updateUserXP(battle.getChallenger(), challengerXP);
            updateUserXP(battle.getOpponent(), opponentXP);
        }
    }

    private void updateUserXP(User user, int xpChange) {
        user.setTotalXp(Math.max(0, user.getTotalXp() + xpChange));
        userRepository.save(user);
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

        // Auto-determine winner if this submission is 100% accurate
        if ("ACCEPTED".equalsIgnoreCase(request.getStatus()) ||
                (request.getTestCasesPassed() != null && request.getTotalTestCases() != null &&
                        request.getTestCasesPassed().equals(request.getTotalTestCases()))) {

            // Check if battle is still active
            if (battle.getStatus() == BattleStatus.ACTIVE) {
                Long challengerId = battle.getChallenger().getUserId();
                Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

                // Set winner
                battle.setWinner(user);
                battle.setStatus(BattleStatus.COMPLETED);
                battle.setEndTime(LocalDateTime.now());

                // Calculate XP
                if (challengerId.equals(userId)) {
                    battle.setChallengerXpEarned(100); // Winner gets more XP
                    battle.setOpponentXpEarned(-30); // Loser loses XP
                } else {
                    battle.setOpponentXpEarned(100);
                    battle.setChallengerXpEarned(-30);
                }

                battle = battleRepository.save(battle);

                // Update user XP
                updateUserXP(battle.getChallenger(), battle.getChallengerXpEarned());
                if (battle.getOpponent() != null) {
                    updateUserXP(battle.getOpponent(), battle.getOpponentXpEarned());
                }
            }
        }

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
        dto.setChallengerInArena(battle.getChallengerInArena());
        dto.setOpponentInArena(battle.getOpponentInArena());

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
