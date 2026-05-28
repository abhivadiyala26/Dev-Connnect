package com.devconnect.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private Long userId;
    private String username;
    private String email;
    private String token;
    private String role;
    private boolean success;
    private String message;
    private String linkedinLink;
    private String skills;
    private String avatarUrl;
    private boolean emailVerified;
}
