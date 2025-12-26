package com.learnmatrix.onlinejudge.dto;

import lombok.Data;
import java.util.List;

@Data
public class ProblemDto {
    private Long problemId;
    private String title;
    private String slug;
    private String difficulty;
    private String description;
    private String inputFormat;
    private String outputFormat;
    private String constraints;
    private String sampleInput;
    private String sampleOutput;
    private String explanation;
    private String hints;
    private List<String> tags;
}
