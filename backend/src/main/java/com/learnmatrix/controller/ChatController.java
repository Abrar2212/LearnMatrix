package com.learnmatrix.controller;

import com.learnmatrix.dto.ChatMessageDTO;
import com.learnmatrix.entity.ChatMessage;
import com.learnmatrix.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;

@Controller
@RequiredArgsConstructor
public class ChatController {

        private final SimpMessagingTemplate messagingTemplate;
        private final ChatMessageRepository chatMessageRepository;

        @MessageMapping("/chat.sendMessage")
        public void sendMessage(@Payload ChatMessageDTO chatMessageDTO) {
                try {
                        ChatMessage chatMessage = ChatMessage.builder()
                                        .sender(chatMessageDTO.getSender())
                                        .recipient(chatMessageDTO.getRecipient())
                                        .content(chatMessageDTO.getContent())
                                        .type(chatMessageDTO.getType())
                                        .timestamp(LocalDateTime.now())
                                        .isRead(false) // Explicitly set as unread
                                        .build();

                        // Save to database first
                        ChatMessage saved = chatMessageRepository.save(chatMessage);
                        System.out.println("Message saved to DB: " + saved.getId());

                        chatMessageDTO.setTimestamp(saved.getTimestamp());

                        // Send to recipient
                        messagingTemplate.convertAndSendToUser(
                                        chatMessageDTO.getRecipient(),
                                        "/queue/messages",
                                        chatMessageDTO);
                        System.out.println("Message sent to recipient: " + chatMessageDTO.getRecipient());

                        // Send back to sender for confirmation/sync
                        messagingTemplate.convertAndSendToUser(
                                        chatMessageDTO.getSender(),
                                        "/queue/messages",
                                        chatMessageDTO);
                        System.out.println("Message confirmation sent to sender: " + chatMessageDTO.getSender());

                } catch (Exception e) {
                        System.err.println("Error processing message: " + e.getMessage());
                        e.printStackTrace();
                }
        }
}
