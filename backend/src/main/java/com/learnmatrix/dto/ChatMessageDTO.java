package com.learnmatrix.dto;

import com.learnmatrix.entity.MessageType;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDTO {
    private String sender;
    private String recipient;
    private String content;
    private MessageType type;
    private LocalDateTime timestamp;
}
