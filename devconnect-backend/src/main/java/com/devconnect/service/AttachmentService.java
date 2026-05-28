package com.devconnect.service;

import com.devconnect.dto.AttachmentDTO;
import com.devconnect.entity.Attachment;
import com.devconnect.entity.Message;
import com.devconnect.entity.Task;
import com.devconnect.entity.User;
import com.devconnect.repository.AttachmentRepository;
import com.devconnect.repository.MessageRepository;
import com.devconnect.repository.TaskRepository;
import com.devconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final MessageRepository messageRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public AttachmentDTO uploadAttachment(AttachmentDTO dto) {
        User uploadedBy = userRepository.findById(dto.getUploadedById())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Message message = null;
        if (dto.getMessageId() != null) {
            message = messageRepository.findById(dto.getMessageId())
                    .orElse(null);
        }

        Task task = null;
        if (dto.getTaskId() != null) {
            task = taskRepository.findById(dto.getTaskId())
                    .orElse(null);
        }

        Attachment attachment = Attachment.builder()
                .fileName(dto.getFileName())
                .fileType(dto.getFileType())
                .fileUrl(dto.getFileUrl())
                .message(message)
                .task(task)
                .uploadedBy(uploadedBy)
                .build();

        return mapToDTO(attachmentRepository.save(attachment));
    }

    @Transactional(readOnly = true)
    public List<AttachmentDTO> getAttachmentsByMessage(Long messageId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        return attachmentRepository.findByMessage(message)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttachmentDTO> getAttachmentsByTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return attachmentRepository.findByTask(task)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private AttachmentDTO mapToDTO(Attachment attachment) {
        return AttachmentDTO.builder()
                .id(attachment.getId())
                .fileName(attachment.getFileName())
                .fileType(attachment.getFileType())
                .fileUrl(attachment.getFileUrl())
                .messageId(attachment.getMessage() != null ? attachment.getMessage().getId() : null)
                .taskId(attachment.getTask() != null ? attachment.getTask().getId() : null)
                .uploadedById(attachment.getUploadedBy().getId())
                .uploadedAt(attachment.getUploadedAt())
                .build();
    }
}
