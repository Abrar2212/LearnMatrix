package com.learnmatrix.service;

import com.learnmatrix.dto.NotificationDTO;
import com.learnmatrix.entity.Notification;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.NotificationRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void createNotification(Long userId, Long actorId, Notification.NotificationType type,
            String entityType, Long entityId, String message) {
        // Don't create notification if user is acting on their own content
        // Exception: System/Admin notifications where we might use self as actor
        if (userId.equals(actorId) &&
                !type.equals(Notification.NotificationType.APP_APPROVED) &&
                !type.equals(Notification.NotificationType.APP_REJECTED) &&
                !type.equals(Notification.NotificationType.PROB_APPROVED) &&
                !type.equals(Notification.NotificationType.PROB_REJECTED)) {
            return;
        }

        // Check if notification already exists (prevent duplicates)
        boolean exists = notificationRepository.existsByUserIdAndActorIdAndTypeAndEntityTypeAndEntityId(
                userId, actorId, type, entityType, entityId);

        if (exists) {
            return;
        }

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setActorId(actorId);
        notification.setType(type);
        notification.setEntityType(entityType);
        notification.setEntityId(entityId);
        notification.setMessage(message);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());

        Notification savedNotification = notificationRepository.save(notification);

        // Send real-time notification
        userRepository.findById(userId).ifPresent(user -> {
            NotificationDTO dto = convertToDTO(savedNotification);
            System.out.println("Sending notification to user: " + user.getUsername() + ", type: " + type);
            try {
                messagingTemplate.convertAndSendToUser(
                        user.getUsername(),
                        "/queue/notifications",
                        dto);
                System.out.println(
                        "Notification sent via WebSocket to /user/" + user.getUsername() + "/queue/notifications");
            } catch (Exception e) {
                System.err.println("Failed to send WebSocket notification: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }

    public List<NotificationDTO> getNotifications(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<NotificationDTO> getUnreadNotifications(Long userId) {
        List<Notification> notifications = notificationRepository
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.markAsRead(notificationId);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }

    @Transactional
    public void deleteByEntity(String entityType, Long entityId) {
        notificationRepository.deleteByEntityTypeAndEntityId(entityType, entityId);
    }

    private NotificationDTO convertToDTO(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setNotificationId(notification.getNotificationId());
        dto.setUserId(notification.getUserId());
        dto.setActorId(notification.getActorId());
        dto.setType(notification.getType().name());
        dto.setEntityType(notification.getEntityType());
        dto.setEntityId(notification.getEntityId());
        dto.setMessage(notification.getMessage());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt().toString());

        // Fetch actor information
        userRepository.findById(notification.getActorId()).ifPresent(actor -> {
            dto.setActorUsername(actor.getUsername());
            dto.setActorFullName(actor.getFullName());
            dto.setActorProfilePicture(actor.getProfilePictureUrl());
        });

        return dto;
    }
}
