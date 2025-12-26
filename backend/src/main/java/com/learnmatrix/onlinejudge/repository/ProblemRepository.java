package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.Problem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, Long> {
    
    Optional<Problem> findBySlug(String slug);
    
    Page<Problem> findByIsActive(Boolean isActive, Pageable pageable);
    
    Page<Problem> findByDifficultyAndIsActive(String difficulty, Boolean isActive, Pageable pageable);
}
