package com.sunny.securevault.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.PasswordStrengthRequest;
import com.sunny.securevault.dto.PasswordStrengthResponse;
import com.sunny.securevault.service.PasswordService;
import com.sunny.securevault.dto.PasswordGeneratorRequest;
import com.sunny.securevault.dto.PasswordGeneratorResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/password")
public class PasswordController {

    @Autowired
    private PasswordService passwordService;

    @PostMapping("/strength")
    public ResponseEntity<ApiResponse<PasswordStrengthResponse>> analyzePassword(
            @Valid @RequestBody PasswordStrengthRequest request) {

        PasswordStrengthResponse response =
                passwordService.analyzePassword(request.getPassword());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Password analyzed successfully",
                        response
                )
        );
    }
    @PostMapping("/generate")
public ResponseEntity<ApiResponse<PasswordGeneratorResponse>> generatePassword(
        @Valid @RequestBody PasswordGeneratorRequest request) {

    PasswordGeneratorResponse response =
            passwordService.generatePassword(request);

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Password generated successfully",
                    response
            )
    );
}
}