package com.sunny.securevault.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.SecurityDashboardResponse;
import com.sunny.securevault.service.SecurityService;

@RestController
@RequestMapping("/api/security")
@CrossOrigin(origins = "http://localhost:5173")
public class SecurityController {

    private final SecurityService securityService;

    public SecurityController(
            SecurityService securityService) {

        this.securityService = securityService;
    }

    // =========================================================
    // SECURITY DASHBOARD
    // =========================================================

    @GetMapping("/dashboard")
    public ResponseEntity<SecurityDashboardResponse>
            getSecurityDashboard(
                    @RequestParam Long userId) {

        SecurityDashboardResponse response =
                securityService.getSecurityDashboard(userId);

        return ResponseEntity.ok(response);
    }
}