package com.reliefmesh.dto;

import com.reliefmesh.entity.Role;

public class AuthResponseDTO {
    public String token;
    public String email;
    public String fullName;
    public Role role;
    public Long userId;

    public AuthResponseDTO() {}
    public AuthResponseDTO(String token, String email, String fullName, Role role, Long userId) {
        this.token = token; this.email = email; this.fullName = fullName;
        this.role = role; this.userId = userId;
    }
}
