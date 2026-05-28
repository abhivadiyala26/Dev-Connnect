package com.devconnect.repository;

import com.devconnect.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    @EntityGraph(attributePaths = {"user", "room"})
    Page<Message> findByRoomIdOrderByTimestampDesc(Long roomId, Pageable pageable);

    @EntityGraph(attributePaths = {"user", "room"})
    List<Message> findByRoomIdOrderByTimestampAsc(Long roomId);

    long countByRoomId(Long roomId);
}
