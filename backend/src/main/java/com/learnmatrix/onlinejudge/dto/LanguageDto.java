package com.learnmatrix.onlinejudge.dto;

import lombok.Data;

@Data
public class LanguageDto {
    private Integer languageId;
    private String languageName;
    private String languageCode;
    private String version;
    private Integer timeLimit;
    private Integer memoryLimit;
    private Boolean isActive;
}
