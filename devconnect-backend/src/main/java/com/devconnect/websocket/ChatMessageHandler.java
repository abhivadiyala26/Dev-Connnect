package com.devconnect.websocket;

import com.devconnect.dto.MessageDTO;
import com.devconnect.service.MessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatMessageHandler {

    private final SimpMessagingTemplate messagingTemplate;

    private final MessageService messageService;

    @MessageMapping("/chat.sendMessage/{roomId}")
    public void sendMessage(
            @DestinationVariable Long roomId,
            @Payload MessageDTO messageDTO
    ) {

        log.debug(
                "Message received for room {}: {}",
                roomId,
                messageDTO.getContent()
        );

        MessageDTO savedMessage =
                messageService.saveMessage(
                        messageDTO.getUserId(),
                        roomId,
                        messageDTO.getContent(),
                        messageDTO.getMessageType() != null
                                ? messageDTO.getMessageType()
                                : "TEXT",
                        messageDTO.getLanguage()
                );

        messagingTemplate.convertAndSend(
                "/topic/messages/" + roomId,
                savedMessage
        );
    }

    @MessageMapping("/chat.typing/{roomId}")
    public void handleTyping(
            @DestinationVariable Long roomId,
            @Payload Map<String, Object> payload
    ) {

        log.debug(
                "Typing indicator for room {}: {}",
                roomId,
                payload
        );

        messagingTemplate.convertAndSend(
                "/topic/typing/" + roomId,
                payload
        );
    }

    @MessageMapping("/chat.userJoined/{roomId}")
    public void handleUserJoined(
            @DestinationVariable Long roomId,
            @Payload Map<String, Object> payload
    ) {

        log.info("User joined room {}", roomId);

        messagingTemplate.convertAndSend(
                "/topic/users/" + roomId,
                payload
        );
    }

    @MessageMapping("/chat.userLeft/{roomId}")
    public void handleUserLeft(
            @DestinationVariable Long roomId,
            @Payload Map<String, Object> payload
    ) {

        log.info("User left room {}", roomId);

        messagingTemplate.convertAndSend(
                "/topic/users/" + roomId,
                payload
        );
    }

    @MessageMapping("/chat.updateOnlineStatus")
    public void updateOnlineStatus(
            @Payload Map<String, Object> payload
    ) {
        log.debug("Online status update: {}", payload);
        messagingTemplate.convertAndSend("/topic/onlineStatus", payload);
    }

    @MessageMapping("/chat.read/{roomId}")
    public void handleRead(
            @DestinationVariable Long roomId,
            @Payload Map<String, Object> payload
    ) {
        log.debug("Read receipt for room {}: {}", roomId, payload);
        messagingTemplate.convertAndSend("/topic/read/" + roomId, payload);
    }
}