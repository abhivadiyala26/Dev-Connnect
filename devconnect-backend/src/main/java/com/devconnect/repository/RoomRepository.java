package com.devconnect.repository;

import com.devconnect.entity.Room;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    @EntityGraph(attributePaths = {"createdBy"})
    List<Room> findByActiveTrue();

    @EntityGraph(attributePaths = {"createdBy"})
    List<Room> findByRoomNameContainingIgnoreCase(String keyword);
}
