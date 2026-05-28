package com.devconnect.service;

import com.devconnect.dto.AuthResponse;
import com.devconnect.dto.LoginRequest;
import com.devconnect.dto.RegisterRequest;
import com.devconnect.dto.UserDTO;
import com.devconnect.entity.User;
import com.devconnect.repository.UserRepository;
import com.devconnect.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    public AuthResponse registerUser(RegisterRequest request) {
        log.info("Registering new user: {}", request.getUsername());

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return AuthResponse.builder().success(false).message("Passwords do not match").build();
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            return AuthResponse.builder().success(false).message("Username already taken").build();
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return AuthResponse.builder().success(false).message("Email already registered").build();
        }

        try {
            String verificationToken = UUID.randomUUID().toString();
            User user = User.builder()
                    .username(request.getUsername())
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(User.Role.USER)
                    .verificationToken(verificationToken)
                    .emailVerified(false)
                    .build();

            User savedUser = userRepository.save(user);

            // Send verification email
            emailService.sendVerificationEmail(savedUser.getEmail(), verificationToken);

            String token = jwtTokenProvider.generateToken(savedUser.getUsername());

            log.info("User registered successfully: {}", savedUser.getUsername());

            return buildAuthResponse(savedUser, token, "User registered successfully");
        } catch (Exception e) {
            log.error("Error during registration: {}", e.getMessage());
            return AuthResponse.builder().success(false).message("Registration failed").build();
        }
    }

    public AuthResponse loginUser(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        try {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (user.isAccountLocked()) {
                return AuthResponse.builder().success(false).message("Account is locked").build();
            }

            try {
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword())
                );
            } catch (Exception e) {
                user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
                if (user.getFailedLoginAttempts() >= 5) {
                    user.setAccountLocked(true);
                }
                userRepository.save(user);
                return AuthResponse.builder().success(false).message("Invalid email or password").build();
            }

            user.setFailedLoginAttempts(0);
            user.setOnline(true);
            user.setLastSeen(LocalDateTime.now());
            userRepository.save(user);

            String token = jwtTokenProvider.generateToken(user.getUsername());

            return buildAuthResponse(user, token, "Login successful");

        } catch (Exception e) {
            log.error("Login failed: {}", e.getMessage());
            return AuthResponse.builder().success(false).message("Invalid email or password").build();
        }
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<UserDTO> searchBySkills(String skill) {
        return userRepository.findBySkillsContaining(skill).stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<UserDTO> getOnlineUsers() {
        return userRepository.findAllByOnlineTrue().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public UserDTO getUserById(Long userId) {
        return userRepository.findById(userId).map(this::convertToDTO).orElse(null);
    }

    public UserDTO getUserByUsername(String username) {
        return userRepository.findByUsername(username).map(this::convertToDTO).orElse(null);
    }

    public UserDTO updateUserProfile(Long userId, UserDTO userDTO) {
        return userRepository.findById(userId).map(user -> {
            if (userDTO.getBio() != null) user.setBio(userDTO.getBio());
            if (userDTO.getGithubLink() != null) user.setGithubLink(userDTO.getGithubLink());
            if (userDTO.getLinkedinLink() != null) user.setLinkedinLink(userDTO.getLinkedinLink());
            if (userDTO.getProfilePicture() != null) user.setProfilePicture(userDTO.getProfilePicture());
            if (userDTO.getAvatarUrl() != null) user.setAvatarUrl(userDTO.getAvatarUrl());
            User updated = userRepository.save(user);
            return convertToDTO(updated);
        }).orElse(null);
    }

    public UserDTO updateSkills(Long userId, String skills) {
        return userRepository.findById(userId).map(user -> {
            user.setSkills(skills);
            return convertToDTO(userRepository.save(user));
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public void setUserOnlineStatus(Long userId, boolean online) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setOnline(online);
            if (!online) {
                user.setLastSeen(LocalDateTime.now());
            }
            userRepository.save(user);
        });
    }

    public void lockAccount(Long userId, boolean lock) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setAccountLocked(lock);
            if (!lock) {
                user.setFailedLoginAttempts(0);
            }
            userRepository.save(user);
        });
    }

    public void toggleLock(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setAccountLocked(!user.isAccountLocked());
            if (!user.isAccountLocked()) {
                user.setFailedLoginAttempts(0);
            }
            userRepository.save(user);
        });
    }

    public boolean verifyEmail(String token) {
        return userRepository.findByVerificationToken(token).map(user -> {
            user.setEmailVerified(true);
            user.setVerificationToken(null);
            userRepository.save(user);
            return true;
        }).orElse(false);
    }

    public void forgotPassword(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetPasswordToken(token);
            userRepository.save(user);
            emailService.sendPasswordResetEmail(user.getEmail(), token);
        });
    }

    public boolean resetPassword(String token, String newPassword) {
        return userRepository.findByResetPasswordToken(token).map(user -> {
            user.setPassword(passwordEncoder.encode(newPassword));
            user.setResetPasswordToken(null);
            userRepository.save(user);
            return true;
        }).orElse(false);
    }

    public List<String> getActivityLog(Long userId) {
        // Dummy implementation for activity log
        // In a real app, this would fetch from an ActivityLog entity
        return List.of("Logged in", "Updated profile", "Sent message");
    }

    private AuthResponse buildAuthResponse(User user, String token, String message) {
        return AuthResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .token(token)
                .role(user.getRole().toString())
                .linkedinLink(user.getLinkedinLink())
                .skills(user.getSkills())
                .avatarUrl(user.getAvatarUrl())
                .emailVerified(user.isEmailVerified())
                .success(true)
                .message(message)
                .build();
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .bio(user.getBio())
                .profilePicture(user.getProfilePicture())
                .githubLink(user.getGithubLink())
                .linkedinLink(user.getLinkedinLink())
                .skills(user.getSkills())
                .avatarUrl(user.getAvatarUrl())
                .lastSeen(user.getLastSeen())
                .emailVerified(user.isEmailVerified())
                .role(user.getRole().toString())
                .online(user.isOnline())
                .createdAt(user.getCreatedAt())
                .build();
    }
}