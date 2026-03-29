package com.reliefmesh.dto;

import com.reliefmesh.entity.Role;
import jakarta.validation.constraints.*;

public class RegisterRequestDTO {
    @NotBlank public String fullName;
    @Email @NotBlank public String email;
    @NotBlank @Size(min = 6) public String password;
    @NotNull public Role role;
    public String phone;
    public String organization;

    public RegisterRequestDTO() {}
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public Role getRole() { return role; }
    public String getPhone() { return phone; }
    public String getOrganization() { return organization; }
}
