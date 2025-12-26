package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TestCaseRepository extends JpaRepository<TestCase, Long> {
    List<TestCase> findByProblemProblemIdOrderByTestCaseOrderAsc(Long problemId);
}
