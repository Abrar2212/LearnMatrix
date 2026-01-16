package com.learnmatrix.repository;

import com.learnmatrix.entity.UserPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserPostRepository extends JpaRepository<UserPost, Long> {
    List<UserPost> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Pagination support for all posts
    Page<UserPost> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Search by userId with pagination
    Page<UserPost> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    // Search by multiple userIds with flexible sorting from Pageable
    Page<UserPost> findByUserIdIn(List<Long> userIds, Pageable pageable);

    // Search posts by title or content
    @Query("SELECT p FROM UserPost p WHERE LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.content) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<UserPost> searchByTitleOrContent(@Param("query") String query, Pageable pageable);
}
