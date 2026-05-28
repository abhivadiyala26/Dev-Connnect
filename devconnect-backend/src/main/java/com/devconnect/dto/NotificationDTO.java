package com.devconnect.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private Long recipientId;
    private Long senderId;
    private String message;
    private boolean isRead;
    private String type;
    private Long referenceId;
    private LocalDateTime createdAt;
}
