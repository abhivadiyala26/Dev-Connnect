package com.devconnect.service;

import com.devconnect.dto.FriendshipDTO;
import com.devconnect.entity.Friendship;
import com.devconnect.entity.User;
import com.devconnect.repository.FriendshipRepository;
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
public class FriendshipService {

    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;

    @Transactional
    public FriendshipDTO sendFriendRequest(Long requesterId, Long addresseeId) {
        if (requesterId.equals(addresseeId)) {
            throw new RuntimeException("Cannot send friend request to yourself");
        }
        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new RuntimeException("Requester not found"));
        User addressee = userRepository.findById(addresseeId)
                .orElseThrow(() -> new RuntimeException("Addressee not found"));

        java.util.Optional<Friendship> existing = friendshipRepository.findByRequesterAndAddressee(requester, addressee)
                .or(() -> friendshipRepository.findByRequesterAndAddressee(addressee, requester));

        if (existing.isPresent()) {
            throw new RuntimeException("Friendship relationship already exists: " + existing.get().getStatus());
        }

        Friendship friendship = Friendship.builder()
                .requester(requester)
                .addressee(addressee)
                .status(Friendship.FriendshipStatus.PENDING)
                .build();

        return mapToDTO(friendshipRepository.save(friendship));
    }

    @Transactional
    public FriendshipDTO acceptFriendRequest(Long friendshipId) {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friendship not found"));
        
        friendship.setStatus(Friendship.FriendshipStatus.ACCEPTED);
        return mapToDTO(friendshipRepository.save(friendship));
    }

    @Transactional
    public void rejectFriendRequest(Long friendshipId) {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friendship not found"));
        friendshipRepository.delete(friendship);
    }

    @Transactional
    public FriendshipDTO blockUser(Long userId, Long userToBlockId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User toBlock = userRepository.findById(userToBlockId)
                .orElseThrow(() -> new RuntimeException("User to block not found"));

        Friendship friendship = friendshipRepository.findByRequesterAndAddressee(user, toBlock)
                .or(() -> friendshipRepository.findByRequesterAndAddressee(toBlock, user))
                .orElseGet(() -> Friendship.builder().requester(user).addressee(toBlock).build());

        friendship.setStatus(Friendship.FriendshipStatus.BLOCKED);
        return mapToDTO(friendshipRepository.save(friendship));
    }

    @Transactional(readOnly = true)
    public List<FriendshipDTO> getFriends(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return friendshipRepository.findByRequesterOrAddressee(user, user)
                .stream()
                .filter(f -> f.getStatus() == Friendship.FriendshipStatus.ACCEPTED)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<FriendshipDTO> getPendingRequests(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return friendshipRepository.findByAddresseeAndStatus(user, Friendship.FriendshipStatus.PENDING)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void removeFriendship(Long friendshipId) {
        friendshipRepository.deleteById(friendshipId);
    }

    @Transactional(readOnly = true)
    public List<FriendshipDTO> getUserFriendships(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return friendshipRepository.findByRequesterOrAddressee(user, user)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private FriendshipDTO mapToDTO(Friendship friendship) {
        return FriendshipDTO.builder()
                .id(friendship.getId())
                .requesterId(friendship.getRequester().getId())
                .requesterUsername(friendship.getRequester().getUsername())
                .requesterAvatarUrl(friendship.getRequester().getAvatarUrl())
                .addresseeId(friendship.getAddressee().getId())
                .addresseeUsername(friendship.getAddressee().getUsername())
                .addresseeAvatarUrl(friendship.getAddressee().getAvatarUrl())
                .status(friendship.getStatus().name())
                .createdAt(friendship.getCreatedAt())
                .updatedAt(friendship.getUpdatedAt())
                .build();
    }
}
