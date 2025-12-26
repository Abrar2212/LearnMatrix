package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.Submission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    Page<Submission> findByUserUserIdOrderBySubmittedAtDesc(Long userId, Pageable pageable);

    Page<Submission> findByUserUserIdAndProblemProblemIdOrderBySubmittedAtDesc(
            Long userId, Long problemId, Pageable pageable);
}
