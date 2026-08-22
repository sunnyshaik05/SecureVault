package com.sunny.securevault.dto;

import java.util.List;
import com.sunny.securevault.entity.AuditLog;

public class DashboardResponse {

    private long totalCredentials;
    private long sharedCredentials;
    private long weakPasswordCount;
    private long failedLoginCount;

    private List<AuditLog> recentSecurityAlerts;
    private List<AuditLog> recentUserActivity;

    public DashboardResponse() {
    }

    public long getTotalCredentials() {
        return totalCredentials;
    }

    public void setTotalCredentials(long totalCredentials) {
        this.totalCredentials = totalCredentials;
    }

    public long getSharedCredentials() {
        return sharedCredentials;
    }

    public void setSharedCredentials(long sharedCredentials) {
        this.sharedCredentials = sharedCredentials;
    }

    public long getWeakPasswordCount() {
        return weakPasswordCount;
    }

    public void setWeakPasswordCount(long weakPasswordCount) {
        this.weakPasswordCount = weakPasswordCount;
    }

    public long getFailedLoginCount() {
        return failedLoginCount;
    }

    public void setFailedLoginCount(long failedLoginCount) {
        this.failedLoginCount = failedLoginCount;
    }

    public List<AuditLog> getRecentSecurityAlerts() {
        return recentSecurityAlerts;
    }

    public void setRecentSecurityAlerts(List<AuditLog> recentSecurityAlerts) {
        this.recentSecurityAlerts = recentSecurityAlerts;
    }

    public List<AuditLog> getRecentUserActivity() {
        return recentUserActivity;
    }

    public void setRecentUserActivity(List<AuditLog> recentUserActivity) {
        this.recentUserActivity = recentUserActivity;
    }
}
