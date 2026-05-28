package com.devconnect.repository;

import com.devconnect.entity.Friendship;
import com.devconnect.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    List<Friendship> findByRequesterOrAddressee(User requester, User addressee);
    Optional<Friendship> findByRequesterAndAddressee(User requester, User addressee);
    List<Friendship> findByAddresseeAndStatus(User addressee, Friendship.FriendshipStatus status);
}
