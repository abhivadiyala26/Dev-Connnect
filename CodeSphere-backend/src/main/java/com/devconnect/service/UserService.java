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
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    public AuthResponse registerUser(RegisterRequest request) {
        log.info("Registering new user: {}", request.getUsername());

        // Validate password confirmation
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Passwords do not match")
                    .build();
        }

        // Check if user already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Username already taken")
                    .build();
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Email already registered")
                    .build();
        }

        try {
            User user = User.builder()
                    .username(request.getUsername())
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(User.Role.USER)
                    .build();

            User savedUser = userRepository.save(user);
            String token = jwtTokenProvider.generateToken(savedUser.getUsername());

            log.info("User registered successfully: {}", savedUser.getUsername());

            return AuthResponse.builder()
                    .userId(savedUser.getId())
                    .username(savedUser.getUsername())
                    .email(savedUser.getEmail())
                    .token(token)
                    .role(savedUser.getRole().toString())
                    .success(true)
                    .message("User registered successfully")
                    .build();
        } catch (Exception e) {
            log.error("Error during registration: {}", e.getMessage());
            return AuthResponse.builder()
                    .success(false)
                    .message("Registration failed: " + e.getMessage())
                    .build();
        }
    }

    public AuthResponse loginUser(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        try {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword())
            );

            String token = jwtTokenProvider.generateToken(user.getUsername());
            user.setOnline(true);
            userRepository.save(user);

            log.info("User logged in successfully: {}", user.getUsername());

            return AuthResponse.builder()
                    .userId(user.getId())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .token(token)
                    .role(user.getRole().toString())
                    .success(true)
                    .message("Login successful")
                    .build();
        } catch (Exception e) {
            log.error("Login failed: {}", e.getMessage());
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid email or password")
                    .build();
        }
    }

    public UserDTO getUserById(Long userId) {
        return userRepository.findById(userId)
                .map(this::convertToDTO)
                .orElse(null);
    }

    public UserDTO getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .map(this::convertToDTO)
                .orElse(null);
    }

    public UserDTO updateUserProfile(Long userId, UserDTO userDTO) {
        return userRepository.findById(userId)
                .map(user -> {
                    if (userDTO.getBio() != null) user.setBio(userDTO.getBio());
                    if (userDTO.getGithubLink() != null) user.setGithubLink(userDTO.getGithubLink());
                    if (userDTO.getProfilePicture() != null) user.setProfilePicture(userDTO.getProfilePicture());
                    User updated = userRepository.save(user);
                    return convertToDTO(updated);
                })
                .orElse(null);
    }

    public void setUserOnlineStatus(Long userId, boolean online) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setOnline(online);
            userRepository.save(user);
        });
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .bio(user.getBio())
                .profilePicture(user.getProfilePicture())
                .githubLink(user.getGithubLink())
                .role(user.getRole().toString())
                .online(user.isOnline())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
