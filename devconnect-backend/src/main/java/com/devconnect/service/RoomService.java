package com.devconnect.service;

import com.devconnect.dto.RoomDTO;
import com.devconnect.entity.Room;
import com.devconnect.entity.User;
import com.devconnect.repository.RoomRepository;
import com.devconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;

    private final UserRepository userRepository;

    public RoomDTO createRoom(
            String roomName,
            String description,
            Long creatorId
    ) {

        log.info(
                "Creating room: {} by user: {}",
                roomName,
                creatorId
        );

        User creator = userRepository.findById(creatorId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (creator.getJoinedRooms() == null) {
            creator.setJoinedRooms(new ArrayList<>());
        }

        Room room = Room.builder()
                .roomName(roomName)
                .description(description)
                .createdBy(creator)
                .active(true)
                .build();

        Room savedRoom = roomRepository.save(room);

        creator.getJoinedRooms().add(savedRoom);

        userRepository.save(creator);

        return convertToDTO(savedRoom);
    }

    public RoomDTO joinRoom(Long roomId, Long userId) {

        log.info(
                "User {} joining room {}",
                userId,
                roomId
        );

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() ->
                        new RuntimeException("Room not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (user.getJoinedRooms() == null) {
            user.setJoinedRooms(new ArrayList<>());
        }

        if (!user.getJoinedRooms().contains(room)) {

            user.getJoinedRooms().add(room);

            userRepository.save(user);
        }

        return convertToDTO(room);
    }

    public void leaveRoom(Long roomId, Long userId) {

        log.info(
                "User {} leaving room {}",
                userId,
                roomId
        );

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() ->
                        new RuntimeException("Room not found"));

        if (user.getJoinedRooms() != null) {

            user.getJoinedRooms().remove(room);

            userRepository.save(user);
        }
    }

    public List<RoomDTO> getAllActiveRooms() {

        return roomRepository.findByActiveTrue()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RoomDTO> searchRooms(String keyword) {

        return roomRepository
                .findByRoomNameContainingIgnoreCase(keyword)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public RoomDTO getRoomById(Long roomId) {

        return roomRepository.findById(roomId)
                .map(this::convertToDTO)
                .orElse(null);
    }

    public List<RoomDTO> getUserRooms(Long userId) {

        return userRepository.findById(userId)
                .map(user -> user.getJoinedRooms()
                        .stream()
                        .map(this::convertToDTO)
                        .collect(Collectors.toList()))
                .orElse(List.of());
    }

    private RoomDTO convertToDTO(Room room) {

        return RoomDTO.builder()
                .id(room.getId())
                .roomName(room.getRoomName())
                .description(room.getDescription())
                .createdByUsername(room.getCreatedBy().getUsername())
                .createdById(room.getCreatedBy().getId())
                .memberCount(room.getMemberCount())
                .createdAt(room.getCreatedAt())
                .active(room.isActive())
                .build();
    }
}