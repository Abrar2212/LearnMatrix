package com.learnmatrix.controller;

import com.learnmatrix.entity.User;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> search(@RequestParam String q) {
        if (q == null || q.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Query parameter 'q' is required"));
        }

        String query = q.trim();

        // Limit results to 5 each for performance
        List<User> users = userRepository.searchByUsernameOrFullName(query).stream()
                .limit(5)
                .collect(Collectors.toList());

        List<Problem> problems = problemRepository.searchByTitle(query).stream()
                .limit(5)
                .collect(Collectors.toList());

        // Transform users to DTOs
        List<Map<String, Object>> userResults = users.stream().map(user -> {
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("userId", user.getUserId());
            userMap.put("username", user.getUsername());
            userMap.put("fullName", user.getFullName());
            userMap.put("profilePictureUrl", user.getProfilePictureUrl());
            userMap.put("title", user.getTitle());
            userMap.put("bio", user.getBio());
            userMap.put("score", user.getScore() != null ? user.getScore() : 0);
            return userMap;
        }).collect(Collectors.toList());

        // Transform problems to DTOs
        List<Map<String, Object>> problemResults = problems.stream().map(problem -> {
            Map<String, Object> problemMap = new HashMap<>();
            problemMap.put("problemId", problem.getProblemId());
            problemMap.put("title", problem.getTitle());
            problemMap.put("slug", problem.getSlug());
            problemMap.put("difficulty", problem.getDifficulty());
            problemMap.put("acceptanceRate", problem.getAcceptanceRate());
            return problemMap;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("users", userResults);
        response.put("problems", problemResults);

        return ResponseEntity.ok(response);
    }
}
