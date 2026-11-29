package com.learnmatrix.battle.service;

import com.learnmatrix.battle.dto.*;
import com.learnmatrix.battle.entity.Battle;
import com.learnmatrix.battle.entity.Battle.BattleStatus;
import com.learnmatrix.battle.entity.Battle.BattleType;
import com.learnmatrix.battle.entity.BattleSubmission;
import com.learnmatrix.battle.repository.BattleRepository;
import com.learnmatrix.battle.repository.BattleSubmissionRepository;
import com.learnmatrix.entity.Notification;
import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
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
        if (Boolean.TRUE.equals(battle.getChallengerInArena())
                && Boolean.TRUE.equals(battle.getOpponentInArena())
                && battle.getStartTime() == null) {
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

        if (battle.getStatus() == BattleStatus.COMPLETED) {
            return convertToDTO(battle);
        }

        if (battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle is not active");
        }

        Long challengerId = battle.getChallenger().getUserId();
        Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

        if (!challengerId.equals(userId) && (opponentId == null || !opponentId.equals(userId))) {
            throw new RuntimeException("You are not a participant in this battle");
        }

        List<BattleSubmission> challengerSubs = battleSubmissionRepository
                .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(battleId, challengerId);
        BattleSubmission challengerBest = findBestSubmission(challengerSubs);

        List<BattleSubmission> opponentSubs = opponentId != null
                ? battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(battleId, opponentId)
                : List.of();
        BattleSubmission opponentBest = findBestSubmission(opponentSubs);

        populateSubmissionMetrics(battle, challengerSubs, challengerBest, opponentSubs, opponentBest);

        String difficulty = getProblemDifficulty(battle);

        if (battle.getBattleType() == BattleType.SELF || battle.getOpponent() == null) {
            int lossScore = getSelfLossPoints(difficulty);
            battle.setWinner(null);
            battle.setChallengerScoreChange(lossScore);
            battle.setChallengerXpEarned(-20);
            battle.setWinReason("Surrendered solo battle");
            applyScoreAndXp(battle.getChallenger(), lossScore, -20);
        } else {
            int surrenderPenalty = Math.min(getPvpLossPoints(difficulty), -20);
            if (challengerId.equals(userId)) {
                int winScore = getPvpWinPoints(difficulty, isAccepted(opponentBest), opponentSubs.size());
                battle.setWinner(battle.getOpponent());
                battle.setOpponentScoreChange(winScore);
                battle.setChallengerScoreChange(surrenderPenalty);
                battle.setOpponentXpEarned(100);
                battle.setChallengerXpEarned(-30);
                battle.setWinReason(String.format("%s surrendered the battle", battle.getChallenger().getUsername()));
            } else {
                int winScore = getPvpWinPoints(difficulty, isAccepted(challengerBest), challengerSubs.size());
                battle.setWinner(battle.getChallenger());
                battle.setChallengerScoreChange(winScore);
                battle.setOpponentScoreChange(surrenderPenalty);
                battle.setChallengerXpEarned(100);
                battle.setOpponentXpEarned(-30);
                battle.setWinReason(String.format("%s surrendered the battle", battle.getOpponent().getUsername()));
            }

            applyScoreAndXp(battle.getChallenger(), battle.getChallengerScoreChange(), battle.getChallengerXpEarned());
            applyScoreAndXp(battle.getOpponent(), battle.getOpponentScoreChange(), battle.getOpponentXpEarned());
        }

        battle.setStatus(BattleStatus.COMPLETED);
        battle.setEndTime(LocalDateTime.now());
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
        if (battle.getStartTime() == null) {
            battle.setStartTime(LocalDateTime.now());
        }
        battle = battleRepository.save(battle);

        return convertToDTO(battle);
    }

    @Transactional
    public BattleDTO endBattle(Long battleId, Long userId) {
        Battle battle = battleRepository.findById(battleId)
                .orElseThrow(() -> new RuntimeException("Battle not found"));

        // If already completed, just return the battle DTO
        if (battle.getStatus() == BattleStatus.COMPLETED) {
            return convertToDTO(battle);
        }

        if (battle.getStatus() != BattleStatus.ACTIVE) {
            throw new RuntimeException("Battle is not active, current status: " + battle.getStatus());
        }

        boolean isChallenger = battle.getChallenger().getUserId().equals(userId);
        boolean isOpponent = battle.getOpponent() != null && battle.getOpponent().getUserId().equals(userId);
        if (!isChallenger && !isOpponent) {
            throw new RuntimeException("Only a participant can end this battle");
        }
        // A solo battle's owner may stop early; anything else ends only when the server's clock says time is up
        // (players leave a head-to-head battle by surrendering). The browser's clock and time zone are not trusted.
        boolean soloOwner = isChallenger && (battle.getBattleType() == BattleType.SELF || battle.getOpponent() == null);
        Long remaining = remainingSeconds(battle);
        if (!soloOwner && remaining != null && remaining > END_GRACE_SECONDS) {
            return convertToDTO(battle);
        }

        battle.setStatus(BattleStatus.COMPLETED);
        battle.setEndTime(LocalDateTime.now());

        // Calculate score, XP, draw tie-breakers, and determine winner
        calculateBattleResults(battle);

        battle = battleRepository.save(battle);
        return convertToDTO(battle);
    }

    private void calculateBattleResults(Battle battle) {
        List<BattleSubmission> challengerSubmissions = battleSubmissionRepository
                .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                        battle.getBattleId(), battle.getChallenger().getUserId());

        BattleSubmission challengerBest = findBestSubmission(challengerSubmissions);
        int challengerSubmissionCount = challengerSubmissions.size();
        String difficulty = getProblemDifficulty(battle);

        if (battle.getBattleType() == BattleType.SELF || battle.getOpponent() == null) {
            populateSubmissionMetrics(battle, challengerSubmissions, challengerBest, List.of(), null);

            boolean challengerSolved = isAccepted(challengerBest);
            if (challengerSolved) {
                int xpEarned = calculateXP(battle, challengerBest);
                int scoreEarned = getSelfWinPoints(difficulty, challengerSubmissionCount);
                battle.setChallengerXpEarned(xpEarned);
                battle.setChallengerScoreChange(scoreEarned);
                battle.setWinner(battle.getChallenger());
                battle.setWinReason(String.format("Solved problem in %d submission%s",
                        challengerSubmissionCount, challengerSubmissionCount == 1 ? "" : "s"));

                applyScoreAndXp(battle.getChallenger(), scoreEarned, xpEarned);
            } else {
                int xpPenalty = -Math.min(10 + (challengerSubmissionCount * 5), 50);
                int scorePenalty = getSelfLossPoints(difficulty);
                battle.setChallengerXpEarned(xpPenalty);
                battle.setChallengerScoreChange(scorePenalty);
                battle.setWinner(null);
                double bestScore = challengerBest != null ? getEffectiveScore(challengerBest) : 0.0;
                battle.setWinReason(challengerSubmissionCount == 0
                        ? "Not solved: No code submitted"
                        : String.format("Not solved (%d submission%s, best %.0f%%)",
                                challengerSubmissionCount,
                                challengerSubmissionCount == 1 ? "" : "s",
                                bestScore));

                applyScoreAndXp(battle.getChallenger(), scorePenalty, xpPenalty);
            }
            return;
        }

        // Multiplayer (FRIEND / RANDOM) battle result & draw tie-breaker calculation
        List<BattleSubmission> opponentSubmissions = battleSubmissionRepository
                .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                        battle.getBattleId(), battle.getOpponent().getUserId());

        BattleSubmission opponentBest = findBestSubmission(opponentSubmissions);
        int opponentSubmissionCount = opponentSubmissions.size();

        populateSubmissionMetrics(battle, challengerSubmissions, challengerBest, opponentSubmissions, opponentBest);

        boolean challengerAccepted = isAccepted(challengerBest);
        boolean opponentAccepted = isAccepted(opponentBest);

        double challengerScore = challengerBest != null ? getEffectiveScore(challengerBest) : 0.0;
        double opponentScore = opponentBest != null ? getEffectiveScore(opponentBest) : 0.0;

        int challengerPassed = challengerBest != null && challengerBest.getTestCasesPassed() != null
                ? challengerBest.getTestCasesPassed()
                : 0;
        int opponentPassed = opponentBest != null && opponentBest.getTestCasesPassed() != null
                ? opponentBest.getTestCasesPassed()
                : 0;

        String challengerName = battle.getChallenger().getUsername();
        String opponentName = battle.getOpponent().getUsername();

        // > 0 means challenger wins, < 0 means opponent wins, 0 means true draw
        int outcome;
        String reason;

        if (challengerSubmissionCount == 0 && opponentSubmissionCount == 0) {
            outcome = 0;
            reason = "Draw: Neither player submitted any code";
        } else if (challengerSubmissionCount > 0 && opponentSubmissionCount == 0) {
            outcome = 1;
            reason = String.format("Won by participation: %s made no submissions (%d vs 0)",
                    opponentName, challengerSubmissionCount);
        } else if (opponentSubmissionCount > 0 && challengerSubmissionCount == 0) {
            outcome = -1;
            reason = String.format("Won by participation: %s made no submissions (%d vs 0)",
                    challengerName, opponentSubmissionCount);
        } else if (challengerAccepted && !opponentAccepted) {
            outcome = 1;
            reason = String.format("Solved all test cases (%d submission%s)",
                    challengerSubmissionCount, challengerSubmissionCount == 1 ? "" : "s");
        } else if (opponentAccepted && !challengerAccepted) {
            outcome = -1;
            reason = String.format("Solved all test cases (%d submission%s)",
                    opponentSubmissionCount, opponentSubmissionCount == 1 ? "" : "s");
        } else if (Math.abs(challengerScore - opponentScore) > 0.01) {
            if (challengerScore > opponentScore) {
                outcome = 1;
                reason = String.format("Higher test score (%.0f%% vs %.0f%%)", challengerScore, opponentScore);
            } else {
                outcome = -1;
                reason = String.format("Higher test score (%.0f%% vs %.0f%%)", opponentScore, challengerScore);
            }
        } else if (challengerPassed != opponentPassed) {
            if (challengerPassed > opponentPassed) {
                outcome = 1;
                reason = String.format("More test cases passed (%d vs %d)", challengerPassed, opponentPassed);
            } else {
                outcome = -1;
                reason = String.format("More test cases passed (%d vs %d)", opponentPassed, challengerPassed);
            }
        } else if (challengerSubmissionCount != opponentSubmissionCount) {
            // Draw on test score -> fewer submissions wins!
            if (challengerSubmissionCount < opponentSubmissionCount) {
                outcome = 1;
                reason = String.format("Draw tie-breaker: Fewer submissions (%d vs %d) at %.0f%% score",
                        challengerSubmissionCount, opponentSubmissionCount, challengerScore);
            } else {
                outcome = -1;
                reason = String.format("Draw tie-breaker: Fewer submissions (%d vs %d) at %.0f%% score",
                        opponentSubmissionCount, challengerSubmissionCount, opponentScore);
            }
        } else {
            // Same score and same submission count -> check status rank, execution time, memory, and submission speed
            int cStatusRank = getStatusRank(challengerBest != null ? challengerBest.getStatus() : null);
            int oStatusRank = getStatusRank(opponentBest != null ? opponentBest.getStatus() : null);

            if (cStatusRank != oStatusRank) {
                if (cStatusRank > oStatusRank) {
                    outcome = 1;
                    reason = String.format("Draw tie-breaker: Better verdict (%s vs %s)",
                            formatVerdict(challengerBest.getStatus()), formatVerdict(opponentBest.getStatus()));
                } else {
                    outcome = -1;
                    reason = String.format("Draw tie-breaker: Better verdict (%s vs %s)",
                            formatVerdict(opponentBest.getStatus()), formatVerdict(challengerBest.getStatus()));
                }
            } else if (challengerBest != null && opponentBest != null
                    && challengerBest.getExecutionTime() != null && opponentBest.getExecutionTime() != null
                    && !challengerBest.getExecutionTime().equals(opponentBest.getExecutionTime())) {
                if (challengerBest.getExecutionTime() < opponentBest.getExecutionTime()) {
                    outcome = 1;
                    reason = String.format("Draw tie-breaker: Faster execution time (%dms vs %dms)",
                            challengerBest.getExecutionTime(), opponentBest.getExecutionTime());
                } else {
                    outcome = -1;
                    reason = String.format("Draw tie-breaker: Faster execution time (%dms vs %dms)",
                            opponentBest.getExecutionTime(), challengerBest.getExecutionTime());
                }
            } else if (challengerBest != null && opponentBest != null
                    && challengerBest.getMemoryUsed() != null && opponentBest.getMemoryUsed() != null
                    && !challengerBest.getMemoryUsed().equals(opponentBest.getMemoryUsed())) {
                if (challengerBest.getMemoryUsed() < opponentBest.getMemoryUsed()) {
                    outcome = 1;
                    reason = String.format("Draw tie-breaker: Lower memory usage (%dKB vs %dKB)",
                            challengerBest.getMemoryUsed(), opponentBest.getMemoryUsed());
                } else {
                    outcome = -1;
                    reason = String.format("Draw tie-breaker: Lower memory usage (%dKB vs %dKB)",
                            opponentBest.getMemoryUsed(), challengerBest.getMemoryUsed());
                }
            } else if (challengerBest != null && opponentBest != null
                    && challengerBest.getSubmittedAt() != null && opponentBest.getSubmittedAt() != null
                    && Math.abs(Duration.between(challengerBest.getSubmittedAt(), opponentBest.getSubmittedAt()).toMillis()) >= 1000) {
                if (challengerBest.getSubmittedAt().isBefore(opponentBest.getSubmittedAt())) {
                    outcome = 1;
                    reason = "Draw tie-breaker: Reached best score earlier";
                } else {
                    outcome = -1;
                    reason = "Draw tie-breaker: Reached best score earlier";
                }
            } else {
                outcome = 0;
                reason = String.format("Draw: Identical score (%.0f%%), submissions (%d), and performance",
                        challengerScore, challengerSubmissionCount);
            }
        }

        battle.setWinReason(reason);

        if (outcome > 0) {
            int winScore = getPvpWinPoints(difficulty, challengerAccepted, challengerSubmissionCount);
            int lossScore = getPvpLossPoints(difficulty);
            battle.setWinner(battle.getChallenger());
            battle.setChallengerScoreChange(winScore);
            battle.setOpponentScoreChange(lossScore);
            battle.setChallengerXpEarned(100);
            battle.setOpponentXpEarned(-30);
        } else if (outcome < 0) {
            int winScore = getPvpWinPoints(difficulty, opponentAccepted, opponentSubmissionCount);
            int lossScore = getPvpLossPoints(difficulty);
            battle.setWinner(battle.getOpponent());
            battle.setChallengerScoreChange(lossScore);
            battle.setOpponentScoreChange(winScore);
            battle.setChallengerXpEarned(-30);
            battle.setOpponentXpEarned(100);
        } else {
            int drawScore = (challengerAccepted && opponentAccepted) ? 10 : 0;
            int drawXp = (challengerAccepted && opponentAccepted) ? 50 : 0;
            battle.setWinner(null);
            battle.setChallengerScoreChange(drawScore);
            battle.setOpponentScoreChange(drawScore);
            battle.setChallengerXpEarned(drawXp);
            battle.setOpponentXpEarned(drawXp);
        }

        applyScoreAndXp(battle.getChallenger(), battle.getChallengerScoreChange(), battle.getChallengerXpEarned());
        applyScoreAndXp(battle.getOpponent(), battle.getOpponentScoreChange(), battle.getOpponentXpEarned());
    }

    private void populateSubmissionMetrics(
            Battle battle,
            List<BattleSubmission> challengerSubs,
            BattleSubmission challengerBest,
            List<BattleSubmission> opponentSubs,
            BattleSubmission opponentBest) {
        battle.setChallengerSubmissionCount(challengerSubs != null ? challengerSubs.size() : 0);
        battle.setOpponentSubmissionCount(opponentSubs != null ? opponentSubs.size() : 0);

        battle.setChallengerBestScore(challengerBest != null ? roundOneDecimal(getEffectiveScore(challengerBest)) : 0.0);
        battle.setOpponentBestScore(opponentBest != null ? roundOneDecimal(getEffectiveScore(opponentBest)) : 0.0);

        battle.setChallengerTestsPassed(challengerBest != null && challengerBest.getTestCasesPassed() != null
                ? challengerBest.getTestCasesPassed()
                : 0);
        battle.setOpponentTestsPassed(opponentBest != null && opponentBest.getTestCasesPassed() != null
                ? opponentBest.getTestCasesPassed()
                : 0);

        int totalTests = 0;
        if (challengerBest != null && challengerBest.getTotalTestCases() != null) {
            totalTests = Math.max(totalTests, challengerBest.getTotalTestCases());
        }
        if (opponentBest != null && opponentBest.getTotalTestCases() != null) {
            totalTests = Math.max(totalTests, opponentBest.getTotalTestCases());
        }
        battle.setTotalTestCases(totalTests);

        battle.setChallengerExecutionTime(challengerBest != null ? challengerBest.getExecutionTime() : null);
        battle.setOpponentExecutionTime(opponentBest != null ? opponentBest.getExecutionTime() : null);
        battle.setChallengerMemoryUsed(challengerBest != null ? challengerBest.getMemoryUsed() : null);
        battle.setOpponentMemoryUsed(opponentBest != null ? opponentBest.getMemoryUsed() : null);
    }

    public BattleSubmission findBestSubmission(List<BattleSubmission> submissions) {
        if (submissions == null || submissions.isEmpty()) {
            return null;
        }
        Comparator<BattleSubmission> comparator = Comparator
                .comparing((BattleSubmission s) -> isAccepted(s) ? 1 : 0)
                .thenComparingDouble(this::getEffectiveScore)
                .thenComparingInt(s -> s.getTestCasesPassed() != null ? s.getTestCasesPassed() : 0)
                .thenComparingInt(s -> getStatusRank(s.getStatus()))
                .thenComparingInt(s -> -(s.getExecutionTime() != null ? s.getExecutionTime() : Integer.MAX_VALUE))
                .thenComparingInt(s -> -(s.getMemoryUsed() != null ? s.getMemoryUsed() : Integer.MAX_VALUE))
                .thenComparing(
                        s -> s.getSubmittedAt() != null ? s.getSubmittedAt() : LocalDateTime.MAX,
                        Comparator.reverseOrder());

        return submissions.stream().max(comparator).orElse(submissions.get(0));
    }

    private boolean isAccepted(BattleSubmission submission) {
        if (submission == null) {
            return false;
        }
        if (submission.getStatus() != null && submission.getStatus().equalsIgnoreCase("ACCEPTED")) {
            return true;
        }
        return submission.getTotalTestCases() != null
                && submission.getTotalTestCases() > 0
                && submission.getTestCasesPassed() != null
                && submission.getTestCasesPassed().equals(submission.getTotalTestCases());
    }

    private double getEffectiveScore(BattleSubmission submission) {
        if (submission == null) {
            return 0.0;
        }
        if (submission.getScore() != null) {
            return submission.getScore();
        }
        if (submission.getTotalTestCases() != null
                && submission.getTotalTestCases() > 0
                && submission.getTestCasesPassed() != null) {
            return (submission.getTestCasesPassed() * 100.0) / submission.getTotalTestCases();
        }
        return isAccepted(submission) ? 100.0 : 0.0;
    }

    private int getStatusRank(String status) {
        if (status == null) {
            return 0;
        }
        String normalized = status.trim().toUpperCase();
        return switch (normalized) {
            case "ACCEPTED" -> 5;
            case "WRONG_ANSWER", "WRONG ANSWER" -> 4;
            case "TIME_LIMIT_EXCEEDED", "TIME LIMIT EXCEEDED", "MEMORY_LIMIT_EXCEEDED", "MEMORY LIMIT EXCEEDED" -> 3;
            case "RUNTIME_ERROR", "RUNTIME ERROR" -> 2;
            case "COMPILATION_ERROR", "COMPILE_ERROR", "COMPILATION ERROR" -> 1;
            default -> 0;
        };
    }

    private String formatVerdict(String status) {
        if (status == null || status.isBlank()) {
            return "Unknown";
        }
        return status.replace('_', ' ');
    }

    private String getProblemDifficulty(Battle battle) {
        if (battle.getProblem() != null && battle.getProblem().getDifficulty() != null) {
            return battle.getProblem().getDifficulty().trim().toUpperCase();
        }
        return "MEDIUM";
    }

    public int getPvpWinPoints(String difficulty, boolean solvedAll, int submissionCount) {
        int base = switch (difficulty != null ? difficulty.toUpperCase() : "MEDIUM") {
            case "EASY" -> 25;
            case "HARD" -> 60;
            default -> 40; // MEDIUM
        };
        if (solvedAll && submissionCount == 1) {
            base += 5; // Clean first-try solve bonus
        }
        return base;
    }

    public int getPvpLossPoints(String difficulty) {
        return switch (difficulty != null ? difficulty.toUpperCase() : "MEDIUM") {
            case "EASY" -> -15;
            case "HARD" -> -25;
            default -> -20; // MEDIUM
        };
    }

    public int getSelfWinPoints(String difficulty, int submissionCount) {
        int base = switch (difficulty != null ? difficulty.toUpperCase() : "MEDIUM") {
            case "EASY" -> 10;
            case "HARD" -> 30;
            default -> 20; // MEDIUM
        };
        int extraAttemptsPenalty = Math.max(0, submissionCount - 1);
        return Math.max(5, base - extraAttemptsPenalty);
    }

    public int getSelfLossPoints(String difficulty) {
        return switch (difficulty != null ? difficulty.toUpperCase() : "MEDIUM") {
            case "EASY" -> -5;
            case "HARD" -> -15;
            default -> -10; // MEDIUM
        };
    }

    private void applyScoreAndXp(User user, int scoreChange, int xpChange) {
        int currentScore = user.getScore() != null ? user.getScore() : 0;
        int currentXp = user.getTotalXp() != null ? user.getTotalXp() : 0;

        int updatedScore = currentScore + scoreChange;
        int updatedXp = Math.max(0, currentXp + xpChange);

        user.setScore(updatedScore);
        user.setTotalXp(updatedXp);
        user.setCurrentLevel(Math.max(1, 1 + (updatedXp / 200)));
        userRepository.save(user);
    }

    /** Reconciles stored user scores with completed battle deltas (including negative losses previously clamped at 0). */
    @org.springframework.context.event.EventListener(org.springframework.boot.context.event.ApplicationReadyEvent.class)
    @Transactional
    public void reconcileUserBattleScores() {
        List<Object[]> rows = battleRepository.findCompletedBattleScoreDeltas();
        if (rows == null || rows.isEmpty()) return;

        java.util.Map<Long, Integer> netScores = new java.util.HashMap<>();
        for (Object[] row : rows) {
            Long challengerId = (Long) row[0];
            Long opponentId = (Long) row[1];
            Integer challengerDelta = (Integer) row[2];
            Integer opponentDelta = (Integer) row[3];

            if (challengerId != null && challengerDelta != null) {
                netScores.merge(challengerId, challengerDelta, Integer::sum);
            }
            if (opponentId != null && opponentDelta != null) {
                netScores.merge(opponentId, opponentDelta, Integer::sum);
            }
        }

        if (netScores.isEmpty()) return;

        for (User u : userRepository.findAllById(netScores.keySet())) {
            int expected = netScores.getOrDefault(u.getUserId(), 0);
            int actual = u.getScore() != null ? u.getScore() : 0;
            if (actual != expected) {
                u.setScore(expected);
                userRepository.save(u);
            }
        }
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private int calculateXP(Battle battle, BattleSubmission submission) {
        int baseXP = 50; // Base XP for solving the problem

        // Time bonus: 2 XP per minute saved
        if (battle.getStartTime() != null && submission.getSubmittedAt() != null && battle.getTimeLimit() != null) {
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
        List<Battle> battles = battleRepository.findByChallenger_UserIdOrOpponent_UserIdOrderByCreatedAtDesc(
                userId, userId);
        return battles.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<BattleDTO> getActiveBattles(Long userId) {
        List<Battle> battles = battleRepository.findUserBattlesByStatus(userId, BattleStatus.ACTIVE);
        return battles.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDTO> getLeaderboard(int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 100);
        List<User> topUsers = userRepository.findLeaderboardUsers(PageRequest.of(0, safeLimit));
        var results = battleRepository.countResultsByUsers(topUsers.stream().map(User::getUserId).toList());

        List<LeaderboardEntryDTO> entries = new ArrayList<>(topUsers.size());
        for (int i = 0; i < topUsers.size(); i++) {
            User u = topUsers.get(i);
            Long uid = u.getUserId();
            int score = u.getScore() != null ? u.getScore() : 0;
            int totalXp = u.getTotalXp() != null ? u.getTotalXp() : 0;
            BattleRepository.Results r = results.getOrDefault(uid, BattleRepository.Results.NONE);
            int totalBattles = r.total(), wins = r.wins(), losses = r.losses(), draws = r.draws();
            double winRate = totalBattles > 0 ? roundOneDecimal((wins * 100.0) / totalBattles) : 0.0;

            entries.add(LeaderboardEntryDTO.builder()
                    .rank(i + 1)
                    .userId(uid)
                    .username(u.getUsername())
                    .fullName(u.getFullName())
                    .avatar(u.getProfilePictureUrl())
                    .score(score)
                    .totalXp(totalXp)
                    .totalBattles(totalBattles)
                    .wins(wins)
                    .losses(losses)
                    .draws(draws)
                    .winRate(winRate)
                    .build());
        }
        return entries;
    }

    @Transactional(readOnly = true)
    public BattleStatsDTO getUserBattleStats(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        int score = user.getScore() != null ? user.getScore() : 0;
        int totalXp = user.getTotalXp() != null ? user.getTotalXp() : 0;
        int rank = safeInt(userRepository.findUserRank(userId, score, totalXp));
        BattleRepository.Results r = battleRepository.countResultsByUser(userId);
        int totalBattles = r.total(), wins = r.wins(), losses = r.losses(), draws = r.draws();
        double winRate = totalBattles > 0 ? roundOneDecimal((wins * 100.0) / totalBattles) : 0.0;

        return BattleStatsDTO.builder()
                .userId(userId)
                .username(user.getUsername())
                .score(score)
                .totalXp(totalXp)
                .rank(rank > 0 ? rank : 1)
                .totalBattles(totalBattles)
                .wins(wins)
                .losses(losses)
                .draws(draws)
                .winRate(winRate)
                .build();
    }

    private int safeInt(Long value) {
        return value != null ? value.intValue() : 0;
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
        submission.setStatus(request.getStatus() != null ? request.getStatus() : "Pending");
        submission.setScore(request.getScore());
        submission.setTestCasesPassed(request.getTestCasesPassed());
        submission.setTotalTestCases(request.getTotalTestCases());
        submission.setExecutionTime(request.getExecutionTime());
        submission.setMemoryUsed(request.getMemoryUsed());

        submission = battleSubmissionRepository.save(submission);

        if (battle.getStatus() == BattleStatus.ACTIVE) {
            Long challengerId = battle.getChallenger().getUserId();
            Long opponentId = battle.getOpponent() != null ? battle.getOpponent().getUserId() : null;

            List<BattleSubmission> challengerSubs = battleSubmissionRepository
                    .findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(battle.getBattleId(), challengerId);
            BattleSubmission challengerBest = findBestSubmission(challengerSubs);

            List<BattleSubmission> opponentSubs = opponentId != null
                    ? battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(
                            battle.getBattleId(), opponentId)
                    : List.of();
            BattleSubmission opponentBest = findBestSubmission(opponentSubs);

            populateSubmissionMetrics(battle, challengerSubs, challengerBest, opponentSubs, opponentBest);

            // Auto-complete battle if this submission solved 100% of test cases
            if (isAccepted(submission)) {
                battle.setStatus(BattleStatus.COMPLETED);
                battle.setEndTime(LocalDateTime.now());
                String difficulty = getProblemDifficulty(battle);

                if (battle.getBattleType() == BattleType.SELF || battle.getOpponent() == null) {
                    int xpEarned = calculateXP(battle, submission);
                    int scoreEarned = getSelfWinPoints(difficulty, challengerSubs.size());
                    battle.setWinner(battle.getChallenger());
                    battle.setChallengerXpEarned(xpEarned);
                    battle.setChallengerScoreChange(scoreEarned);
                    battle.setWinReason(String.format("Solved problem in %d submission%s",
                            challengerSubs.size(), challengerSubs.size() == 1 ? "" : "s"));

                    applyScoreAndXp(battle.getChallenger(), scoreEarned, xpEarned);
                } else {
                    battle.setWinner(user);
                    int winnerSubs = challengerId.equals(userId) ? challengerSubs.size() : opponentSubs.size();
                    int winScore = getPvpWinPoints(difficulty, true, winnerSubs);
                    int lossScore = getPvpLossPoints(difficulty);

                    if (challengerId.equals(userId)) {
                        battle.setChallengerScoreChange(winScore);
                        battle.setOpponentScoreChange(lossScore);
                        battle.setChallengerXpEarned(100);
                        battle.setOpponentXpEarned(-30);
                    } else {
                        battle.setOpponentScoreChange(winScore);
                        battle.setChallengerScoreChange(lossScore);
                        battle.setOpponentXpEarned(100);
                        battle.setChallengerXpEarned(-30);
                    }

                    battle.setWinReason(String.format("%s solved all test cases first (%d submission%s)",
                            user.getUsername(), winnerSubs, winnerSubs == 1 ? "" : "s"));

                    applyScoreAndXp(battle.getChallenger(), battle.getChallengerScoreChange(),
                            battle.getChallengerXpEarned());
                    applyScoreAndXp(battle.getOpponent(), battle.getOpponentScoreChange(),
                            battle.getOpponentXpEarned());
                }
            }

            battleRepository.save(battle);
        }

        return convertToSubmissionDTO(submission);
    }

    public List<BattleSubmissionDTO> getBattleSubmissions(Long battleId) {
        List<BattleSubmission> submissions = battleSubmissionRepository
                .findByBattle_BattleIdOrderBySubmittedAtDesc(battleId);
        return submissions.stream().map(this::convertToSubmissionDTO).collect(Collectors.toList());
    }

    private static final long END_GRACE_SECONDS = 5;

    /** Seconds left on the battle clock by the server's own clock; null if the battle has no running clock. */
    static Long remainingSeconds(Battle battle) {
        if (battle.getStartTime() == null || battle.getTimeLimit() == null) return null;
        long elapsed = Duration.between(battle.getStartTime(), LocalDateTime.now()).getSeconds();
        return Math.max(0, battle.getTimeLimit() * 60L - elapsed);
    }

    private BattleDTO convertToDTO(Battle battle) {
        BattleDTO dto = new BattleDTO();
        dto.setRemainingSeconds(battle.getStatus() == BattleStatus.ACTIVE ? remainingSeconds(battle) : null);
        dto.setBattleId(battle.getBattleId());
        dto.setChallengerId(battle.getChallenger().getUserId());
        dto.setChallengerUsername(battle.getChallenger().getUsername());
        dto.setChallengerCurrentScore(
                battle.getChallenger().getScore() != null ? battle.getChallenger().getScore() : 0);

        if (battle.getOpponent() != null) {
            dto.setOpponentId(battle.getOpponent().getUserId());
            dto.setOpponentUsername(battle.getOpponent().getUsername());
            dto.setOpponentCurrentScore(
                    battle.getOpponent().getScore() != null ? battle.getOpponent().getScore() : 0);
        }

        dto.setProblemId(battle.getProblem().getProblemId());
        dto.setProblemTitle(battle.getProblem().getTitle());
        dto.setProblemSlug(battle.getProblem().getSlug());
        dto.setProblemDifficulty(battle.getProblem().getDifficulty());
        dto.setBattleType(battle.getBattleType());
        dto.setStatus(battle.getStatus());
        dto.setTimeLimit(battle.getTimeLimit());
        dto.setStartTime(battle.getStartTime());
        dto.setEndTime(battle.getEndTime());

        if (battle.getWinner() != null) {
            dto.setWinnerId(battle.getWinner().getUserId());
            dto.setWinnerUsername(battle.getWinner().getUsername());
        }

        dto.setChallengerXpEarned(battle.getChallengerXpEarned() != null ? battle.getChallengerXpEarned() : 0);
        dto.setOpponentXpEarned(battle.getOpponentXpEarned() != null ? battle.getOpponentXpEarned() : 0);
        dto.setChallengerScoreChange(
                battle.getChallengerScoreChange() != null ? battle.getChallengerScoreChange() : 0);
        dto.setOpponentScoreChange(battle.getOpponentScoreChange() != null ? battle.getOpponentScoreChange() : 0);
        dto.setChallengerSubmissionCount(
                battle.getChallengerSubmissionCount() != null ? battle.getChallengerSubmissionCount() : 0);
        dto.setOpponentSubmissionCount(
                battle.getOpponentSubmissionCount() != null ? battle.getOpponentSubmissionCount() : 0);
        dto.setChallengerBestScore(battle.getChallengerBestScore() != null ? battle.getChallengerBestScore() : 0.0);
        dto.setOpponentBestScore(battle.getOpponentBestScore() != null ? battle.getOpponentBestScore() : 0.0);
        dto.setChallengerTestsPassed(
                battle.getChallengerTestsPassed() != null ? battle.getChallengerTestsPassed() : 0);
        dto.setOpponentTestsPassed(battle.getOpponentTestsPassed() != null ? battle.getOpponentTestsPassed() : 0);
        dto.setTotalTestCases(battle.getTotalTestCases() != null ? battle.getTotalTestCases() : 0);
        dto.setChallengerExecutionTime(battle.getChallengerExecutionTime());
        dto.setOpponentExecutionTime(battle.getOpponentExecutionTime());
        dto.setChallengerMemoryUsed(battle.getChallengerMemoryUsed());
        dto.setOpponentMemoryUsed(battle.getOpponentMemoryUsed());
        dto.setWinReason(battle.getWinReason());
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
