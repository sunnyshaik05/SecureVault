package com.sunny.securevault.dto;

public class UserProfileResponse {

    private Long id;
    private String name;
    private String email;
    private boolean mfaEnabled;
    private String role;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public UserProfileResponse() {
    }

    public UserProfileResponse(
            Long id,
            String name,
            String email,
            boolean mfaEnabled,
            String role) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.mfaEnabled = mfaEnabled;
        this.role = role;
    }

    // =========================================================
    // ID
    // =========================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // =========================================================
    // NAME
    // =========================================================

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    // =========================================================
    // EMAIL
    // =========================================================

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    // =========================================================
    // MFA ENABLED
    // =========================================================

    public boolean isMfaEnabled() {
        return mfaEnabled;
    }

    public void setMfaEnabled(boolean mfaEnabled) {
        this.mfaEnabled = mfaEnabled;
    }

    // =========================================================
    // ROLE
    // =========================================================

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}