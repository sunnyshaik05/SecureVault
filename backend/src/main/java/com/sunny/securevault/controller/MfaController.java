package com.sunny.securevault.controller;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.service.OtpService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/mfa")
public class MfaController {

    private final OtpService otpService;

    public MfaController(OtpService otpService) {
        this.otpService = otpService;
    }

    // =========================================================
    // SEND OTP
    // =========================================================

    @PostMapping("/send")
    public ResponseEntity<ApiResponse<String>> sendOtp(
            @RequestParam String email) {

        otpService.generateAndSendOtp(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Verification code sent successfully",
                        "OTP sent to registered email"
                )
        );
    }

    // =========================================================
    // VERIFY OTP
    // =========================================================

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<String>> verifyOtp(
            @RequestParam String email,
            @RequestParam String otp) {

        boolean verified =
                otpService.verifyOtp(email, otp);

        if (!verified) {

            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(
                            false,
                            "Invalid or expired verification code",
                            null
                    )
            );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Verification successful",
                        "OTP verified successfully"
                )
        );
    }
}