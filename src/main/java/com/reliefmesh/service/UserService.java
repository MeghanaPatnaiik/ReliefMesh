package com.reliefmesh.service;

import com.reliefmesh.dto.UserResponseDTO;
import com.reliefmesh.entity.Role;
import com.reliefmesh.entity.User;
import com.reliefmesh.exception.ResourceNotFoundException;
import com.reliefmesh.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<UserResponseDTO> getUsersByRole(Role role) {
        return userRepository.findByRole(role).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public UserResponseDTO getById(Long id) {
        return toDTO(userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id)));
    }

    public UserResponseDTO getByEmail(String email) {
        return toDTO(userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email)));
    }

    @Transactional
    public UserResponseDTO toggleUserStatus(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setEnabled(!user.isEnabled());
        return toDTO(userRepository.save(user));
    }

    public UserResponseDTO toDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.id = user.getId(); dto.fullName = user.getFullName(); dto.email = user.getEmail();
        dto.role = user.getRole(); dto.phone = user.getPhone(); dto.organization = user.getOrganization();
        dto.enabled = user.isEnabled(); dto.createdAt = user.getCreatedAt();
        return dto;
    }
}
