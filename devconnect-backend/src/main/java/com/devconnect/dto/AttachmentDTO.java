package com.devconnect.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttachmentDTO {
    private Long id;
    private String fileName;
    private String fileType;
    private String fileUrl;
    private Long messageId;
    private Long taskId;
    private Long uploadedById;
    private LocalDateTime uploadedAt;
}
