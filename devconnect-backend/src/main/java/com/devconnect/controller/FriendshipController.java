package com.devconnect.controller;

import com.devconnect.dto.FriendshipDTO;
import com.devconnect.entity.User;
import com.devconnect.repository.UserRepository;
import com.devconnect.service.FriendshipService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendshipController {

    private final FriendshipService friendshipService;
    private final UserRepository userRepository;

    @PostMapping("/request/{addresseeId}")
    public ResponseEntity<FriendshipDTO> sendFriendRequest(@PathVariable Long addresseeId) {
        Long requesterId = getUserIdFromContext();
        return ResponseEntity.ok(friendshipService.sendFriendRequest(requesterId, addresseeId));
    }

    @PutMapping("/accept/{id}")
    public ResponseEntity<FriendshipDTO> acceptFriendRequest(@PathVariable Long id) {
        return ResponseEntity.ok(friendshipService.acceptFriendRequest(id));
    }

    @PutMapping("/reject/{id}")
    public ResponseEntity<Void> rejectFriendRequest(@PathVariable Long id) {
        friendshipService.rejectFriendRequest(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/block/{userId}")
    public ResponseEntity<FriendshipDTO> blockUser(@PathVariable Long userId) {
        Long currentUserId = getUserIdFromContext();
        return ResponseEntity.ok(friendshipService.blockUser(currentUserId, userId));
    }

    @GetMapping
    public ResponseEntity<List<FriendshipDTO>> getFriends() {
        Long userId = getUserIdFromContext();
        return ResponseEntity.ok(friendshipService.getFriends(userId));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<FriendshipDTO>> getPendingRequests() {
        Long userId = getUserIdFromContext();
        return ResponseEntity.ok(friendshipService.getPendingRequests(userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFriendship(@PathVariable Long id) {
        friendshipService.removeFriendship(id);
        return ResponseEntity.ok().build();
    }

    private Long getUserIdFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }
}
