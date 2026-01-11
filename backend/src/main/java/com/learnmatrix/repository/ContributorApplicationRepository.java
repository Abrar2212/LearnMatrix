package com.learnmatrix.repository;

import com.learnmatrix.entity.ContributorApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContributorApplicationRepository extends JpaRepository<ContributorApplication, Long> {

    List<ContributorApplication> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ContributorApplication> findByStatusOrderByCreatedAtDesc(ContributorApplication.ApplicationStatus status);

    Optional<ContributorApplication> findTopByUserIdAndStatusOrderByCreatedAtDesc(
            Long userId, ContributorApplication.ApplicationStatus status);

    boolean existsByUserIdAndStatus(Long userId, ContributorApplication.ApplicationStatus status);
}
