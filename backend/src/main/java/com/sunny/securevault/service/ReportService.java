
package com.sunny.securevault.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sunny.securevault.dto.ReportResponse;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.RiskLevel;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.util.AESUtil;

@Service
public class ReportService {

    private final CredentialRepository credentialRepository;
    private final AuditLogRepository auditLogRepository;
    private final AESUtil aesUtil;

    public ReportService(
            CredentialRepository credentialRepository,
            AuditLogRepository auditLogRepository,
            AESUtil aesUtil) {

        this.credentialRepository = credentialRepository;
        this.auditLogRepository = auditLogRepository;
        this.aesUtil = aesUtil;
    }

    // =========================================================
    // PASSWORD HEALTH REPORT
    // =========================================================

    public ReportResponse getPasswordHealthReport(Long userId) {

        ReportResponse response = new ReportResponse();

        List<Credential> credentials =
                credentialRepository.findByUserIdAndDeletedFalse(userId);

        long total = credentials.size();
        long strong = 0;
        long medium = 0;
        long weak = 0;
        long favorites = 0;

        for (Credential credential : credentials) {

            if (credential.isFavorite()) {
                favorites++;
            }

            try {

                String password =
                        aesUtil.decrypt(
                                credential.getEncryptedPassword()
                        );

                int score = calculatePasswordScore(password);

                if (score >= 80) {
                    strong++;
                } else if (score >= 50) {
                    medium++;
                } else {
                    weak++;
                }

            } catch (Exception e) {

                // If password cannot be decrypted,
                // consider it weak for reporting purposes.
                weak++;
            }
        }

        double healthPercentage = 0;

        if (total > 0) {
            healthPercentage =
                    ((strong * 100.0) + (medium * 60.0))
                            / total;
        }

        response.setTotalCredentials(total);
        response.setStrongPasswords(strong);
        response.setMediumPasswords(medium);
        response.setWeakPasswords(weak);
        response.setFavoriteCredentials(favorites);
        response.setPasswordHealthPercentage(
                Math.round(healthPercentage * 100.0) / 100.0
        );

        return response;
    }

    // =========================================================
    // LOGIN ACTIVITY REPORT
    // =========================================================

    public ReportResponse getLoginActivityReport(String email) {

        ReportResponse response = new ReportResponse();

        long successfulLogins =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessTrue(
                                email,
                                "LOGIN"
                        );

        long failedLogins =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessFalse(
                                email,
                                "LOGIN"
                        );

        List<AuditLog> loginLogs =
                auditLogRepository
                        .findByPerformedByAndActionOrderByTimestampDesc(
                                email,
                                "LOGIN"
                        );

        long newDeviceLogins =
                loginLogs.stream()
                        .filter(log ->
                                log.isSecurityAlert()
                                && log.getAlertMessage() != null
                                && log.getAlertMessage()
                                        .toLowerCase()
                                        .contains("new device")
                        )
                        .count();

        long securityAlerts =
                loginLogs.stream()
                        .filter(AuditLog::isSecurityAlert)
                        .count();

        long highRiskActivities =
                loginLogs.stream()
                        .filter(log ->
                                log.getRiskLevel() == RiskLevel.HIGH
                        )
                        .count();

        response.setSuccessfulLogins(successfulLogins);
        response.setFailedLogins(failedLogins);
        response.setTotalLogins(
                successfulLogins + failedLogins
        );
        response.setNewDeviceLogins(newDeviceLogins);
        response.setSecurityAlerts(securityAlerts);
        response.setHighRiskActivities(highRiskActivities);

        return response;
    }

    // =========================================================
    // SECURITY SUMMARY REPORT
    // =========================================================

    public ReportResponse getSecuritySummary(String email, Long userId) {

        ReportResponse passwordReport =
                getPasswordHealthReport(userId);

        ReportResponse loginReport =
                getLoginActivityReport(email);

        ReportResponse response = new ReportResponse();

        response.setTotalCredentials(
                passwordReport.getTotalCredentials()
        );

        response.setStrongPasswords(
                passwordReport.getStrongPasswords()
        );

        response.setMediumPasswords(
                passwordReport.getMediumPasswords()
        );

        response.setWeakPasswords(
                passwordReport.getWeakPasswords()
        );

        response.setFavoriteCredentials(
                passwordReport.getFavoriteCredentials()
        );

        response.setPasswordHealthPercentage(
                passwordReport.getPasswordHealthPercentage()
        );

        response.setTotalLogins(
                loginReport.getTotalLogins()
        );

        response.setSuccessfulLogins(
                loginReport.getSuccessfulLogins()
        );

        response.setFailedLogins(
                loginReport.getFailedLogins()
        );

        response.setNewDeviceLogins(
                loginReport.getNewDeviceLogins()
        );

        response.setSecurityAlerts(
                loginReport.getSecurityAlerts()
        );

        response.setHighRiskActivities(
                loginReport.getHighRiskActivities()
        );

        // Overall security score
        int score = calculateSecurityScore(
                passwordReport,
                loginReport
        );

        response.setSecurityScore(score);

        return response;
    }

    // =========================================================
    // PASSWORD STRENGTH CALCULATION
    // =========================================================

    private int calculatePasswordScore(String password) {

        if (password == null || password.isEmpty()) {
            return 0;
        }

        int score = 0;

        // Length
        if (password.length() >= 8) {
            score += 20;
        }

        if (password.length() >= 12) {
            score += 20;
        }

        // Lowercase
        if (password.matches(".*[a-z].*")) {
            score += 10;
        }

        // Uppercase
        if (password.matches(".*[A-Z].*")) {
            score += 15;
        }

        // Number
        if (password.matches(".*[0-9].*")) {
            score += 15;
        }

        // Special character
        if (password.matches(".*[^a-zA-Z0-9].*")) {
            score += 20;
        }

        return Math.min(score, 100);
    }

    // =========================================================
    // SECURITY SCORE
    // =========================================================

    private int calculateSecurityScore(
            ReportResponse passwordReport,
            ReportResponse loginReport) {

        int score = 100;

        // Weak passwords
        score -= passwordReport.getWeakPasswords() * 5;

        // Medium passwords
        score -= passwordReport.getMediumPasswords() * 2;

        // Failed logins
        score -= loginReport.getFailedLogins() * 2;

        // Security alerts
        score -= loginReport.getSecurityAlerts() * 3;

        // High risk activity
        score -= loginReport.getHighRiskActivities() * 5;

        if (score < 0) {
            score = 0;
        }

        if (score > 100) {
            score = 100;
        }

        return score;
    }
}

