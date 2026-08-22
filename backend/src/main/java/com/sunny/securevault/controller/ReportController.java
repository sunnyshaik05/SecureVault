
package com.sunny.securevault.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.ReportResponse;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.service.ReportService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    public ReportController(
            ReportService reportService,
            UserRepository userRepository) {

        this.reportService = reportService;
        this.userRepository = userRepository;
    }

    // =========================================================
    // PASSWORD HEALTH
    // =========================================================

    @GetMapping("/password-health")
    public ResponseEntity<ApiResponse<ReportResponse>>
    getPasswordHealth(Authentication authentication) {

        String email = authentication.getName();

        User user = getUser(email);

        ReportResponse report =
                reportService.getPasswordHealthReport(
                        user.getId()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Password health report retrieved successfully",
                        report
                )
        );
    }

    // =========================================================
    // LOGIN ACTIVITY
    // =========================================================

    @GetMapping("/login-activity")
    public ResponseEntity<ApiResponse<ReportResponse>>
    getLoginActivity(Authentication authentication) {

        String email = authentication.getName();

        ReportResponse report =
                reportService.getLoginActivityReport(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Login activity report retrieved successfully",
                        report
                )
        );
    }

    // =========================================================
    // SECURITY SUMMARY
    // =========================================================

    @GetMapping("/security-summary")
    public ResponseEntity<ApiResponse<ReportResponse>>
    getSecuritySummary(Authentication authentication) {

        String email = authentication.getName();

        User user = getUser(email);

        ReportResponse report =
                reportService.getSecuritySummary(
                        email,
                        user.getId()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Security summary report retrieved successfully",
                        report
                )
        );
    }

    // =========================================================
    // USER
    // =========================================================

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(
                        () -> new UserNotFoundException(
                                "User not found"
                        )
                );
    }
}

