package com.learnmatrix.onlinejudge.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "programming_languages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProgrammingLanguage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "language_id")
    private Integer languageId;

    @Column(name = "language_name", nullable = false, unique = true, length = 50)
    private String languageName;

    @Column(name = "language_code", nullable = false, unique = true, length = 20)
    private String languageCode;

    @Column(name = "version", length = 50)
    private String version;

    @Column(name = "compile_command", columnDefinition = "TEXT")
    private String compileCommand;

    @Column(name = "execute_command", columnDefinition = "TEXT")
    private String executeCommand;

    @Column(name = "time_limit")
    private Integer timeLimit = 2000;

    @Column(name = "memory_limit")
    private Integer memoryLimit = 256;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
