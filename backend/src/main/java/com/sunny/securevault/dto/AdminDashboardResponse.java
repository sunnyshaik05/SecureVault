package com.sunny.securevault.dto;

public class AdminDashboardResponse {

    private long totalUsers;
    private long mfaEnabledUsers;
    private long mfaDisabledUsers;
    private long adminUsers;

    public AdminDashboardResponse() {
    }

    public AdminDashboardResponse(
            long totalUsers,
            long mfaEnabledUsers,
            long mfaDisabledUsers,
            long adminUsers) {

        this.totalUsers = totalUsers;
        this.mfaEnabledUsers = mfaEnabledUsers;
        this.mfaDisabledUsers = mfaDisabledUsers;
        this.adminUsers = adminUsers;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getMfaEnabledUsers() {
        return mfaEnabledUsers;
    }

    public void setMfaEnabledUsers(long mfaEnabledUsers) {
        this.mfaEnabledUsers = mfaEnabledUsers;
    }

    public long getMfaDisabledUsers() {
        return mfaDisabledUsers;
    }

    public void setMfaDisabledUsers(long mfaDisabledUsers) {
        this.mfaDisabledUsers = mfaDisabledUsers;
    }

    public long getAdminUsers() {
        return adminUsers;
    }

    public void setAdminUsers(long adminUsers) {
        this.adminUsers = adminUsers;
    }
}