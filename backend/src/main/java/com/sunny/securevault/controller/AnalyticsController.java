
package com.sunny.securevault.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.DashboardResponse;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.service.AnalyticsService;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    // =========================================================
    // ANALYTICS DASHBOARD
    // =========================================================

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<DashboardResponse> getDashboard(
            @PathVariable Long userId,
            @RequestParam String email) {

        return ResponseEntity.ok(
                analyticsService.getDashboard(userId, email)
        );
    }

    // =========================================================
    // PASSWORD HEALTH REPORT
    // =========================================================

    @GetMapping("/password-health/{userId}")
    public ResponseEntity<Long> getPasswordHealth(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                analyticsService.getWeakPasswordCount(userId)
        );
    }

    // =========================================================
    // LOGIN ACTIVITY REPORT
    // =========================================================

    @GetMapping("/login-activity/{email}")
    public ResponseEntity<List<AuditLog>> getLoginActivity(
            @PathVariable String email) {

        return ResponseEntity.ok(
                analyticsService.getLoginActivity(email)
        );
    }

    // =========================================================
    // SECURITY SUMMARY
    // =========================================================

    @GetMapping("/security-summary/{email}")
    public ResponseEntity<AnalyticsService.SecuritySummary> getSecuritySummary(
            @PathVariable String email) {

        return ResponseEntity.ok(
                analyticsService.getSecuritySummary(email)
        );
    }
}
