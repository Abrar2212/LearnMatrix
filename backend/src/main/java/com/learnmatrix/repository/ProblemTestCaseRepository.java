package com.learnmatrix.repository;

import com.learnmatrix.entity.ProblemTestCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProblemTestCaseRepository extends JpaRepository<ProblemTestCase, Long> {

    List<ProblemTestCase> findByContributorProblemIdOrderBySequenceOrderAsc(Long contributorProblemId);

    void deleteByContributorProblemId(Long contributorProblemId);
}
