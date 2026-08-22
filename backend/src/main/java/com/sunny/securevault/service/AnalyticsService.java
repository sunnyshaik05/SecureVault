
package com.sunny.securevault.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.sunny.securevault.dto.DashboardResponse;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.CredentialShareRepository;
import com.sunny.securevault.util.AESUtil;

@Service
public class AnalyticsService {

    private final CredentialRepository credentialRepository;
    private final CredentialShareRepository credentialShareRepository;
    private final AuditLogRepository auditLogRepository;
    private final AESUtil aesUtil;
    private final PasswordService passwordService;

    public AnalyticsService(
            CredentialRepository credentialRepository,
            CredentialShareRepository credentialShareRepository,
            AuditLogRepository auditLogRepository,
            AESUtil aesUtil,
            PasswordService passwordService) {

        this.credentialRepository = credentialRepository;
        this.credentialShareRepository = credentialShareRepository;
        this.auditLogRepository = auditLogRepository;
        this.aesUtil = aesUtil;
        this.passwordService = passwordService;
    }

    // =========================
    // ANALYTICS DASHBOARD
    // =========================

    public DashboardResponse getDashboard(Long userId, String email) {

        DashboardResponse response = new DashboardResponse();

        // Total active credentials
        long totalCredentials =
                credentialRepository.countByUserIdAndDeletedFalse(userId);

        // Active shared credentials
        long sharedCredentials =
                credentialShareRepository.countByOwnerIdAndActiveTrue(userId);

        // Weak password count
        long weakPasswordCount =
                getWeakPasswordCount(userId);

        // Failed login count
        long failedLoginCount =
                auditLogRepository.countByPerformedByAndActionAndSuccessFalse(
                        email,
                        "LOGIN"
                );

        // =========================
        // RECENT SECURITY ALERTS
        // Latest 5
        // =========================

        List<AuditLog> securityAlerts =
                auditLogRepository
                        .findBySecurityAlertTrueOrderByTimestampDesc()
                        .stream()
                        .limit(5)
                        .collect(Collectors.toList());

        // =========================
        // RECENT USER ACTIVITY
        // Latest 5
        // =========================

        List<AuditLog> recentActivity =
                auditLogRepository
                        .findTop5ByPerformedByOrderByTimestampDesc(email);

        response.setTotalCredentials(totalCredentials);
        response.setSharedCredentials(sharedCredentials);
        response.setWeakPasswordCount(weakPasswordCount);
        response.setFailedLoginCount(failedLoginCount);
        response.setRecentSecurityAlerts(securityAlerts);
        response.setRecentUserActivity(recentActivity);

        return response;
    }

    // =========================
    // PASSWORD HEALTH
    // =========================

    public long getWeakPasswordCount(Long userId) {

        List<Credential> credentials =
                credentialRepository.findByUserIdAndDeletedFalse(userId);

        long weakCount = 0;

        for (Credential credential : credentials) {

            try {

                String decryptedPassword =
                        aesUtil.decrypt(
                                credential.getEncryptedPassword()
                        );

                var result =
                        passwordService.analyzePassword(
                                decryptedPassword
                        );

                if ("Weak".equalsIgnoreCase(result.getStrength())) {
                    weakCount++;
                }

            } catch (Exception e) {

                // Do not break dashboard if one password
                // cannot be decrypted.
            }
        }

        return weakCount;
    }

    // =========================
    // LOGIN ACTIVITY REPORT
    // =========================

    public List<AuditLog> getLoginActivity(String email) {

        return auditLogRepository
                .findByPerformedByAndActionOrderByTimestampDesc(
                        email,
                        "LOGIN"
                );
    }

    // =========================
    // SECURITY SUMMARY
    // =========================

    public SecuritySummary getSecuritySummary(String email) {

        long failedLogins =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessFalse(
                                email,
                                "LOGIN"
                        );

        long successfulLogins =
                auditLogRepository
                        .countByActionAndSuccessTrue("LOGIN");

        long securityAlerts =
                auditLogRepository
                        .findBySecurityAlertTrueOrderByTimestampDesc()
                        .stream()
                        .filter(log ->
                                email.equals(log.getPerformedBy()))
                        .count();

        return new SecuritySummary(
                failedLogins,
                successfulLogins,
                securityAlerts
        );
    }

    // =========================
    // SECURITY SUMMARY DTO
    // =========================

    public static class SecuritySummary {

        private long failedLogins;
        private long successfulLogins;
        private long securityAlerts;

        public SecuritySummary(
                long failedLogins,
                long successfulLogins,
                long securityAlerts) {

            this.failedLogins = failedLogins;
            this.successfulLogins = successfulLogins;
            this.securityAlerts = securityAlerts;
        }

        public long getFailedLogins() {
            return failedLogins;
        }

        public long getSuccessfulLogins() {
            return successfulLogins;
        }

        public long getSecurityAlerts() {
            return securityAlerts;
        }
    }
}

