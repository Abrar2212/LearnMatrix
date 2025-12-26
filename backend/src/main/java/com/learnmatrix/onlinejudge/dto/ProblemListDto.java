package com.learnmatrix.onlinejudge.dto;

import lombok.Data;
import java.util.List;

@Data
public class ProblemListDto {
    private Long problemId;
    private String title;
    private String slug;
    private String difficulty;
    private Double acceptanceRate;
    private Integer totalSubmissions;
    private List<String> tags;
    private boolean isSolved;
}
