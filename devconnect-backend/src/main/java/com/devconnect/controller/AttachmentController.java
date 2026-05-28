package com.devconnect.controller;

import com.devconnect.dto.AttachmentDTO;
import com.devconnect.service.AttachmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attachments")
@RequiredArgsConstructor
public class AttachmentController {

    private final AttachmentService attachmentService;

    @PostMapping
    public ResponseEntity<AttachmentDTO> uploadAttachment(@RequestBody AttachmentDTO dto) {
        return ResponseEntity.ok(attachmentService.uploadAttachment(dto));
    }

    @GetMapping("/message/{messageId}")
    public ResponseEntity<List<AttachmentDTO>> getAttachmentsByMessage(@PathVariable Long messageId) {
        return ResponseEntity.ok(attachmentService.getAttachmentsByMessage(messageId));
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<AttachmentDTO>> getAttachmentsByTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(attachmentService.getAttachmentsByTask(taskId));
    }
}
