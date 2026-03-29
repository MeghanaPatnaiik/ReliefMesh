package com.reliefmesh.dto;

import jakarta.validation.constraints.*;

public class LoginRequestDTO {
    @Email @NotBlank public String email;
    @NotBlank public String password;

    public LoginRequestDTO() {}
    public String getEmail() { return email; }
    public String getPassword() { return password; }
}
