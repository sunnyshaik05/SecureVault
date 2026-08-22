
package com.sunny.securevault.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunny.securevault.dto.SecurityDashboardResponse;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.util.AESUtil;

@Service
@Transactional(readOnly = true)
public class SecurityService {

    private final CredentialRepository credentialRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final AESUtil aesUtil;

    public SecurityService(
            CredentialRepository credentialRepository,
            AuditLogRepository auditLogRepository,
            UserRepository userRepository,
            AESUtil aesUtil) {

        this.credentialRepository = credentialRepository;
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
        this.aesUtil = aesUtil;
    }

    // =========================================================
    // SECURITY DASHBOARD
    // =========================================================

    public SecurityDashboardResponse getSecurityDashboard(Long userId) {

        SecurityDashboardResponse response =
                new SecurityDashboardResponse();

        // =====================================================
        // USER
        // =====================================================

        String userEmail = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"))
                .getEmail();

        // =====================================================
        // ACTIVE CREDENTIALS
        // =====================================================

        List<Credential> credentials =
                credentialRepository
                        .findByUserIdAndDeletedFalse(userId);

        response.setTotalCredentials(credentials.size());

        // =====================================================
        // PASSWORD HEALTH
        // =====================================================

        long weakPasswords = 0;
        long strongPasswords = 0;
        long oldPasswords = 0;

        Map<String, Integer> passwordFrequency =
                new HashMap<>();

        LocalDateTime now = LocalDateTime.now();

        for (Credential credential : credentials) {

            String password =
                    decryptPassword(
                            credential.getEncryptedPassword());

            if (password == null) {
                continue;
            }

            // Password strength
            if (isWeakPassword(password)) {
                weakPasswords++;
            } else {
                strongPasswords++;
            }

            // Password reuse
            passwordFrequency.put(
                    password,
                    passwordFrequency.getOrDefault(password, 0) + 1
            );

            // Old password
            LocalDateTime passwordDate =
                    credential.getUpdatedAt() != null
                            ? credential.getUpdatedAt()
                            : credential.getCreatedAt();

            if (passwordDate != null &&
                    passwordDate.isBefore(
                            now.minusDays(90))) {

                oldPasswords++;
            }
        }

        // =====================================================
        // REUSED PASSWORDS
        // =====================================================

        long reusedPasswords =
                passwordFrequency.values()
                        .stream()
                        .filter(count -> count > 1)
                        .mapToLong(Integer::longValue)
                        .sum();

        response.setWeakPasswords(weakPasswords);
        response.setStrongPasswords(strongPasswords);
        response.setReusedPasswords(reusedPasswords);
        response.setOldPasswords(oldPasswords);

        // =====================================================
        // LOGIN STATISTICS
        // =====================================================

        long failedLogins =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessFalse(
                                userEmail,
                                "LOGIN"
                        );

        long successfulLogins =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessTrue(
                                userEmail,
                                "LOGIN"
                        );

        response.setFailedLogins(failedLogins);
        response.setSuccessfulLogins(successfulLogins);

        // =====================================================
        // LOGIN ACTIVITY
        // =====================================================

        List<AuditLog> loginLogs =
                auditLogRepository
                        .findByPerformedByAndActionOrderByTimestampDesc(
                                userEmail,
                                "LOGIN"
                        );

        // Last successful login
        for (AuditLog log : loginLogs) {

            if (log.isSuccess()) {

                response.setLastLogin(
                        log.getTimestamp());

                break;
            }
        }

        // =====================================================
        // RECENT LOGIN ACTIVITY - LATEST 5
        // =====================================================

        List<SecurityDashboardResponse.LoginActivity>
                recentLogins =
                new ArrayList<>();

        for (AuditLog log : loginLogs) {

            SecurityDashboardResponse.LoginActivity login =
                    new SecurityDashboardResponse.LoginActivity();

            login.setAction(log.getAction());
            login.setSuccess(log.isSuccess());
            login.setTimestamp(log.getTimestamp());
            login.setIpAddress(log.getIpAddress());
            login.setDeviceInfo(log.getDeviceInfo());

            if (log.getRiskLevel() != null) {
                login.setRiskLevel(
                        log.getRiskLevel().name());
            }

            recentLogins.add(login);

            if (recentLogins.size() >= 5) {
                break;
            }
        }

        response.setRecentLogins(recentLogins);

        // =====================================================
        // SECURITY ALERTS
        // =====================================================

        List<AuditLog> alertLogs =
                auditLogRepository
                        .findBySecurityAlertTrueOrderByTimestampDesc();

        List<SecurityDashboardResponse.SecurityAlert>
                alerts =
                new ArrayList<>();

        for (AuditLog log : alertLogs) {

            /*
             * Repository returns all security alerts.
             * Only show alerts belonging to this user.
             */
            if (!userEmail.equals(log.getPerformedBy())) {
                continue;
            }

            SecurityDashboardResponse.SecurityAlert alert =
                    new SecurityDashboardResponse.SecurityAlert();

            alert.setAction(log.getAction());
            alert.setMessage(log.getAlertMessage());
            alert.setTimestamp(log.getTimestamp());
            alert.setIpAddress(log.getIpAddress());
            alert.setDeviceInfo(log.getDeviceInfo());

            if (log.getRiskLevel() != null) {
                alert.setRiskLevel(
                        log.getRiskLevel().name());
            }

            alerts.add(alert);

            // Latest 5 security alerts only
            if (alerts.size() >= 5) {
                break;
            }
        }

        response.setSecurityAlerts(alerts.size());
        response.setAlerts(alerts);

        // =====================================================
        // RECENT SECURITY ACTIVITY - LATEST 5
        // =====================================================

        List<AuditLog> activityLogs =
                auditLogRepository
                        .findTop5ByPerformedByOrderByTimestampDesc(
                                userEmail);

        List<SecurityDashboardResponse.SecurityActivity>
                recentActivity =
                new ArrayList<>();

        for (AuditLog log : activityLogs) {

            SecurityDashboardResponse.SecurityActivity activity =
                    new SecurityDashboardResponse.SecurityActivity();

            activity.setAction(log.getAction());
            activity.setEntityType(log.getEntityType());
            activity.setEntityId(log.getEntityId());
            activity.setSuccess(log.isSuccess());
            activity.setTimestamp(log.getTimestamp());

            if (log.getRiskLevel() != null) {
                activity.setRiskLevel(
                        log.getRiskLevel().name());
            }

            recentActivity.add(activity);
        }

        response.setRecentActivity(recentActivity);

        // =====================================================
        // ACCOUNT SECURITY
        // =====================================================

        boolean accountSecure =
                failedLogins == 0 &&
                alerts.isEmpty();

        response.setAccountSecure(accountSecure);

        // =====================================================
        // SECURITY SCORE
        // =====================================================

        int securityScore =
                calculateSecurityScore(
                        credentials.size(),
                        weakPasswords,
                        reusedPasswords,
                        oldPasswords,
                        failedLogins,
                        alerts.size()
                );

        response.setSecurityScore(securityScore);

        return response;
    }

