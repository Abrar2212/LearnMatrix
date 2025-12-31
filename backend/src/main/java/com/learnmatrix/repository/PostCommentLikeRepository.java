package com.learnmatrix.repository;

import com.learnmatrix.entity.PostCommentLike;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PostCommentLikeRepository extends JpaRepository<PostCommentLike, Long> {
    boolean existsByCommentIdAndUserId(Long commentId, Long userId);

    void deleteByCommentIdAndUserId(Long commentId, Long userId);

    Optional<PostCommentLike> findByCommentIdAndUserId(Long commentId, Long userId);
}
