package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.User;
import com.reliefmesh.exception.BadRequestException;
import com.reliefmesh.repository.UserRepository;
import com.reliefmesh.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponseDTO register(RegisterRequestDTO req) {
        if (userRepository.existsByEmail(req.email)) {
            throw new BadRequestException("Email already registered: " + req.email);
        }
        User user = User.builder()
                .fullName(req.fullName)
                .email(req.email)
                .password(passwordEncoder.encode(req.password))
                .role(req.role)
                .phone(req.phone)
                .organization(req.organization)
                .enabled(true).accountNonLocked(true)
                .build();
        user = userRepository.save(user);
        log.info("Registered: {} as {}", user.getEmail(), user.getRole());
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().name());
        claims.put("userId", user.getId());
        String token = jwtTokenProvider.generateToken(claims, user);
        return new AuthResponseDTO(token, user.getEmail(), user.getFullName(), user.getRole(), user.getId());
    }

    public AuthResponseDTO login(LoginRequestDTO req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email, req.password));
        User user = userRepository.findByEmail(req.email)
                .orElseThrow(() -> new BadRequestException("User not found"));
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().name());
        claims.put("userId", user.getId());
        String token = jwtTokenProvider.generateToken(claims, user);
        return new AuthResponseDTO(token, user.getEmail(), user.getFullName(), user.getRole(), user.getId());
    }
}
