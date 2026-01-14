package com.learnmatrix.controller;

import com.learnmatrix.dto.ApiResponse;
import com.learnmatrix.dto.FriendDTO;
import com.learnmatrix.dto.FriendNotificationDTO;
import com.learnmatrix.dto.FriendRequestDTO;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import com.learnmatrix.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class FriendController {

    private final FriendService friendService;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    // Extract user ID from auth header
    private Long extractUserIdFromAuth(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }

        // Extract token
        String token = authHeader.substring(7);

        // First try: dummy token format "dummy-jwt-token-{userId}"
        if (token.startsWith("dummy-jwt-token-")) {
            try {
                return Long.parseLong(token.replace("dummy-jwt-token-", ""));
            } catch (NumberFormatException e) {
                // Continue to try JWT parsing
            }
        }

        // Second try: Real JWT token - extract username and find user
        try {
            if (jwtTokenProvider.validateToken(token)) {
                String username = jwtTokenProvider.getUsernameFromToken(token);
                Optional<User> user = userRepository.findByUsername(username);
                return user.map(User::getUserId).orElse(null);
            }
        } catch (Exception e) {
            System.err.println("Error extracting user ID from token: " + e.getMessage());
        }

        return null;
    }

    // Send friend request
    @PostMapping("/request")
    public ResponseEntity<?> sendFriendRequest(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody FriendRequestDTO request) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            FriendDTO friend = friendService.sendFriendRequest(userId, request.getFriendId());
            return ResponseEntity.ok(new ApiResponse<>(true, "Friend request sent successfully", friend));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Accept friend request
    @PutMapping("/accept/{friendshipId}")
    public ResponseEntity<?> acceptFriendRequest(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendshipId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            FriendDTO friend = friendService.acceptFriendRequest(userId, friendshipId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Friend request accepted", friend));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Reject friend request
    @PutMapping("/reject/{friendshipId}")
    public ResponseEntity<?> rejectFriendRequest(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendshipId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            friendService.rejectFriendRequest(userId, friendshipId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Friend request rejected", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Remove friend or cancel request
    @DeleteMapping("/{friendshipId}")
    public ResponseEntity<?> removeFriend(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendshipId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            friendService.removeFriend(userId, friendshipId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Friend removed successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Block user
    @PostMapping("/block/{friendId}")
    public ResponseEntity<?> blockUser(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            friendService.blockUser(userId, friendId);
            return ResponseEntity.ok(new ApiResponse<>(true, "User blocked successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get all friends
    @GetMapping
    public ResponseEntity<?> getFriends(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            List<FriendDTO> friends = friendService.getFriends(userId);
            return ResponseEntity.ok(friends);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get pending requests received
    @GetMapping("/requests/received")
    public ResponseEntity<?> getPendingRequestsReceived(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            List<FriendDTO> requests = friendService.getPendingRequestsReceived(userId);
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get pending requests sent
    @GetMapping("/requests/sent")
    public ResponseEntity<?> getPendingRequestsSent(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            List<FriendDTO> requests = friendService.getPendingRequestsSent(userId);
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get friend count
    @GetMapping("/count")
    public ResponseEntity<?> getFriendCount(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            Long count = friendService.getFriendCount(userId);
            Map<String, Long> response = new HashMap<>();
            response.put("count", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Check friendship status
    @GetMapping("/status/{friendId}")
    public ResponseEntity<?> getFriendshipStatus(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            String status = friendService.getFriendshipStatus(userId, friendId);
            Map<String, String> response = new HashMap<>();
            response.put("status", status);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get all notifications
    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            List<FriendNotificationDTO> notifications = friendService.getNotifications(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get unread notifications
    @GetMapping("/notifications/unread")
    public ResponseEntity<?> getUnreadNotifications(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            List<FriendNotificationDTO> notifications = friendService.getUnreadNotifications(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Get unread notification count
    @GetMapping("/notifications/unread/count")
    public ResponseEntity<?> getUnreadNotificationCount(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            Long count = friendService.getUnreadNotificationCount(userId);
            Map<String, Long> response = new HashMap<>();
            response.put("count", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Mark notification as read
    @PutMapping("/notifications/{notificationId}/read")
    public ResponseEntity<?> markNotificationAsRead(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long notificationId) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            friendService.markNotificationAsRead(notificationId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Notification marked as read", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    // Mark all notifications as read
    @PutMapping("/notifications/read-all")
    public ResponseEntity<?> markAllNotificationsAsRead(
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = extractUserIdFromAuth(authHeader);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Unauthorized", null));
            }

            friendService.markAllNotificationsAsRead(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "All notifications marked as read", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
}
