package com.learnmatrix.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_id")
    private Long notificationId;

    @Column(name = "user_id", nullable = false)
    private Long userId; // Recipient of the notification

    @Column(name = "actor_id", nullable = false)
    private Long actorId; // User who triggered the notification

    @Column(name = "type", nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private NotificationType type;

    @Column(name = "entity_type", length = 50)
    private String entityType; // POST, COMMENT, REPLY

    @Column(name = "entity_id")
    private Long entityId; // ID of post, comment, or reply

    @Column(name = "message", length = 500)
    private String message; // Descriptive notification message

    @Column(name = "is_read")
    private Boolean isRead = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public enum NotificationType {
        FRIEND_REQUEST,
        FRIEND_ACCEPTED,
        FRIEND_REJECTED,
        BATTLE_INVITE,
        BATTLE_ACCEPTED,
        POST_LIKE,
        COMMENT_LIKE,
        POST_COMMENT,
        COMMENT_REPLY,
        CONTRIB_APP,
        APP_APPROVED,
        APP_REJECTED,
        CONTRIB_PROB,
        PROB_APPROVED,
        PROB_REJECTED
    }
}
