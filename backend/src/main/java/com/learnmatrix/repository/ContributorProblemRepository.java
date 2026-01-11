package com.learnmatrix.repository;

import com.learnmatrix.entity.ContributorProblem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContributorProblemRepository extends JpaRepository<ContributorProblem, Long> {

    List<ContributorProblem> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ContributorProblem> findByStatusOrderByCreatedAtDesc(ContributorProblem.ProblemStatus status);

    Optional<ContributorProblem> findBySlug(String slug);

    boolean existsBySlug(String slug);
}
