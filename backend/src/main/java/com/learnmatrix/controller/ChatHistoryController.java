package com.learnmatrix.controller;

import com.learnmatrix.entity.ChatMessage;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.ChatMessageRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatHistoryController {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    @GetMapping("/history/{user1}/{user2}")
    public ResponseEntity<List<ChatMessage>> getChatHistory(@PathVariable String user1, @PathVariable String user2) {
        return ResponseEntity.ok(chatMessageRepository.findChatHistory(user1, user2));
    }

    @GetMapping("/users/{username}")
    public ResponseEntity<List<Map<String, Object>>> getChatUsers(@PathVariable String username) {
        List<String> participants = chatMessageRepository.findRecentChatParticipants(username);
        List<Map<String, Object>> result = new ArrayList<>();

        for (String p : participants) {
            Optional<User> userOpt = userRepository.findByUsername(p);
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("username", p);

            if (userOpt.isPresent()) {
                userMap.put("id", userOpt.get().getUserId());
                userMap.put("avatar", userOpt.get().getProfilePictureUrl());
                userMap.put("fullName", userOpt.get().getFullName());
            }

            // Get last message for this conversation
            List<ChatMessage> chatHistory = chatMessageRepository.findChatHistory(username, p);
            if (!chatHistory.isEmpty()) {
                ChatMessage lastMessage = chatHistory.get(chatHistory.size() - 1);
                userMap.put("lastMessage", lastMessage.getContent());
                userMap.put("lastMessageTime", lastMessage.getTimestamp());
                userMap.put("lastMessageType", lastMessage.getType());
            }

            // Get unread count from this participant
            long unreadCount = chatMessageRepository.countUnreadMessagesFromSender(p, username);
            userMap.put("unreadCount", unreadCount);

            result.add(userMap);
        }

        return ResponseEntity.ok(result);
    }

    @PostMapping("/mark-read/{sender}/{recipient}")
    public ResponseEntity<Void> markMessagesAsRead(@PathVariable String sender, @PathVariable String recipient) {
        chatMessageRepository.markMessagesAsRead(sender, recipient);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/unread-count/{username}")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@PathVariable String username) {
        long count = chatMessageRepository.countUnreadMessages(username);
        return ResponseEntity.ok(Map.of("count", count));
    }
}
