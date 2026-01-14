package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.Problem;
import com.learnmatrix.onlinejudge.entity.Problem.ProblemStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, Long> {

    Optional<Problem> findBySlug(String slug);

    Page<Problem> findByIsActiveAndStatus(Boolean isActive, ProblemStatus status, Pageable pageable);

    Page<Problem> findByDifficultyAndIsActiveAndStatus(String difficulty, Boolean isActive, ProblemStatus status,
            Pageable pageable);

    List<Problem> findByCreatedByOrderByCreatedAtDesc(Long createdBy);

    List<Problem> findByStatusOrderByCreatedAtDesc(ProblemStatus status);

    boolean existsBySlug(String slug);

    // Search problems by title (only active and approved)
    @Query("SELECT p FROM Problem p WHERE " +
            "p.isActive = true AND p.status = 'APPROVED' AND " +
            "LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Problem> searchByTitle(@Param("query") String query);
}