    // =========================================================
    // DECRYPT PASSWORD
    // =========================================================

    private String decryptPassword(String encryptedPassword) {

        if (encryptedPassword == null ||
                encryptedPassword.isBlank()) {

            return null;
        }

        try {

            return aesUtil.decrypt(encryptedPassword);

        } catch (Exception e) {

            return null;
        }
    }

    // =========================================================
    // PASSWORD STRENGTH
    // =========================================================

    private boolean isWeakPassword(String password) {

        if (password == null ||
                password.length() < 8) {

            return true;
        }

        boolean hasUppercase =
                password.matches(".*[A-Z].*");

        boolean hasLowercase =
                password.matches(".*[a-z].*");

        boolean hasDigit =
                password.matches(".*[0-9].*");

        boolean hasSpecial =
                password.matches(".*[^A-Za-z0-9].*");

        return !(hasUppercase &&
                hasLowercase &&
                hasDigit &&
                hasSpecial);
    }

    // =========================================================
    // SECURITY SCORE
    // =========================================================

    private int calculateSecurityScore(
            long totalCredentials,
            long weakPasswords,
            long reusedPasswords,
            long oldPasswords,
            long failedLogins,
            long securityAlerts) {

        if (totalCredentials == 0) {
            return 100;
        }

        double score = 100;

        // Weak passwords
        score -=
                ((double) weakPasswords /
                        totalCredentials) * 30;

        // Reused passwords
        score -=
                ((double) reusedPasswords /
                        totalCredentials) * 25;

        // Old passwords
        score -=
                ((double) oldPasswords /
                        totalCredentials) * 15;

        // Failed logins
        if (failedLogins > 0) {

            score -= Math.min(
                    failedLogins * 3,
                    15);
        }

        // Security alerts
        if (securityAlerts > 0) {

            score -= Math.min(
                    securityAlerts * 5,
                    15);
        }

        score = Math.max(
                0,
                Math.min(100, score));

        return (int) Math.round(score);
    }
}

