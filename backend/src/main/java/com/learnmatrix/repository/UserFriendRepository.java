package com.learnmatrix.repository;

import com.learnmatrix.entity.UserFriend;
import com.learnmatrix.entity.UserFriend.FriendshipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserFriendRepository extends JpaRepository<UserFriend, Long> {

    // Check if friendship exists between two users (in either direction)
    @Query("SELECT uf FROM UserFriend uf WHERE " +
           "(uf.userId = :userId AND uf.friendId = :friendId) OR " +
           "(uf.userId = :friendId AND uf.friendId = :userId)")
    Optional<UserFriend> findFriendship(@Param("userId") Long userId, 
                                        @Param("friendId") Long friendId);

    // Get all friends (accepted) for a user
    @Query("SELECT uf FROM UserFriend uf WHERE " +
           "(uf.userId = :userId OR uf.friendId = :userId) AND " +
           "uf.status = :status")
    List<UserFriend> findAllFriendsByStatus(@Param("userId") Long userId, 
                                            @Param("status") FriendshipStatus status);

    // Get pending friend requests received by a user
    @Query("SELECT uf FROM UserFriend uf WHERE " +
           "uf.friendId = :userId AND uf.status = 'PENDING'")
    List<UserFriend> findPendingRequestsReceived(@Param("userId") Long userId);

    // Get pending friend requests sent by a user
    @Query("SELECT uf FROM UserFriend uf WHERE " +
           "uf.userId = :userId AND uf.status = 'PENDING'")
    List<UserFriend> findPendingRequestsSent(@Param("userId") Long userId);

    // Count friends
    @Query("SELECT COUNT(uf) FROM UserFriend uf WHERE " +
           "(uf.userId = :userId OR uf.friendId = :userId) AND " +
           "uf.status = 'ACCEPTED'")
    Long countFriends(@Param("userId") Long userId);

    // Check if users are friends
    @Query("SELECT CASE WHEN COUNT(uf) > 0 THEN true ELSE false END FROM UserFriend uf WHERE " +
           "(uf.userId = :userId AND uf.friendId = :friendId OR " +
           "uf.userId = :friendId AND uf.friendId = :userId) AND " +
           "uf.status = 'ACCEPTED'")
    boolean areFriends(@Param("userId") Long userId, @Param("friendId") Long friendId);

    // Get all friendships for a user (any status)
    @Query("SELECT uf FROM UserFriend uf WHERE " +
           "uf.userId = :userId OR uf.friendId = :userId")
    List<UserFriend> findAllByUserId(@Param("userId") Long userId);
}
