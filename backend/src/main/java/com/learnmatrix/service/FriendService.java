package com.learnmatrix.service;

import com.learnmatrix.dto.FriendDTO;
import com.learnmatrix.dto.FriendNotificationDTO;
import com.learnmatrix.entity.FriendNotification;
import com.learnmatrix.entity.Notification;
import com.learnmatrix.entity.User;
import com.learnmatrix.entity.UserFriend;
import com.learnmatrix.entity.UserFriend.FriendshipStatus;
import com.learnmatrix.entity.FriendNotification.NotificationType;
import com.learnmatrix.repository.FriendNotificationRepository;
import com.learnmatrix.repository.UserFriendRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final UserFriendRepository userFriendRepository;
    private final FriendNotificationRepository friendNotificationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    // Send friend request
    @Transactional
    public FriendDTO sendFriendRequest(Long userId, Long friendId) {
        // Validate users exist
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User friend = userRepository.findById(friendId)
                .orElseThrow(() -> new RuntimeException("Friend not found"));

        // Check if they're the same user
        if (userId.equals(friendId)) {
            throw new RuntimeException("Cannot send friend request to yourself");
        }

        // Check if friendship already exists
        Optional<UserFriend> existingFriendship = userFriendRepository.findFriendship(userId, friendId);
        if (existingFriendship.isPresent()) {
            UserFriend friendship = existingFriendship.get();
            if (friendship.getStatus() == FriendshipStatus.PENDING) {
                throw new RuntimeException("Friend request already pending");
            } else if (friendship.getStatus() == FriendshipStatus.ACCEPTED) {
                throw new RuntimeException("Already friends");
            } else if (friendship.getStatus() == FriendshipStatus.BLOCKED) {
                throw new RuntimeException("Cannot send friend request");
            }
        }

        // Create new friend request
        UserFriend userFriend = new UserFriend();
        userFriend.setUserId(userId);
        userFriend.setFriendId(friendId);
        userFriend.setStatus(FriendshipStatus.PENDING);
        userFriend.setActionUserId(userId);
        userFriend.setCreatedAt(LocalDateTime.now());

        userFriend = userFriendRepository.save(userFriend);

        // Create notification (Legacy)
        FriendNotification notification = new FriendNotification();
        notification.setFriendshipId(userFriend.getFriendshipId());
        notification.setRecipientId(friendId);
        notification.setSenderId(userId);
        notification.setNotificationType(NotificationType.FRIEND_REQUEST);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        friendNotificationRepository.save(notification);

        // Create generic notification (Real-time + Polling)
        notificationService.createNotification(
                friendId,
                userId,
                Notification.NotificationType.FRIEND_REQUEST,
                "FRIENDSHIP",
                userFriend.getFriendshipId(),
                "sent you a friend request");

        return convertToDTO(userFriend, friend, userId);
    }

    // Accept friend request
    @Transactional
    public FriendDTO acceptFriendRequest(Long userId, Long friendshipId) {
        UserFriend friendship = userFriendRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friend request not found"));

        // Validate user is the recipient
        if (!friendship.getFriendId().equals(userId)) {
            throw new RuntimeException("Not authorized to accept this request");
        }

        // Validate status is pending
        if (friendship.getStatus() != FriendshipStatus.PENDING) {
            throw new RuntimeException("Friend request is not pending");
        }

        // Update status
        friendship.setStatus(FriendshipStatus.ACCEPTED);
        friendship.setActionUserId(userId);
        friendship.setUpdatedAt(LocalDateTime.now());
        friendship = userFriendRepository.save(friendship);

        // Create notification for requester (Legacy)
        FriendNotification notification = new FriendNotification();
        notification.setFriendshipId(friendship.getFriendshipId());
        notification.setRecipientId(friendship.getUserId());
        notification.setSenderId(userId);
        notification.setNotificationType(NotificationType.FRIEND_ACCEPTED);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        friendNotificationRepository.save(notification);

        // Create generic notification (Real-time + Polling)
        notificationService.createNotification(
                friendship.getUserId(),
                userId,
                Notification.NotificationType.FRIEND_ACCEPTED,
                "FRIENDSHIP",
                friendship.getFriendshipId(),
                "accepted your friend request");

        User friend = userRepository.findById(friendship.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return convertToDTO(friendship, friend, userId);
    }

    // Reject friend request
    @Transactional
    public void rejectFriendRequest(Long userId, Long friendshipId) {
        UserFriend friendship = userFriendRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friend request not found"));

        // Validate user is the recipient
        if (!friendship.getFriendId().equals(userId)) {
            throw new RuntimeException("Not authorized to reject this request");
        }

        // Validate status is pending
        if (friendship.getStatus() != FriendshipStatus.PENDING) {
            throw new RuntimeException("Friend request is not pending");
        }

        // Update status
        friendship.setStatus(FriendshipStatus.REJECTED);
        friendship.setActionUserId(userId);
        friendship.setUpdatedAt(LocalDateTime.now());
        userFriendRepository.save(friendship);

        // Create notification for requester (Legacy)
        FriendNotification notification = new FriendNotification();
        notification.setFriendshipId(friendship.getFriendshipId());
        notification.setRecipientId(friendship.getUserId());
        notification.setSenderId(userId);
        notification.setNotificationType(NotificationType.FRIEND_REJECTED);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        friendNotificationRepository.save(notification);

        // Create generic notification (Real-time + Polling)
        notificationService.createNotification(
                friendship.getUserId(),
                userId,
                Notification.NotificationType.FRIEND_REJECTED,
                "FRIENDSHIP",
                friendship.getFriendshipId(),
                "rejected your friend request");
    }

    // Remove friend/Cancel request
    @Transactional
    public void removeFriend(Long userId, Long friendshipId) {
        UserFriend friendship = userFriendRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friendship not found"));

        // Validate user is part of this friendship
        if (!friendship.getUserId().equals(userId) && !friendship.getFriendId().equals(userId)) {
            throw new RuntimeException("Not authorized to remove this friendship");
        }

        // Delete notifications related to this friendship
        friendNotificationRepository.deleteByFriendshipId(friendshipId);

        // Delete friendship
        userFriendRepository.delete(friendship);
    }

    // Block user
    @Transactional
    public void blockUser(Long userId, Long friendId) {
        // Check if friendship exists
        Optional<UserFriend> existingFriendship = userFriendRepository.findFriendship(userId, friendId);

        UserFriend friendship;
        if (existingFriendship.isPresent()) {
            friendship = existingFriendship.get();
            friendship.setStatus(FriendshipStatus.BLOCKED);
            friendship.setActionUserId(userId);
            friendship.setUpdatedAt(LocalDateTime.now());
        } else {
            friendship = new UserFriend();
            friendship.setUserId(userId);
            friendship.setFriendId(friendId);
            friendship.setStatus(FriendshipStatus.BLOCKED);
            friendship.setActionUserId(userId);
            friendship.setCreatedAt(LocalDateTime.now());
        }

        userFriendRepository.save(friendship);
    }

    // Get all friends (accepted)
    public List<FriendDTO> getFriends(Long userId) {
        List<UserFriend> friendships = userFriendRepository.findAllFriendsByStatus(userId, FriendshipStatus.ACCEPTED);
        return friendships.stream()
                .map(friendship -> {
                    Long friendId = friendship.getUserId().equals(userId)
                            ? friendship.getFriendId()
                            : friendship.getUserId();
                    User friend = userRepository.findById(friendId)
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    return convertToDTO(friendship, friend, userId);
                })
                .collect(Collectors.toList());
    }

    // Get pending requests received
    public List<FriendDTO> getPendingRequestsReceived(Long userId) {
        List<UserFriend> requests = userFriendRepository.findPendingRequestsReceived(userId);
        return requests.stream()
                .map(request -> {
                    User requester = userRepository.findById(request.getUserId())
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    return convertToDTO(request, requester, userId);
                })
                .collect(Collectors.toList());
    }

    // Get pending requests sent
    public List<FriendDTO> getPendingRequestsSent(Long userId) {
        List<UserFriend> requests = userFriendRepository.findPendingRequestsSent(userId);
        return requests.stream()
                .map(request -> {
                    User friend = userRepository.findById(request.getFriendId())
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    return convertToDTO(request, friend, userId);
                })
                .collect(Collectors.toList());
    }

    // Get friend count
    public Long getFriendCount(Long userId) {
        return userFriendRepository.countFriends(userId);
    }

    // Check if users are friends
    public boolean areFriends(Long userId, Long friendId) {
        return userFriendRepository.areFriends(userId, friendId);
    }

    // Get friendship status
    public String getFriendshipStatus(Long userId, Long friendId) {
        Optional<UserFriend> friendship = userFriendRepository.findFriendship(userId, friendId);
        if (friendship.isEmpty()) {
            return "NONE";
        }

        UserFriend uf = friendship.get();
        if (uf.getStatus() == FriendshipStatus.ACCEPTED) {
            return "FRIENDS";
        } else if (uf.getStatus() == FriendshipStatus.PENDING) {
            if (uf.getUserId().equals(userId)) {
                return "PENDING_SENT";
            } else {
                return "PENDING_RECEIVED";
            }
        } else if (uf.getStatus() == FriendshipStatus.BLOCKED) {
            return "BLOCKED";
        } else if (uf.getStatus() == FriendshipStatus.REJECTED) {
            return "REJECTED";
        }

        return "NONE";
    }

    // Get all notifications
    public List<FriendNotificationDTO> getNotifications(Long userId) {
        List<FriendNotification> notifications = friendNotificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertNotificationToDTO)
                .collect(Collectors.toList());
    }

    // Get unread notifications
    public List<FriendNotificationDTO> getUnreadNotifications(Long userId) {
        List<FriendNotification> notifications = friendNotificationRepository
                .findByRecipientIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertNotificationToDTO)
                .collect(Collectors.toList());
    }

    // Get unread notification count
    public Long getUnreadNotificationCount(Long userId) {
        return friendNotificationRepository.countByRecipientIdAndIsReadFalse(userId);
    }

    // Mark notification as read
    @Transactional
    public void markNotificationAsRead(Long notificationId) {
        friendNotificationRepository.markAsRead(notificationId);
    }

    // Mark all notifications as read
    @Transactional
    public void markAllNotificationsAsRead(Long userId) {
        friendNotificationRepository.markAllAsRead(userId);
    }

    // Helper method to convert entity to DTO
    private FriendDTO convertToDTO(UserFriend friendship, User friend, Long currentUserId) {
        return FriendDTO.builder()
                .friendshipId(friendship.getFriendshipId())
                .userId(friend.getUserId())
                .username(friend.getUsername())
                .fullName(friend.getFullName())
                .email(friend.getEmail())
                .profilePictureUrl(friend.getProfilePictureUrl())
                .coverPhotoUrl(friend.getCoverPhotoUrl())
                .bio(friend.getBio())
                .title(friend.getTitle())
                .status(friendship.getStatus())
                .createdAt(friendship.getCreatedAt())
                .updatedAt(friendship.getUpdatedAt())
                .isRequester(friendship.getUserId().equals(currentUserId))
                .score(friend.getScore() != null ? friend.getScore() : 0)
                .build();
    }

    // Helper method to convert notification entity to DTO
    private FriendNotificationDTO convertNotificationToDTO(FriendNotification notification) {
        User sender = userRepository.findById(notification.getSenderId())
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        return FriendNotificationDTO.builder()
                .notificationId(notification.getNotificationId())
                .friendshipId(notification.getFriendshipId())
                .senderId(notification.getSenderId())
                .senderUsername(sender.getUsername())
                .senderFullName(sender.getFullName())
                .senderProfilePictureUrl(sender.getProfilePictureUrl())
                .notificationType(notification.getNotificationType())
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
