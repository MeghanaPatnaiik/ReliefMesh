package com.reliefmesh.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String fullName;

    @Email
    @NotBlank
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    private String phone;
    private String organization;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(nullable = false)
    private boolean accountNonLocked = true;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public User() {}

    public User(Long id, String fullName, String email, String password, Role role,
                String phone, String organization, boolean enabled, boolean accountNonLocked,
                LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id; this.fullName = fullName; this.email = email;
        this.password = password; this.role = role; this.phone = phone;
        this.organization = organization; this.enabled = enabled;
        this.accountNonLocked = accountNonLocked;
        this.createdAt = createdAt; this.updatedAt = updatedAt;
    }

    public static UserBuilder builder() { return new UserBuilder(); }

    public static class UserBuilder {
        private Long id; private String fullName; private String email;
        private String password; private Role role; private String phone;
        private String organization; private boolean enabled = true;
        private boolean accountNonLocked = true;
        private LocalDateTime createdAt; private LocalDateTime updatedAt;

        public UserBuilder id(Long v)               { this.id = v; return this; }
        public UserBuilder fullName(String v)        { this.fullName = v; return this; }
        public UserBuilder email(String v)           { this.email = v; return this; }
        public UserBuilder password(String v)        { this.password = v; return this; }
        public UserBuilder role(Role v)              { this.role = v; return this; }
        public UserBuilder phone(String v)           { this.phone = v; return this; }
        public UserBuilder organization(String v)    { this.organization = v; return this; }
        public UserBuilder enabled(boolean v)        { this.enabled = v; return this; }
        public UserBuilder accountNonLocked(boolean v){ this.accountNonLocked = v; return this; }
        public User build() {
            return new User(id, fullName, email, password, role, phone, organization,
                            enabled, accountNonLocked, createdAt, updatedAt);
        }
    }

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }

    @PreUpdate
    protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    // --- Getters ---
    public Long getId()                  { return id; }
    public String getFullName()          { return fullName; }
    public String getEmail()             { return email; }
    public Role getRole()                { return role; }
    public String getPhone()             { return phone; }
    public String getOrganization()      { return organization; }
    public LocalDateTime getCreatedAt()  { return createdAt; }
    public LocalDateTime getUpdatedAt()  { return updatedAt; }

    // --- Setters ---
    public void setId(Long v)                        { this.id = v; }
    public void setFullName(String v)                { this.fullName = v; }
    public void setEmail(String v)                   { this.email = v; }
    public void setPassword(String v)                { this.password = v; }
    public void setRole(Role v)                      { this.role = v; }
    public void setPhone(String v)                   { this.phone = v; }
    public void setOrganization(String v)            { this.organization = v; }
    public void setEnabled(boolean v)                { this.enabled = v; }
    public void setAccountNonLocked(boolean v)       { this.accountNonLocked = v; }

    // --- UserDetails ---
    @Override public String getPassword()            { return password; }
    @Override public String getUsername()            { return email; }
    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
    @Override public boolean isAccountNonExpired()   { return true; }
    @Override public boolean isAccountNonLocked()    { return accountNonLocked; }
    @Override public boolean isCredentialsNonExpired(){ return true; }
    @Override public boolean isEnabled()             { return enabled; }
}
