package com.learnmatrix.battle.controller;

import com.learnmatrix.battle.dto.*;
import com.learnmatrix.battle.service.BattleService;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/battles")
@RequiredArgsConstructor
public class BattleController {

    private final BattleService battleService;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;

    private Long extractUserIdFromAuth(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7);

        try {
            if (jwtTokenProvider.validateToken(token)) {
                String username = jwtTokenProvider.getUsernameFromToken(token);
                Optional<User> user = userRepository.findByUsername(username);
                return user.map(User::getUserId).orElse(null);
            }
        } catch (Exception e) {
            System.err.println("Error extracting user ID from token: " + e.getMessage());
        }
        return null;
    }

    @PostMapping
    public ResponseEntity<?> createBattle(
            @RequestBody CreateBattleRequest request,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.createBattle(request, userId);
        return ResponseEntity.ok(battle);
    }

    @PostMapping("/{battleId}/start")
    public ResponseEntity<?> startBattle(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.startBattle(battleId, userId);
        return ResponseEntity.ok(battle);
    }

    @PostMapping("/{battleId}/accept")
    public ResponseEntity<?> acceptBattle(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.acceptBattle(battleId, userId);
        return ResponseEntity.ok(battle);
    }

    @PostMapping("/{battleId}/join-arena")
    public ResponseEntity<?> joinArena(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.joinArena(battleId, userId);
        return ResponseEntity.ok(battle);
    }

    @PostMapping("/{battleId}/surrender")
    public ResponseEntity<?> surrenderBattle(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.surrenderBattle(battleId, userId);
        return ResponseEntity.ok(battle);
    }

    @DeleteMapping("/{battleId}")
    public ResponseEntity<?> cancelBattle(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        battleService.cancelBattle(battleId, userId);
        return ResponseEntity.ok("Cancelled");
    }

    @PostMapping("/{battleId}/end")
    public ResponseEntity<?> endBattle(
            @PathVariable Long battleId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleDTO battle = battleService.endBattle(battleId, userId);
        return ResponseEntity.ok(battle);
    }

    @GetMapping("/{battleId}")
    public ResponseEntity<BattleDTO> getBattle(@PathVariable Long battleId) {
        BattleDTO battle = battleService.getBattle(battleId);
        return ResponseEntity.ok(battle);
    }

    @GetMapping("/my-battles")
    public ResponseEntity<?> getMyBattles(@RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        List<BattleDTO> battles = battleService.getUserBattles(userId);
        return ResponseEntity.ok(battles);
    }

    @GetMapping("/active")
    public ResponseEntity<?> getActiveBattles(@RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        List<BattleDTO> battles = battleService.getActiveBattles(userId);
        return ResponseEntity.ok(battles);
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitBattleCode(
            @RequestBody SubmitBattleCodeRequest request,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        BattleSubmissionDTO submission = battleService.submitBattleCode(request, userId);
        return ResponseEntity.ok(submission);
    }

    @GetMapping("/{battleId}/submissions")
    public ResponseEntity<List<BattleSubmissionDTO>> getBattleSubmissions(@PathVariable Long battleId) {
        List<BattleSubmissionDTO> submissions = battleService.getBattleSubmissions(battleId);
        return ResponseEntity.ok(submissions);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardEntryDTO>> getLeaderboard(
            @RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(battleService.getLeaderboard(limit));
    }

    @GetMapping("/my-stats")
    public ResponseEntity<?> getMyBattleStats(@RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        return ResponseEntity.ok(battleService.getUserBattleStats(userId));
    }

    @GetMapping("/stats/{userId}")
    public ResponseEntity<BattleStatsDTO> getUserBattleStats(@PathVariable Long userId) {
        return ResponseEntity.ok(battleService.getUserBattleStats(userId));
    }
}
