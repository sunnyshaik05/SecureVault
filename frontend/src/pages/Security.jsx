import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  LockKeyhole,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock3,
  Activity,
  Monitor,
  Globe,
  TrendingUp,
  AlertCircle,
  Loader2,
} from "lucide-react";

import api from "../api/api";

function Security() {
  const user = useSelector((state) => state.auth.user);

  const [securityData, setSecurityData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // =========================================================
  // FETCH SECURITY DASHBOARD
  // =========================================================

  const fetchSecurityDashboard = useCallback(
    async (isRefresh = false) => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await api.get(
          "/security/dashboard",
          {
            params: {
              userId: user.id,
            },
          }
        );

        console.log(
          "SECURITY DASHBOARD =",
          response.data
        );

        setSecurityData(response.data);
      } catch (err) {
        console.error(
          "SECURITY DASHBOARD ERROR =",
          err
        );

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          setError(
            "Your session has expired. Please login again."
          );
        } else {
          setError(
            err.response?.data?.message ||
              err.response?.data?.error ||
              "Failed to load security dashboard."
          );
        }

        setSecurityData(null);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id]
  );

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchSecurityDashboard();
  }, [fetchSecurityDashboard]);

  // =========================================================
  // LOGIN CHECK
  // =========================================================

  if (!user?.id) {
    return (
      <div className="mx-auto flex min-h-[500px] w-full max-w-[1400px] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="mx-auto mb-4 h-10 w-10 text-[#8996AD]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Please login
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            Login to access security monitoring.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[500px] w-full max-w-[1400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#3E6BF0]" />

          <p className="mt-3 text-sm text-[#8996AD]">
            Loading security dashboard...
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // HELPERS
  // =========================================================

  const data = securityData || {};

  const securityScore =
    Number(data.securityScore ?? 0);

  const totalCredentials =
    Number(data.totalCredentials ?? 0);

  const weakPasswords =
    Number(data.weakPasswords ?? 0);

  const reusedPasswords =
    Number(data.reusedPasswords ?? 0);

  const oldPasswords =
    Number(data.oldPasswords ?? 0);

  const strongPasswords =
    Number(data.strongPasswords ?? 0);

  const failedLogins =
    Number(data.failedLogins ?? 0);

  const successfulLogins =
    Number(data.successfulLogins ?? 0);

  const securityAlerts =
    Number(data.securityAlerts ?? 0);

  const recentLogins =
    Array.isArray(data.recentLogins)
      ? data.recentLogins
      : [];

  const alerts =
    Array.isArray(data.alerts)
      ? data.alerts
      : [];

  const recentActivity =
    Array.isArray(data.recentActivity)
      ? data.recentActivity
      : [];

  const accountSecure =
    Boolean(data.accountSecure);

  // =========================================================
  // SCORE LABEL
  // =========================================================

  const getScoreLabel = () => {
    if (securityScore >= 80) {
      return "Excellent";
    }

    if (securityScore >= 60) {
      return "Good";
    }

    if (securityScore >= 40) {
      return "Needs attention";
    }

    return "Critical";
  };

  const getScoreIcon = () => {
    if (securityScore >= 60) {
      return (
        <ShieldCheck className="h-7 w-7" />
      );
    }

    return (
      <ShieldAlert className="h-7 w-7" />
    );
  };

  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (value) => {
  if (!value) {
    return "Never";
  }

  try {
    // Backend LocalDateTime is stored/returned as UTC
    const utcValue =
      typeof value === "string" && !value.endsWith("Z")
        ? `${value}Z`
        : value;

    const date = new Date(utcValue);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return value;
  }
};

  // =========================================================
  // RISK STYLE
  // =========================================================

  const getRiskStyle = (risk) => {
    const value =
      String(risk || "").toUpperCase();

    if (value === "HIGH" || value === "CRITICAL") {
      return "border-[#E5534B]/30 bg-[#E5534B]/10 text-[#E5534B]";
    }

    if (value === "MEDIUM") {
      return "border-[#F5A524]/30 bg-[#F5A524]/10 text-[#F5A524]";
    }

    return "border-[#20B26B]/30 bg-[#20B26B]/10 text-[#20B26B]";
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="mx-auto w-full max-w-[1400px]">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10 text-[#3E6BF0]">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <div>
            <h1 className="font-display text-[30px] font-bold tracking-tight text-[#E7ECF5]">
              Security
            </h1>

            <p className="mt-1 text-sm text-[#8996AD]">
              Monitor your account and credential security
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() =>
            fetchSecurityDashboard(true)
          }
          disabled={refreshing}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing
                ? "animate-spin"
                : ""
            }`}
          />

          Refresh
        </button>

      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">

          <AlertCircle className="h-4 w-4 shrink-0" />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
          >
            ×
          </button>

        </div>
      )}

      {/* =====================================================
          SECURITY OVERVIEW
      ===================================================== */}

      <div className="mb-6 grid gap-5 lg:grid-cols-[1.1fr_1fr_1fr_1fr]">

        {/* SCORE */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Security Score
              </p>

              <div className="mt-3 flex items-center gap-3">

                <span className="font-display text-4xl font-bold text-[#E7ECF5]">
                  {securityScore}
                </span>

                <span className="text-sm text-[#66748C]">
                  / 100
                </span>

              </div>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              {getScoreIcon()}
            </div>

          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#182235]">

            <div
              className="h-full rounded-full bg-[#3E6BF0] transition-all duration-500"
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, securityScore)
                )}%`,
              }}
            />

          </div>

          <div className="mt-3 flex items-center justify-between">

            <span className="text-sm font-medium text-[#E7ECF5]">
              {getScoreLabel()}
            </span>

            <TrendingUp className="h-4 w-4 text-[#3E6BF0]" />

          </div>

        </div>

        {/* ACCOUNT STATUS */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Account Status
              </p>

              <p className="mt-3 text-xl font-bold text-[#E7ECF5]">
                {accountSecure
                  ? "Secure"
                  : "Needs attention"}
              </p>
            </div>

            <div
              className={`flex h-11 w-11 items-center justify-center rounded-lg ${
                accountSecure
                  ? "bg-[#20B26B]/10 text-[#20B26B]"
                  : "bg-[#E5534B]/10 text-[#E5534B]"
              }`}
            >
              {accountSecure ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <ShieldAlert className="h-6 w-6" />
              )}
            </div>

          </div>

          <p className="mt-4 text-xs text-[#8996AD]">
            Based on recent login activity and security alerts.
          </p>

        </div>

        {/* CREDENTIALS */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Credentials
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {totalCredentials}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <KeyRound className="h-6 w-6" />
            </div>

          </div>

          <p className="mt-4 text-xs text-[#8996AD]">
            Active credentials in your vault.
          </p>

        </div>

        {/* ALERTS */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-start justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Security Alerts
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {securityAlerts}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5A524]/10 text-[#F5A524]">
              <ShieldAlert className="h-6 w-6" />
            </div>

          </div>

          <p className="mt-4 text-xs text-[#8996AD]">
            Detected security events.
          </p>

        </div>

      </div>

      {/* =====================================================
          PASSWORD HEALTH
      ===================================================== */}

      <div className="mb-6 rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="border-b border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <LockKeyhole className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
                Password Health
              </h2>

              <p className="mt-1 text-xs text-[#8996AD]">
                Strength and hygiene of your stored passwords
              </p>
            </div>

          </div>

        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* STRONG */}

          <div className="rounded-lg border border-[#20B26B]/20 bg-[#20B26B]/5 p-4">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold text-[#8996AD]">
                Strong
              </span>

              <CheckCircle2 className="h-4 w-4 text-[#20B26B]" />

            </div>

            <p className="mt-3 text-2xl font-bold text-[#E7ECF5]">
              {strongPasswords}
            </p>

          </div>

          {/* WEAK */}

          <div className="rounded-lg border border-[#E5534B]/20 bg-[#E5534B]/5 p-4">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold text-[#8996AD]">
                Weak
              </span>

              <ShieldAlert className="h-4 w-4 text-[#E5534B]" />

            </div>

            <p className="mt-3 text-2xl font-bold text-[#E7ECF5]">
              {weakPasswords}
            </p>

          </div>

          {/* REUSED */}

          <div className="rounded-lg border border-[#F5A524]/20 bg-[#F5A524]/5 p-4">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold text-[#8996AD]">
                Reused
              </span>

              <AlertTriangle className="h-4 w-4 text-[#F5A524]" />

            </div>

            <p className="mt-3 text-2xl font-bold text-[#E7ECF5]">
              {reusedPasswords}
            </p>

          </div>

          {/* OLD */}

          <div className="rounded-lg border border-[#2A354A] bg-[#182235]/40 p-4">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold text-[#8996AD]">
                Older than 90 days
              </span>

              <Clock3 className="h-4 w-4 text-[#8FA9D6]" />

            </div>

            <p className="mt-3 text-2xl font-bold text-[#E7ECF5]">
              {oldPasswords}
            </p>

          </div>

        </div>

      </div>

      {/* =====================================================
          LOGIN STATISTICS
      ===================================================== */}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#20B26B]/10 text-[#20B26B]">
              <CheckCircle2 className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#8996AD]">
                Successful Logins
              </p>

              <p className="mt-1 text-2xl font-bold text-[#E7ECF5]">
                {successfulLogins}
              </p>
            </div>

          </div>

        </div>

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E5534B]/10 text-[#E5534B]">
              <XCircle className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#8996AD]">
                Failed Logins
              </p>

              <p className="mt-1 text-2xl font-bold text-[#E7ECF5]">
                {failedLogins}
              </p>
            </div>

          </div>

        </div>

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <Clock3 className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#8996AD]">
                Last Successful Login
              </p>

              <p className="mt-1 truncate text-sm font-semibold text-[#E7ECF5]">
                {formatDate(data.lastLogin)}
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          RECENT LOGIN ACTIVITY
      ===================================================== */}

      <div className="mb-6 overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <Activity className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
                Recent Login Activity
              </h2>

              <p className="mt-1 text-xs text-[#8996AD]">
                Recent login attempts recorded by SecureVault
              </p>
            </div>

          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs text-[#8FA9D6]">
            {recentLogins.length}
          </span>

        </div>

        {recentLogins.length === 0 ? (

          <div className="flex min-h-[180px] flex-col items-center justify-center px-5 text-center">

            <Activity className="h-9 w-9 text-[#66748C]" />

            <p className="mt-3 text-sm font-medium text-[#E7ECF5]">
              No login activity
            </p>

            <p className="mt-1 text-xs text-[#8996AD]">
              Login activity will appear here.
            </p>

          </div>

        ) : (

          <div>

            {recentLogins.map(
              (login, index) => (
                <div
                  key={`${login.timestamp}-${index}`}
                  className="flex flex-col gap-4 border-b border-[#232D40] px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div className="flex min-w-0 items-center gap-4">

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        login.success
                          ? "bg-[#20B26B]/10 text-[#20B26B]"
                          : "bg-[#E5534B]/10 text-[#E5534B]"
                      }`}
                    >
                      {login.success ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )}
                    </div>

                    <div className="min-w-0">

                      <p className="text-sm font-semibold text-[#E7ECF5]">
                        {login.success
                          ? "Successful login"
                          : "Failed login"}
                      </p>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#8996AD]">

                        {login.ipAddress && (
                          <span className="flex items-center gap-1">
                            <Globe className="h-3.5 w-3.5" />
                            {login.ipAddress}
                          </span>
                        )}

                        {login.deviceInfo && (
                          <span className="flex items-center gap-1">
                            <Monitor className="h-3.5 w-3.5" />
                            {login.deviceInfo}
                          </span>
                        )}

                      </div>

                    </div>

                  </div>

                  <div className="flex shrink-0 items-center gap-3">

                    {login.riskLevel && (
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${getRiskStyle(
                          login.riskLevel
                        )}`}
                      >
                        {login.riskLevel}
                      </span>
                    )}

                    <span className="text-xs text-[#66748C]">
                      {formatDate(
                        login.timestamp
                      )}
                    </span>

                  </div>

                </div>
              )
            )}

          </div>

        )}

      </div>

      {/* =====================================================
          SECURITY ALERTS
      ===================================================== */}

      <div className="mb-6 overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5A524]/10 text-[#F5A524]">
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
                Security Alerts
              </h2>

              <p className="mt-1 text-xs text-[#8996AD]">
                Security events requiring your attention
              </p>
            </div>

          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs text-[#8FA9D6]">
            {alerts.length}
          </span>

        </div>

        {alerts.length === 0 ? (

          <div className="flex min-h-[180px] flex-col items-center justify-center px-5 text-center">

            <CheckCircle2 className="h-9 w-9 text-[#20B26B]" />

            <p className="mt-3 text-sm font-medium text-[#E7ECF5]">
              No security alerts
            </p>

            <p className="mt-1 text-xs text-[#8996AD]">
              Your account has no recorded security alerts.
            </p>

          </div>

        ) : (

          <div>

            {alerts.map(
              (alert, index) => (
                <div
                  key={`${alert.timestamp}-${index}`}
                  className="border-b border-[#232D40] px-5 py-4 last:border-b-0"
                >

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="flex min-w-0 gap-4">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E5534B]/10 text-[#E5534B]">
                        <AlertTriangle className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">

                        <p className="text-sm font-semibold text-[#E7ECF5]">
                          {alert.action ||
                            "Security alert"}
                        </p>

                        <p className="mt-1 text-sm text-[#8996AD]">
                          {alert.message ||
                            "Security event detected."}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#66748C]">

                          {alert.ipAddress && (
                            <span className="flex items-center gap-1">
                              <Globe className="h-3.5 w-3.5" />
                              {alert.ipAddress}
                            </span>
                          )}

                          {alert.deviceInfo && (
                            <span className="flex items-center gap-1">
                              <Monitor className="h-3.5 w-3.5" />
                              {alert.deviceInfo}
                            </span>
                          )}

                        </div>

                      </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-3">

                      {alert.riskLevel && (
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${getRiskStyle(
                            alert.riskLevel
                          )}`}
                        >
                          {alert.riskLevel}
                        </span>
                      )}

                      <span className="text-xs text-[#66748C]">
                        {formatDate(
                          alert.timestamp
                        )}
                      </span>

                    </div>

                  </div>

                </div>
              )
            )}

          </div>

        )}

      </div>

      {/* =====================================================
          RECENT SECURITY ACTIVITY
      ===================================================== */}

      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <Activity className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
                Recent Security Activity
              </h2>

              <p className="mt-1 text-xs text-[#8996AD]">
                Latest actions performed on your account
              </p>
            </div>

          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs text-[#8FA9D6]">
            {recentActivity.length}
          </span>

        </div>

        {recentActivity.length === 0 ? (

          <div className="flex min-h-[180px] flex-col items-center justify-center px-5 text-center">

            <Activity className="h-9 w-9 text-[#66748C]" />

            <p className="mt-3 text-sm font-medium text-[#E7ECF5]">
              No recent activity
            </p>

            <p className="mt-1 text-xs text-[#8996AD]">
              Security activity will appear here.
            </p>

          </div>

        ) : (

          <div>

            {recentActivity.map(
              (activity, index) => (
                <div
                  key={`${activity.timestamp}-${index}`}
                  className="flex flex-col gap-3 border-b border-[#232D40] px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div className="flex items-center gap-4">

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        activity.success
                          ? "bg-[#20B26B]/10 text-[#20B26B]"
                          : "bg-[#E5534B]/10 text-[#E5534B]"
                      }`}
                    >
                      {activity.success ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )}
                    </div>

                    <div>

                      <p className="text-sm font-semibold text-[#E7ECF5]">
                        {activity.action ||
                          "Activity"}
                      </p>

                      <p className="mt-1 text-xs text-[#8996AD]">
                        {activity.entityType
                          ? `${activity.entityType}${
                              activity.entityId
                                ? ` #${activity.entityId}`
                                : ""
                            }`
                          : "Security event"}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    {activity.riskLevel && (
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${getRiskStyle(
                          activity.riskLevel
                        )}`}
                      >
                        {activity.riskLevel}
                      </span>
                    )}

                    <span className="text-xs text-[#66748C]">
                      {formatDate(
                        activity.timestamp
                      )}
                    </span>

                  </div>

                </div>
              )
            )}

          </div>

        )}

      </div>

    </div>
  );
}

export default Security;