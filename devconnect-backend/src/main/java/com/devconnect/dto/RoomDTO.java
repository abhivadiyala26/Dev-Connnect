package com.devconnect.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomDTO {
    private Long id;
    private String roomName;
    private String description;
    private String createdByUsername;
    private Long createdById;
    private int memberCount;
    private LocalDateTime createdAt;
    private boolean active;
    private String type;
    private int maxMembers;
    private String avatarUrl;
    private String tags;
}
