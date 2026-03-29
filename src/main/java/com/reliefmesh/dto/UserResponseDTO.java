package com.reliefmesh.dto;

import com.reliefmesh.entity.Role;
import java.time.LocalDateTime;

public class UserResponseDTO {
    public Long id;
    public String fullName;
    public String email;
    public Role role;
    public String phone;
    public String organization;
    public boolean enabled;
    public LocalDateTime createdAt;

    public UserResponseDTO() {}
}
