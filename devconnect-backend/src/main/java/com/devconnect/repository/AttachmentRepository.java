package com.devconnect.repository;

import com.devconnect.entity.Attachment;
import com.devconnect.entity.Message;
import com.devconnect.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByMessage(Message message);
    List<Attachment> findByTask(Task task);
}
