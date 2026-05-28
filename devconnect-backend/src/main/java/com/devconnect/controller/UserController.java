package com.devconnect.controller;

import com.devconnect.dto.UserDTO;
import com.devconnect.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User profile management endpoints")
@SecurityRequirement(name = "bearer-jwt")
public class UserController {

    private final UserService userService;

    @GetMapping("/profile/{id}")
    @Operation(summary = "Get user profile")
    public ResponseEntity<UserDTO> getUserProfile(
            @PathVariable Long id
    ) {

        UserDTO user = userService.getUserById(id);

        return user != null
                ? ResponseEntity.ok(user)
                : ResponseEntity.notFound().build();
    }

    @GetMapping("/username/{username}")
    @Operation(summary = "Get user by username")
    public ResponseEntity<UserDTO> getUserByUsername(
            @PathVariable String username
    ) {

        UserDTO user = userService.getUserByUsername(username);

        return user != null
                ? ResponseEntity.ok(user)
                : ResponseEntity.notFound().build();
    }

    @PutMapping("/profile/{id}")
    @Operation(summary = "Update user profile")
    public ResponseEntity<UserDTO> updateProfile(
            @PathVariable Long id,
            @RequestBody UserDTO userDTO
    ) {

        UserDTO updatedUser =
                userService.updateUserProfile(id, userDTO);

        return updatedUser != null
                ? ResponseEntity.ok(updatedUser)
                : ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/online")
    @Operation(summary = "Set user online status")
    public ResponseEntity<Void> setOnlineStatus(
            @PathVariable Long id,
            @RequestParam boolean online
    ) {

        userService.setUserOnlineStatus(id, online);

        return ResponseEntity.ok().build();
    }

    @GetMapping
    @Operation(summary = "Get all users or filter by skill")
    public ResponseEntity<java.util.List<UserDTO>> getUsers(@RequestParam(required = false) String skill) {
        if (skill != null && !skill.isEmpty()) {
            return ResponseEntity.ok(userService.searchBySkills(skill));
        }
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/online")
    @Operation(summary = "Get online users")
    public ResponseEntity<java.util.List<UserDTO>> getOnlineUsers() {
        return ResponseEntity.ok(userService.getOnlineUsers());
    }

    @PutMapping("/{id}/skills")
    @Operation(summary = "Update user skills")
    public ResponseEntity<UserDTO> updateSkills(@PathVariable Long id, @RequestBody String skills) {
        return ResponseEntity.ok(userService.updateSkills(id, skills));
    }

    @GetMapping("/{id}/activity")
    @Operation(summary = "Get user activity log")
    public ResponseEntity<java.util.List<String>> getActivityLog(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getActivityLog(id));
    }
}