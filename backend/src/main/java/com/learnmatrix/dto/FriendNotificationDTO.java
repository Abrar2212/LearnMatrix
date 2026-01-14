package com.learnmatrix.dto;

import com.learnmatrix.entity.FriendNotification.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FriendNotificationDTO {
    private Long notificationId;
    private Long friendshipId;
    private Long senderId;
    private String senderUsername;
    private String senderFullName;
    private String senderProfilePictureUrl;
    private NotificationType notificationType;
    private Boolean isRead;
    private LocalDateTime createdAt;
}
