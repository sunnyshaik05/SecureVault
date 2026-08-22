package com.sunny.securevault.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.ChangePasswordRequest;
import com.sunny.securevault.dto.LoginRequest;
import com.sunny.securevault.dto.RegisterRequest;
import com.sunny.securevault.dto.UpdateProfileRequest;
import com.sunny.securevault.dto.UserProfileResponse;

import com.sunny.securevault.entity.User;
import com.sunny.securevault.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    private static final Logger logger =
            LoggerFactory.getLogger(UserController.class);

    private final UserService userService;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // =========================================================
    // REGISTER
    // =========================================================

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(
            @Valid @RequestBody RegisterRequest request) {

        String response =
                userService.register(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "User registered successfully",
                        response
                )
        );
    }

    // =========================================================
    // LOGIN
    // =========================================================

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        String ipAddress =
                httpRequest.getRemoteAddr();

        String deviceInfo =
                httpRequest.getHeader("User-Agent");

        String token =
                userService.login(
                        request,
                        ipAddress,
                        deviceInfo
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Login successful",
                        token
                )
        );
    }

    // =========================================================
    // CURRENT USER
    // =========================================================

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>>
    getCurrentUser(
            Authentication authentication) {

        String email =
                authentication.getName();

        User user =
                userService.getCurrentUser(email);

        UserProfileResponse response =
                new UserProfileResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.isMfaEnabled(),
                        user.getRole()
                );

        logger.info(
                "Current user retrieved: {} | role={}",
                email,
                user.getRole()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Current user retrieved successfully",
                        response
                )
        );
    }

    // =========================================================
    // UPDATE PROFILE
    // =========================================================

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>>
    updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        String email =
                authentication.getName();

        User user =
                userService.updateProfile(
                        email,
                        request
                );

        UserProfileResponse response =
                new UserProfileResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.isMfaEnabled(),
                        user.getRole()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Profile updated successfully",
                        response
                )
        );
    }

    // =========================================================
    // CHANGE PASSWORD
    // =========================================================

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<String>>
    changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {

        String email =
                authentication.getName();

        userService.changePassword(
                email,
                request
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Password changed successfully",
                        "Password updated successfully"
                )
        );
    }

    // =========================================================
    // LOGOUT
    // =========================================================

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>>
    logout(Authentication authentication) {

        String email =
                authentication.getName();

        userService.logout(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Logout successful",
                        "User logged out successfully"
                )
        );
    }
}