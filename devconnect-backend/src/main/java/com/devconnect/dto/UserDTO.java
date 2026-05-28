package com.devconnect.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String bio;
    private String profilePicture;
    private String githubLink;
    private String role;
    private boolean online;
    private String linkedinLink;
    private String skills;
    private LocalDateTime lastSeen;
    private boolean emailVerified;
    private String avatarUrl;
    private LocalDateTime createdAt;
}
