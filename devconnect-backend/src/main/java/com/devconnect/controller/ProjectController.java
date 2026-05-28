package com.devconnect.controller;

import com.devconnect.dto.ProjectDTO;
import com.devconnect.entity.User;
import com.devconnect.repository.UserRepository;
import com.devconnect.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ProjectDTO> createProject(@RequestBody ProjectDTO dto) {
        if (dto.getOwnerId() == null) {
            dto.setOwnerId(getUserIdFromContext());
        }
        return ResponseEntity.ok(projectService.createProject(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDTO> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @GetMapping("/user")
    public ResponseEntity<List<ProjectDTO>> getUserProjects() {
        Long userId = getUserIdFromContext();
        return ResponseEntity.ok(projectService.getUserProjects(userId));
    }

    @PostMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ProjectDTO> addMemberToProject(@PathVariable Long projectId, @PathVariable Long userId) {
        return ResponseEntity.ok(projectService.addMemberToProject(projectId, userId));
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ProjectDTO> removeMemberFromProject(@PathVariable Long projectId, @PathVariable Long userId) {
        return ResponseEntity.ok(projectService.removeMemberFromProject(projectId, userId));
    }

    private Long getUserIdFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }
}
