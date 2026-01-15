package com.learnmatrix.repository;

import com.learnmatrix.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
@Transactional
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("SELECT m FROM ChatMessage m WHERE (m.sender = ?1 AND m.recipient = ?2) OR (m.sender = ?2 AND m.recipient = ?1) ORDER BY m.timestamp ASC")
    List<ChatMessage> findChatHistory(String user1, String user2);

    List<ChatMessage> findByRecipientAndType(String recipient, String type);

    @Query("SELECT DISTINCT CASE WHEN m.sender = ?1 THEN m.recipient ELSE m.sender END FROM ChatMessage m WHERE m.sender = ?1 OR m.recipient = ?1")
    List<String> findRecentChatParticipants(String username);

    @Modifying
    @Query("UPDATE ChatMessage m SET m.isRead = true WHERE m.sender = ?1 AND m.recipient = ?2")
    int markMessagesAsRead(String sender, String recipient);

    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.recipient = ?1 AND m.isRead = false")
    long countUnreadMessages(String username);

    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.sender = ?1 AND m.recipient = ?2 AND m.isRead = false")
    long countUnreadMessagesFromSender(String sender, String recipient);
}
