package com.devconnect.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageDTO {
    private Long id;
    private Long userId;
    private String username;
    private Long roomId;
    private String content;
    private String messageType;
    private LocalDateTime timestamp;
    private boolean edited;
    private LocalDateTime editedAt;
    private String profilePicture;
    private String language;
    private Long replyToId;
}
