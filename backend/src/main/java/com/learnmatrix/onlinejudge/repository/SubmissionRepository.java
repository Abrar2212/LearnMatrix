package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.Submission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    Page<Submission> findByUserUserIdOrderBySubmittedAtDesc(Long userId, Pageable pageable);

    Page<Submission> findByUserUserIdAndProblemProblemIdOrderBySubmittedAtDesc(
            Long userId, Long problemId, Pageable pageable);

    // Count total submissions by user
    long countByUserUserId(Long userId);

    // Count accepted submissions by user
    long countByUserUserIdAndStatus(Long userId, String status);

    // Count distinct problems solved (accepted) by user
    @Query("SELECT COUNT(DISTINCT s.problem.problemId) FROM Submission s WHERE s.user.userId = :userId AND s.status = 'ACCEPTED'")
    long countDistinctProblemsSolvedByUser(@Param("userId") Long userId);
}
