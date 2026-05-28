package com.devconnect.controller;

import com.devconnect.dto.MessageDTO;
import com.devconnect.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@Tag(name = "Messages", description = "Message management endpoints")
@SecurityRequirement(name = "bearer-jwt")
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/room/{roomId}")
    @Operation(summary = "Get chat history for a room")
    public ResponseEntity<List<MessageDTO>> getChatHistory(
            @PathVariable Long roomId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {

        List<MessageDTO> messages =
                messageService.getChatHistory(roomId, page, size);

        return ResponseEntity.ok(messages);
    }

    @GetMapping("/room/{roomId}/all")
    @Operation(summary = "Get all messages for a room")
    public ResponseEntity<List<MessageDTO>> getAllMessages(
            @PathVariable Long roomId
    ) {

        List<MessageDTO> messages =
                messageService.getAllMessagesForRoom(roomId);

        return ResponseEntity.ok(messages);
    }

    @GetMapping("/room/{roomId}/count")
    @Operation(summary = "Get message count for a room")
    public ResponseEntity<Long> getMessageCount(
            @PathVariable Long roomId
    ) {

        long count = messageService.getMessageCount(roomId);

        return ResponseEntity.ok(count);
    }

    @DeleteMapping("/{messageId}")
    @Operation(summary = "Delete a message")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable Long messageId
    ) {

        messageService.deleteMessage(messageId);

        return ResponseEntity.ok().build();
    }
}