package com.learnmatrix.onlinejudge.service;

import com.learnmatrix.onlinejudge.dto.ProblemDto;
import com.learnmatrix.onlinejudge.dto.ProblemListDto;
import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.entity.Problem.ProblemStatus;
import com.learnmatrix.onlinejudge.repository.ProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProblemService {

    private final ProblemRepository problemRepository;

    public Page<ProblemListDto> getAllProblems(Pageable pageable, String difficulty, Long userId) {
        Page<Problem> problems;

        if (difficulty != null && !difficulty.isEmpty()) {
            problems = problemRepository.findByDifficultyAndIsActiveAndStatus(difficulty, true, ProblemStatus.APPROVED,
                    pageable);
        } else {
            problems = problemRepository.findByIsActiveAndStatus(true, ProblemStatus.APPROVED, pageable);
        }

        return problems.map(problem -> {
            ProblemListDto dto = new ProblemListDto();
            dto.setProblemId(problem.getProblemId());
            dto.setTitle(problem.getTitle());
            dto.setSlug(problem.getSlug());
            dto.setDifficulty(problem.getDifficulty());
            dto.setAcceptanceRate(
                    problem.getAcceptanceRate() != null ? problem.getAcceptanceRate().doubleValue() : 0.0);
            dto.setTotalSubmissions(problem.getTotalSubmissions());
            dto.setTags(problem.getTags() != null ? problem.getTags().stream()
                    .map(tag -> tag.getTagName())
                    .collect(Collectors.toList()) : List.of());
            dto.setSolved(false); // TODO: Check if user solved this
            return dto;
        });
    }

    public ProblemDto getProblemBySlug(String slug) {
        Problem problem = problemRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        ProblemDto dto = new ProblemDto();
        dto.setProblemId(problem.getProblemId());
        dto.setTitle(problem.getTitle());
        dto.setSlug(problem.getSlug());
        dto.setDifficulty(problem.getDifficulty());
        dto.setDescription(problem.getDescription());
        dto.setInputFormat(problem.getInputFormat());
        dto.setOutputFormat(problem.getOutputFormat());
        dto.setConstraints(problem.getConstraints());
        dto.setSampleInput(problem.getSampleInput());
        dto.setSampleOutput(problem.getSampleOutput());
        dto.setExplanation(problem.getExplanation());
        dto.setHints(problem.getHints());
        dto.setTags(problem.getTags() != null ? problem.getTags().stream()
                .map(tag -> tag.getTagName())
                .collect(Collectors.toList()) : List.of());

        return dto;
    }

    public List<String> getAllTags() {
        return List.of("Array", "String", "Hash Table", "Dynamic Programming",
                "Math", "Sorting", "Greedy", "Binary Search", "Stack", "Queue");
    }
}
