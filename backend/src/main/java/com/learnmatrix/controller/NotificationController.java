package com.learnmatrix.controller;

import com.learnmatrix.dto.NotificationDTO;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import com.learnmatrix.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getNotifications(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        List<NotificationDTO> notifications = notificationService.getNotifications(userId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread")
    public ResponseEntity<List<NotificationDTO>> getUnreadNotifications(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        List<NotificationDTO> notifications = notificationService.getUnreadNotifications(userId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        Long count = notificationService.getUnreadCount(userId);
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable Long notificationId,
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        notificationService.markAsRead(notificationId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            @RequestHeader("Authorization") String authHeader) {
        Long userId = extractUserIdFromAuth(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    private Long extractUserIdFromAuth(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }

        try {
            String token = authHeader.substring(7);
            if (!jwtTokenProvider.validateToken(token)) {
                return null;
            }

            String username = jwtTokenProvider.getUsernameFromToken(token);
            Optional<User> user = userRepository.findByUsername(username);
            return user.map(User::getUserId).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }
}
