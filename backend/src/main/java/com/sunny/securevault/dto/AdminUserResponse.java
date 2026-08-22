package com.sunny.securevault.dto;

public class AdminUserResponse {

    private Long id;
    private String name;
    private String email;
    private String role;
    private boolean mfaEnabled;

    public AdminUserResponse(
            Long id,
            String name,
            String email,
            String role,
            boolean mfaEnabled) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.mfaEnabled = mfaEnabled;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public boolean isMfaEnabled() {
        return mfaEnabled;
    }
}