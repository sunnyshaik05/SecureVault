package com.sunny.securevault.dto;

import java.time.LocalDateTime;
import java.util.List;

public class SecurityDashboardResponse {

    // =========================================================
    // SECURITY OVERVIEW
    // =========================================================

    private int securityScore;

    private long totalCredentials;

    private long weakPasswords;

    private long reusedPasswords;

    private long failedLogins;

    private long successfulLogins;

    private long securityAlerts;

    // =========================================================
    // PASSWORD HEALTH
    // =========================================================

    private long strongPasswords;

    private long oldPasswords;

    // =========================================================
    // ACCOUNT SECURITY
    // =========================================================

    private LocalDateTime lastLogin;

    private boolean accountSecure;

    // =========================================================
    // LOGIN ACTIVITY
    // =========================================================

    private List<LoginActivity> recentLogins;

    // =========================================================
    // SECURITY ALERTS
    // =========================================================

    private List<SecurityAlert> alerts;

    // =========================================================
    // RECENT SECURITY ACTIVITY
    // =========================================================

    private List<SecurityActivity> recentActivity;

    // =========================================================
    // GETTERS AND SETTERS
    // =========================================================

    public int getSecurityScore() {
        return securityScore;
    }

    public void setSecurityScore(int securityScore) {
        this.securityScore = securityScore;
    }

    public long getTotalCredentials() {
        return totalCredentials;
    }

    public void setTotalCredentials(long totalCredentials) {
        this.totalCredentials = totalCredentials;
    }

    public long getWeakPasswords() {
        return weakPasswords;
    }

    public void setWeakPasswords(long weakPasswords) {
        this.weakPasswords = weakPasswords;
    }

    public long getReusedPasswords() {
        return reusedPasswords;
    }

    public void setReusedPasswords(long reusedPasswords) {
        this.reusedPasswords = reusedPasswords;
    }

    public long getFailedLogins() {
        return failedLogins;
    }

    public void setFailedLogins(long failedLogins) {
        this.failedLogins = failedLogins;
    }

    public long getSuccessfulLogins() {
        return successfulLogins;
    }

    public void setSuccessfulLogins(long successfulLogins) {
        this.successfulLogins = successfulLogins;
    }

    public long getSecurityAlerts() {
        return securityAlerts;
    }

    public void setSecurityAlerts(long securityAlerts) {
        this.securityAlerts = securityAlerts;
    }

    public long getStrongPasswords() {
        return strongPasswords;
    }

    public void setStrongPasswords(long strongPasswords) {
        this.strongPasswords = strongPasswords;
    }

    public long getOldPasswords() {
        return oldPasswords;
    }

    public void setOldPasswords(long oldPasswords) {
        this.oldPasswords = oldPasswords;
    }

    public LocalDateTime getLastLogin() {
        return lastLogin;
    }

    public void setLastLogin(LocalDateTime lastLogin) {
        this.lastLogin = lastLogin;
    }

    public boolean isAccountSecure() {
        return accountSecure;
    }

    public void setAccountSecure(boolean accountSecure) {
        this.accountSecure = accountSecure;
    }

    public List<LoginActivity> getRecentLogins() {
        return recentLogins;
    }

    public void setRecentLogins(List<LoginActivity> recentLogins) {
        this.recentLogins = recentLogins;
    }

    public List<SecurityAlert> getAlerts() {
        return alerts;
    }

    public void setAlerts(List<SecurityAlert> alerts) {
        this.alerts = alerts;
    }

    public List<SecurityActivity> getRecentActivity() {
        return recentActivity;
    }

    public void setRecentActivity(
            List<SecurityActivity> recentActivity) {

        this.recentActivity = recentActivity;
    }

    // =========================================================
    // LOGIN ACTIVITY DTO
    // =========================================================

    public static class LoginActivity {

        private String action;

        private boolean success;

        private LocalDateTime timestamp;

        private String ipAddress;

        private String deviceInfo;

        private String riskLevel;

        public LoginActivity() {
        }

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(
                LocalDateTime timestamp) {

            this.timestamp = timestamp;
        }

        public String getIpAddress() {
            return ipAddress;
        }

        public void setIpAddress(String ipAddress) {
            this.ipAddress = ipAddress;
        }

        public String getDeviceInfo() {
            return deviceInfo;
        }

        public void setDeviceInfo(String deviceInfo) {
            this.deviceInfo = deviceInfo;
        }

        public String getRiskLevel() {
            return riskLevel;
        }

        public void setRiskLevel(String riskLevel) {
            this.riskLevel = riskLevel;
        }
    }

    // =========================================================
    // SECURITY ALERT DTO
    // =========================================================

    public static class SecurityAlert {

        private String action;

        private String message;

        private String riskLevel;

        private LocalDateTime timestamp;

        private String ipAddress;

        private String deviceInfo;

        public SecurityAlert() {
        }

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }

        public String getRiskLevel() {
            return riskLevel;
        }

        public void setRiskLevel(String riskLevel) {
            this.riskLevel = riskLevel;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(
                LocalDateTime timestamp) {

            this.timestamp = timestamp;
        }

        public String getIpAddress() {
            return ipAddress;
        }

        public void setIpAddress(String ipAddress) {
            this.ipAddress = ipAddress;
        }

        public String getDeviceInfo() {
            return deviceInfo;
        }

        public void setDeviceInfo(String deviceInfo) {
            this.deviceInfo = deviceInfo;
        }
    }

    // =========================================================
    // SECURITY ACTIVITY DTO
    // =========================================================

    public static class SecurityActivity {

        private String action;

        private String entityType;

        private Long entityId;

        private boolean success;

        private LocalDateTime timestamp;

        private String riskLevel;

        public SecurityActivity() {
        }

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }

        public String getEntityType() {
            return entityType;
        }

        public void setEntityType(
                String entityType) {

            this.entityType = entityType;
        }

        public Long getEntityId() {
            return entityId;
        }

        public void setEntityId(Long entityId) {
            this.entityId = entityId;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(
                LocalDateTime timestamp) {

            this.timestamp = timestamp;
        }

        public String getRiskLevel() {
            return riskLevel;
        }

        public void setRiskLevel(String riskLevel) {
            this.riskLevel = riskLevel;
        }
    }
}