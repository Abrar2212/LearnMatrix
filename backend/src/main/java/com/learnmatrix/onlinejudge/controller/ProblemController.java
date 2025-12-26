package com.learnmatrix.onlinejudge.controller;

import com.learnmatrix.dto.ApiResponse;
import com.learnmatrix.onlinejudge.dto.*;
import com.learnmatrix.onlinejudge.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/online-judge/problems")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ProblemController {

    private final ProblemService problemService;

    @GetMapping
    public ResponseEntity<Page<ProblemListDto>> getAllProblems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String difficulty,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        
        Long userId = extractUserId(authHeader);
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<ProblemListDto> problems = problemService.getAllProblems(pageRequest, difficulty, userId);
        return ResponseEntity.ok(problems);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProblemDto> getProblemBySlug(
            @PathVariable String slug,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        
        ProblemDto problem = problemService.getProblemBySlug(slug);
        return ResponseEntity.ok(problem);
    }

    @GetMapping("/tags")
    public ResponseEntity<ApiResponse<List<String>>> getAllTags() {
        List<String> tags = problemService.getAllTags();
        return ResponseEntity.ok(ApiResponse.success("Tags retrieved successfully", tags));
    }

    private Long extractUserId(String authHeader) {
        // Optional user ID extraction for solved status
        // If not authenticated, return null
        return null;
    }
}
