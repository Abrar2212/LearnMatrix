package com.learnmatrix.repository;

import com.learnmatrix.entity.FriendNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FriendNotificationRepository extends JpaRepository<FriendNotification, Long> {

    // Get all notifications for a user
    List<FriendNotification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId);

    // Get unread notifications for a user
    List<FriendNotification> findByRecipientIdAndIsReadFalseOrderByCreatedAtDesc(Long recipientId);

    // Count unread notifications
    Long countByRecipientIdAndIsReadFalse(Long recipientId);

    // Mark notification as read
    @Modifying
    @Query("UPDATE FriendNotification fn SET fn.isRead = true WHERE fn.notificationId = :notificationId")
    void markAsRead(@Param("notificationId") Long notificationId);

    // Mark all notifications as read for a user
    @Modifying
    @Query("UPDATE FriendNotification fn SET fn.isRead = true WHERE fn.recipientId = :recipientId")
    void markAllAsRead(@Param("recipientId") Long recipientId);

    // Delete notifications by friendship id
    void deleteByFriendshipId(Long friendshipId);
}
