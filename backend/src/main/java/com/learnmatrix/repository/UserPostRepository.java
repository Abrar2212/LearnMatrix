package com.learnmatrix.repository;

import com.learnmatrix.entity.UserPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserPostRepository extends JpaRepository<UserPost, Long> {
    List<UserPost> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Pagination support for all posts
    Page<UserPost> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Search by userId with pagination
    Page<UserPost> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    // Search by multiple userIds (for name search)
    Page<UserPost> findByUserIdInOrderByCreatedAtDesc(List<Long> userIds, Pageable pageable);
}
