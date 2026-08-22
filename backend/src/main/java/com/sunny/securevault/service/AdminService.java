package com.sunny.securevault.service;

import com.sunny.securevault.dto.AdminUserResponse;
import com.sunny.securevault.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // =========================================================
    // ADMIN DASHBOARD DATA
    // =========================================================

    @Transactional(readOnly = true)
    public AdminDashboardData getDashboardData() {

        long totalUsers =
                userRepository.count();

        long adminUsers =
                userRepository.countByRole("ADMIN");

        long mfaEnabledUsers =
                userRepository.countByMfaEnabledTrue();

        long mfaDisabledUsers =
                userRepository.countByMfaEnabledFalse();

        return new AdminDashboardData(
                totalUsers,
                adminUsers,
                mfaEnabledUsers,
                mfaDisabledUsers
        );
    }

    // =========================================================
    // GET ALL USERS - ADMIN ONLY
    // =========================================================

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> new AdminUserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole(),
                        user.isMfaEnabled()
                ))
                .toList();
    }

    // =========================================================
    // DASHBOARD RESPONSE DATA
    // =========================================================

    public static class AdminDashboardData {

        private long totalUsers;
        private long adminUsers;
        private long mfaEnabledUsers;
        private long mfaDisabledUsers;

        public AdminDashboardData(
                long totalUsers,
                long adminUsers,
                long mfaEnabledUsers,
                long mfaDisabledUsers) {

            this.totalUsers = totalUsers;
            this.adminUsers = adminUsers;
            this.mfaEnabledUsers = mfaEnabledUsers;
            this.mfaDisabledUsers = mfaDisabledUsers;
        }

        public long getTotalUsers() {
            return totalUsers;
        }

        public long getAdminUsers() {
            return adminUsers;
        }

        public long getMfaEnabledUsers() {
            return mfaEnabledUsers;
        }

        public long getMfaDisabledUsers() {
            return mfaDisabledUsers;
        }
    }
}