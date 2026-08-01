package com.sunny.securevault.controller;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.LoginRequest;
import com.sunny.securevault.dto.RegisterRequest;
import com.sunny.securevault.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class UserController {
        private static final Logger logger =
        LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

    // Register API
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(
            @Valid @RequestBody RegisterRequest request) {
         logger.debug("Register request received on thread: {}", Thread.currentThread().getName());

        String response = userService.register(request);

        ApiResponse<String> apiResponse =
                new ApiResponse<>(true, "User registered successfully", response);

        return ResponseEntity.ok(apiResponse);
    }

    // Login API
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> login(
            @RequestBody LoginRequest request) {
       logger.debug("Login request received on thread: {}", Thread.currentThread().getName());
        String token = userService.login(request);

        ApiResponse<String> apiResponse =
                new ApiResponse<>(true, "Login successful", token);

        return ResponseEntity.ok(apiResponse);
    }
}