package com.sunny.securevault.dto;

public class ReportResponse {

    // =========================
    // PASSWORD HEALTH
    // =========================

    private long totalCredentials;
    private long strongPasswords;
    private long mediumPasswords;
    private long weakPasswords;
    private long favoriteCredentials;
    private double passwordHealthPercentage;

    // =========================
    // LOGIN ACTIVITY
    // =========================

    private long totalLogins;
    private long successfulLogins;
    private long failedLogins;
    private long newDeviceLogins;
    private long securityAlerts;
    private long highRiskActivities;

    // =========================
    // SECURITY SUMMARY
    // =========================

    private int securityScore;

    public ReportResponse() {
    }

    public long getTotalCredentials() {
        return totalCredentials;
    }

    public void setTotalCredentials(long totalCredentials) {
        this.totalCredentials = totalCredentials;
    }

    public long getStrongPasswords() {
        return strongPasswords;
    }

    public void setStrongPasswords(long strongPasswords) {
        this.strongPasswords = strongPasswords;
    }

    public long getMediumPasswords() {
        return mediumPasswords;
    }

    public void setMediumPasswords(long mediumPasswords) {
        this.mediumPasswords = mediumPasswords;
    }

    public long getWeakPasswords() {
        return weakPasswords;
    }

    public void setWeakPasswords(long weakPasswords) {
        this.weakPasswords = weakPasswords;
    }

    public long getFavoriteCredentials() {
        return favoriteCredentials;
    }

    public void setFavoriteCredentials(long favoriteCredentials) {
        this.favoriteCredentials = favoriteCredentials;
    }

    public double getPasswordHealthPercentage() {
        return passwordHealthPercentage;
    }

    public void setPasswordHealthPercentage(double passwordHealthPercentage) {
        this.passwordHealthPercentage = passwordHealthPercentage;
    }

    public long getTotalLogins() {
        return totalLogins;
    }

    public void setTotalLogins(long totalLogins) {
        this.totalLogins = totalLogins;
    }

    public long getSuccessfulLogins() {
        return successfulLogins;
    }

    public void setSuccessfulLogins(long successfulLogins) {
        this.successfulLogins = successfulLogins;
    }

    public long getFailedLogins() {
        return failedLogins;
    }

    public void setFailedLogins(long failedLogins) {
        this.failedLogins = failedLogins;
    }

    public long getNewDeviceLogins() {
        return newDeviceLogins;
    }

    public void setNewDeviceLogins(long newDeviceLogins) {
        this.newDeviceLogins = newDeviceLogins;
    }

    public long getSecurityAlerts() {
        return securityAlerts;
    }

    public void setSecurityAlerts(long securityAlerts) {
        this.securityAlerts = securityAlerts;
    }

    public long getHighRiskActivities() {
        return highRiskActivities;
    }

    public void setHighRiskActivities(long highRiskActivities) {
        this.highRiskActivities = highRiskActivities;
    }

    public int getSecurityScore() {
        return securityScore;
    }

    public void setSecurityScore(int securityScore) {
        this.securityScore = securityScore;
    }
}

