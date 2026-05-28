package com.devconnect.controller;

import com.devconnect.dto.RoomDTO;
import com.devconnect.entity.User;
import com.devconnect.repository.UserRepository;
import com.devconnect.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@Tag(name = "Rooms", description = "Developer room management endpoints")
@SecurityRequirement(name = "bearer-jwt")
public class RoomController {

    private final RoomService roomService;
    private final UserRepository userRepository;

    @GetMapping
    @Operation(summary = "Get all active rooms")
    public ResponseEntity<List<RoomDTO>> getAllRooms() {

        List<RoomDTO> rooms = roomService.getAllActiveRooms();

        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/search")
    @Operation(summary = "Search rooms by name")
    public ResponseEntity<List<RoomDTO>> searchRooms(
            @RequestParam String keyword
    ) {

        List<RoomDTO> rooms = roomService.searchRooms(keyword);

        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get room details")
    public ResponseEntity<RoomDTO> getRoomById(
            @PathVariable Long id
    ) {

        RoomDTO room = roomService.getRoomById(id);

        return room != null
                ? ResponseEntity.ok(room)
                : ResponseEntity.notFound().build();
    }

    @PostMapping
    @Operation(summary = "Create a new room")
    public ResponseEntity<RoomDTO> createRoom(
            @RequestBody Map<String, String> request
    ) {

        Long userId = getUserIdFromContext();

        RoomDTO room = roomService.createRoom(
                request.get("roomName"),
                request.get("description"),
                userId
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(room);
    }

    @PostMapping("/{id}/join")
    @Operation(summary = "Join a room")
    public ResponseEntity<RoomDTO> joinRoom(
            @PathVariable Long id
    ) {

        Long userId = getUserIdFromContext();

        RoomDTO room = roomService.joinRoom(id, userId);

        return ResponseEntity.ok(room);
    }

    @PostMapping("/{id}/leave")
    @Operation(summary = "Leave a room")
    public ResponseEntity<Map<String, String>> leaveRoom(
            @PathVariable Long id
    ) {

        Long userId = getUserIdFromContext();

        roomService.leaveRoom(id, userId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Left room successfully");

        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/joined")
    @Operation(summary = "Get user's joined rooms")
    public ResponseEntity<List<RoomDTO>> getUserRooms() {

        Long userId = getUserIdFromContext();

        List<RoomDTO> rooms = roomService.getUserRooms(userId);

        return ResponseEntity.ok(rooms);
    }

    private Long getUserIdFromContext() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String username = authentication.getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return user.getId();
    }
}