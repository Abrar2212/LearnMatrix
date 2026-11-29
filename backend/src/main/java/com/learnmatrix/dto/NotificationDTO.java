package com.learnmatrix.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {
    private Long notificationId;
    private Long userId;
    private Long actorId;
    private String actorUsername;
    private String actorFullName;
    private String actorProfilePicture;
    private String type; // NotificationType as string
    private String entityType; // POST, COMMENT, REPLY
    private Long entityId;
    private String message; // Notification message
    private Boolean isRead;
    private LocalDateTime createdAt;
}
