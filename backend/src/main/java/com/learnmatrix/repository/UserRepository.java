package com.learnmatrix.repository;

import com.learnmatrix.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    Optional<User> findByUsernameOrEmail(String username, String email);

    Boolean existsByUsername(String username);

    Boolean existsByEmail(String email);

    // Search users by username or full name
    @Query("SELECT u FROM User u WHERE " +
            "LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<User> searchByUsernameOrFullName(@Param("query") String query);

    List<User> findByIsAdminTrue();

    List<User> findByIsContributorTrue();

    @Query("SELECT u FROM User u ORDER BY COALESCE(u.score, 0) DESC, COALESCE(u.totalXp, 0) DESC, u.userId ASC")
    List<User> findLeaderboardUsers(Pageable pageable);

    @Query("SELECT COUNT(u) + 1 FROM User u WHERE " +
            "COALESCE(u.score, 0) > :score " +
            "OR (COALESCE(u.score, 0) = :score AND COALESCE(u.totalXp, 0) > :totalXp) " +
            "OR (COALESCE(u.score, 0) = :score AND COALESCE(u.totalXp, 0) = :totalXp AND u.userId < :userId)")
    Long findUserRank(@Param("userId") Long userId,
                      @Param("score") Integer score,
                      @Param("totalXp") Integer totalXp);

    // Thresholds sit well above what ProfileService.shrinkImage outputs, so shrunk images are never picked again
    @Query(value = "SELECT user_id FROM users WHERE LENGTH(profile_picture_url) > 100000 OR LENGTH(cover_photo_url) > 500000", nativeQuery = true)
    List<Number> findIdsWithLargeImages();
}
