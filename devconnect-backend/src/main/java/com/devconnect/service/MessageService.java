package com.devconnect.service;

import com.devconnect.dto.MessageDTO;
import com.devconnect.entity.Message;
import com.devconnect.entity.Room;
import com.devconnect.entity.User;
import com.devconnect.repository.MessageRepository;
import com.devconnect.repository.RoomRepository;
import com.devconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class MessageService {

    private final MessageRepository messageRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    public MessageDTO saveMessage(Long userId, Long roomId, String content, String messageType, String language) {
        log.debug("Saving message from user {} in room {}", userId, roomId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        Message message = Message.builder()
                .user(user)
                .room(room)
                .content(content)
                .messageType(Message.MessageType.valueOf(messageType.toUpperCase()))
                .language(language)
                .build();

        Message savedMessage = messageRepository.save(message);
        return convertToDTO(savedMessage);
    }

    public List<MessageDTO> getChatHistory(Long roomId, int page, int size) {
        log.debug("Fetching chat history for room {}", roomId);

        Pageable pageable = PageRequest.of(page, size);
        return messageRepository.findByRoomIdOrderByTimestampDesc(roomId, pageable)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<MessageDTO> getAllMessagesForRoom(Long roomId) {
        return messageRepository.findByRoomIdOrderByTimestampAsc(roomId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public long getMessageCount(Long roomId) {
        return messageRepository.countByRoomId(roomId);
    }

    public void deleteMessage(Long messageId) {
        messageRepository.deleteById(messageId);
        log.info("Message {} deleted", messageId);
    }

    private MessageDTO convertToDTO(Message message) {
        return MessageDTO.builder()
                .id(message.getId())
                .userId(message.getUser().getId())
                .username(message.getUser().getUsername())
                .roomId(message.getRoom().getId())
                .content(message.getContent())
                .messageType(message.getMessageType().toString())
                .timestamp(message.getTimestamp())
                .edited(message.isEdited())
                .profilePicture(message.getUser().getProfilePicture())
                .language(message.getLanguage())
                .build();
    }
}
