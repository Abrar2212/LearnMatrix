package com.learnmatrix.battle.service;

import com.learnmatrix.battle.dto.BattleDTO;
import com.learnmatrix.battle.dto.SubmitBattleCodeRequest;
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
import com.learnmatrix.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BattleServiceScoreAndTiebreakerTest {

    @Mock
    private BattleRepository battleRepository;

    @Mock
    private BattleSubmissionRepository battleSubmissionRepository;

    @Mock
    private ProblemRepository problemRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private BattleService battleService;

    private User challenger;
    private User opponent;
    private Problem mediumProblem;
    private Battle activeBattle;

    @BeforeEach
    void setUp() {
        challenger = new User();
        challenger.setUserId(1L);
        challenger.setUsername("alice");
        challenger.setScore(100);
        challenger.setTotalXp(200);

        opponent = new User();
        opponent.setUserId(2L);
        opponent.setUsername("bob");
        opponent.setScore(100);
        opponent.setTotalXp(200);

        mediumProblem = new Problem();
        mediumProblem.setProblemId(10L);
        mediumProblem.setTitle("Two Sum");
        mediumProblem.setSlug("two-sum");
        mediumProblem.setDifficulty("MEDIUM");

        activeBattle = new Battle();
        activeBattle.setBattleId(99L);
        activeBattle.setChallenger(challenger);
        activeBattle.setOpponent(opponent);
        activeBattle.setProblem(mediumProblem);
        activeBattle.setBattleType(BattleType.FRIEND);
        activeBattle.setStatus(BattleStatus.ACTIVE);
        activeBattle.setTimeLimit(30);
        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(25));

        lenient().when(battleRepository.save(any(Battle.class))).thenAnswer(inv -> inv.getArgument(0));
        lenient().when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private BattleSubmission makeSubmission(
            User user,
            String status,
            double score,
            int passed,
            int total,
            Integer execTime,
            Integer memory,
            LocalDateTime submittedAt) {
        BattleSubmission sub = new BattleSubmission();
        sub.setBattle(activeBattle);
        sub.setUser(user);
        sub.setProblem(mediumProblem);
        sub.setLanguageId(1);
        sub.setSourceCode("code");
        sub.setStatus(status);
        sub.setScore(score);
        sub.setTestCasesPassed(passed);
        sub.setTotalTestCases(total);
        sub.setExecutionTime(execTime);
        sub.setMemoryUsed(memory);
        sub.setSubmittedAt(submittedAt);
        return sub;
    }

    @Test
    void instantWinOnFirstTryAcceptedGainsScoreAndDeductsFromLoser() {
        SubmitBattleCodeRequest req = new SubmitBattleCodeRequest();
        req.setBattleId(99L);
        req.setProblemId(10L);
        req.setLanguageId(1);
        req.setSourceCode("solution");
        req.setStatus("ACCEPTED");
        req.setScore(100.0);
        req.setTestCasesPassed(5);
        req.setTotalTestCases(5);
        req.setExecutionTime(15);
        req.setMemoryUsed(256);

        BattleSubmission savedSub = makeSubmission(
                challenger, "ACCEPTED", 100.0, 5, 5, 15, 256, LocalDateTime.now());

        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(userRepository.findById(1L)).thenReturn(Optional.of(challenger));
        when(problemRepository.findById(10L)).thenReturn(Optional.of(mediumProblem));
        when(battleSubmissionRepository.save(any(BattleSubmission.class))).thenReturn(savedSub);
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(List.of(savedSub));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(List.of());

        battleService.submitBattleCode(req, 1L);

        assertEquals(BattleStatus.COMPLETED, activeBattle.getStatus());
        assertEquals(1L, activeBattle.getWinner().getUserId());
        // Medium win = +40 + 5 first-try bonus = +45; Medium loss = -20
        assertEquals(45, activeBattle.getChallengerScoreChange());
        assertEquals(-20, activeBattle.getOpponentScoreChange());
        assertEquals(145, challenger.getScore());
        assertEquals(80, opponent.getScore());
    }

    @Test
    void drawOnTestScoreBreaksInFavorOfFewerSubmissions() {
        LocalDateTime now = LocalDateTime.now();
        // Challenger took 2 submissions to reach 60%
        List<BattleSubmission> challengerSubs = List.of(
                makeSubmission(challenger, "WRONG_ANSWER", 60.0, 3, 5, 20, 256, now.minusMinutes(5)),
                makeSubmission(challenger, "WRONG_ANSWER", 20.0, 1, 5, 20, 256, now.minusMinutes(10)));

        // Opponent took 4 submissions to reach the same 60%
        List<BattleSubmission> opponentSubs = List.of(
                makeSubmission(opponent, "WRONG_ANSWER", 40.0, 2, 5, 15, 200, now.minusMinutes(2)),
                makeSubmission(opponent, "WRONG_ANSWER", 60.0, 3, 5, 15, 200, now.minusMinutes(6)),
                makeSubmission(opponent, "COMPILATION_ERROR", 0.0, 0, 5, 0, 0, now.minusMinutes(8)),
                makeSubmission(opponent, "WRONG_ANSWER", 20.0, 1, 5, 18, 210, now.minusMinutes(12)));

        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(challengerSubs);
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(opponentSubs);

        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(31)); // the clock has run out
        BattleDTO dto = battleService.endBattle(99L, 1L);

        assertEquals(1L, dto.getWinnerId());
        assertEquals(2, dto.getChallengerSubmissionCount());
        assertEquals(4, dto.getOpponentSubmissionCount());
        assertEquals(60.0, dto.getChallengerBestScore());
        assertEquals(60.0, dto.getOpponentBestScore());
        assertTrue(dto.getWinReason().contains("Fewer submissions"));
        assertEquals(140, challenger.getScore());
        assertEquals(80, opponent.getScore());
    }

    @Test
    void zeroSubmissionsLosesAgainstPlayerWhoSubmitted() {
        LocalDateTime now = LocalDateTime.now();
        // Challenger did nothing (0 submissions), Opponent tried twice with 0/5 passed
        List<BattleSubmission> opponentSubs = List.of(
                makeSubmission(opponent, "WRONG_ANSWER", 0.0, 0, 5, 30, 300, now.minusMinutes(3)),
                makeSubmission(opponent, "COMPILATION_ERROR", 0.0, 0, 5, null, null, now.minusMinutes(7)));

        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(List.of());
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(opponentSubs);

        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(31)); // the clock has run out
        BattleDTO dto = battleService.endBattle(99L, 1L);

        assertEquals(2L, dto.getWinnerId());
        assertTrue(dto.getWinReason().contains("no submissions"));
        assertEquals(80, challenger.getScore());
        assertEquals(140, opponent.getScore());
    }

    @Test
    void equalScoreAndEqualSubmissionsBreaksByExecutionTimeThenMemory() {
        LocalDateTime sameTime = LocalDateTime.of(2026, 11, 29, 12, 0, 0);
        // Both have 2 submissions and 80% score; opponent has faster execution time (12ms vs 35ms)
        List<BattleSubmission> challengerSubs = List.of(
                makeSubmission(challenger, "WRONG_ANSWER", 80.0, 4, 5, 35, 256, sameTime),
                makeSubmission(challenger, "WRONG_ANSWER", 40.0, 2, 5, 40, 256, sameTime.minusMinutes(5)));
        List<BattleSubmission> opponentSubs = List.of(
                makeSubmission(opponent, "WRONG_ANSWER", 80.0, 4, 5, 12, 512, sameTime),
                makeSubmission(opponent, "WRONG_ANSWER", 20.0, 1, 5, 20, 512, sameTime.minusMinutes(4)));

        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(challengerSubs);
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(opponentSubs);

        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(31)); // the clock has run out
        BattleDTO dto = battleService.endBattle(99L, 1L);

        assertEquals(2L, dto.getWinnerId());
        assertTrue(dto.getWinReason().contains("Faster execution time"));
        assertEquals(140, opponent.getScore());
        assertEquals(80, challenger.getScore());
    }

    @Test
    void bothZeroSubmissionsResultsInTrueDrawWithZeroScoreChange() {
        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(List.of());
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(List.of());

        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(31)); // the clock has run out
        BattleDTO dto = battleService.endBattle(99L, 1L);

        assertNull(dto.getWinnerId());
        assertEquals(0, dto.getChallengerScoreChange());
        assertEquals(0, dto.getOpponentScoreChange());
        assertEquals(100, challenger.getScore());
        assertEquals(100, opponent.getScore());
    }

    @Test
    void negativeScoreChangeSubtractsBelowZeroAndAddsBackOnWin() {
        challenger.setScore(5);
        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(List.of());
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 2L))
                .thenReturn(List.of());

        BattleDTO dto = battleService.surrenderBattle(99L, 1L);

        assertEquals(2L, dto.getWinnerId());
        assertEquals(-20, dto.getChallengerScoreChange());
        assertEquals(-15, challenger.getScore()); // 5 + (-20) = -15
        assertEquals(140, opponent.getScore());
    }

    // --- Battle clock: the server decides when time is up, never the browser ---

    @Test
    void headToHeadBattleWithTimeLeftIsNotEndedByEndRequest() {
        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle)); // 5 of 30 minutes left

        BattleDTO dto = battleService.endBattle(99L, 2L);

        assertEquals(BattleStatus.ACTIVE, activeBattle.getStatus());
        assertEquals(BattleStatus.ACTIVE, dto.getStatus());
        long left = dto.getRemainingSeconds();
        assertTrue(left > 290 && left <= 300, "about 5 minutes left by the server clock, was " + left);
    }

    @Test
    void soloBattleOwnerCanEndEarly() {
        activeBattle.setBattleType(BattleType.SELF);
        activeBattle.setOpponent(null);
        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));
        when(battleSubmissionRepository.findByBattle_BattleIdAndUser_UserIdOrderBySubmittedAtDesc(99L, 1L))
                .thenReturn(List.of());

        BattleDTO dto = battleService.endBattle(99L, 1L);

        assertEquals(BattleStatus.COMPLETED, dto.getStatus());
        assertNull(dto.getRemainingSeconds());
    }

    @Test
    void someoneOutsideTheBattleCannotEndIt() {
        activeBattle.setStartTime(LocalDateTime.now().minusMinutes(31));
        when(battleRepository.findById(99L)).thenReturn(Optional.of(activeBattle));

        assertThrows(RuntimeException.class, () -> battleService.endBattle(99L, 3L));
        assertEquals(BattleStatus.ACTIVE, activeBattle.getStatus());
    }
}
