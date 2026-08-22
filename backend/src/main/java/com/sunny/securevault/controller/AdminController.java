package com.sunny.securevault.controller;

import com.sunny.securevault.dto.AdminUserResponse;
import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.service.AdminService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // =========================================================
    // ADMIN DASHBOARD
    // =========================================================

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AdminService.AdminDashboardData>> getDashboard() {

        AdminService.AdminDashboardData data =
                adminService.getDashboardData();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Admin dashboard data retrieved successfully",
                        data
                )
        );
    }

    // =========================================================
    // GET ALL USERS
    // =========================================================

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AdminUserResponse>>> getAllUsers() {

        List<AdminUserResponse> users =
                adminService.getAllUsers();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Admin users retrieved successfully",
                        users
                )
        );
    }
}