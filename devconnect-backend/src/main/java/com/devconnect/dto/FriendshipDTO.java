package com.devconnect.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FriendshipDTO {
    private Long id;
    private Long requesterId;
    private String requesterUsername;
    private String requesterAvatarUrl;
    private Long addresseeId;
    private String addresseeUsername;
    private String addresseeAvatarUrl;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
