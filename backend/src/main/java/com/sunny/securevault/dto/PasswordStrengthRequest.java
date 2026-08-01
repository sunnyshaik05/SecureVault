package com.sunny.securevault.dto;

import jakarta.validation.constraints.NotBlank;

public class PasswordStrengthRequest {

    @NotBlank(message = "Password is required")
    private String password;

    public PasswordStrengthRequest() {
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
