import { useEffect, useState } from "react";
import {
  KeyRound,
  Share2,
  ShieldAlert,
  LogIn,
  AlertTriangle,
  Activity,
  RefreshCw,
  ShieldCheck,
  Clock,
} from "lucide-react";

const API_URL = "https://securevault-production-b011.up.railway.app/api";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getUser = () => {
    try {
      const svUser = localStorage.getItem("sv_user");
      const normalUser = localStorage.getItem("user");

      const user = svUser
        ? JSON.parse(svUser)
        : normalUser
        ? JSON.parse(normalUser)
        : null;

      return user;
    } catch (error) {
      console.error("User parse error:", error);
      return null;
    }
  };

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("sv_token");
      const user = getUser();

      console.log("Dashboard user:", user);

      if (!user) {
        throw new Error("User information not found.");
      }

      const userId = user.id || user.userId;
      const email = user.email;

      if (!userId) {
        console.error("User object does not contain ID:", user);
        throw new Error("User ID not found.");
      }

      if (!email) {
        console.error("User object does not contain email:", user);
        throw new Error("User email not found.");
      }

      const response = await fetch(
        `${API_URL}/analytics/dashboard/${userId}?email=${encodeURIComponent(
          email
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Dashboard request failed: ${response.status}`
        );
      }

      const data = await response.json();

      console.log("Dashboard response:", data);

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#8996AD]">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#111827] border border-red-500/20 rounded-2xl p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />

            <h2 className="text-lg font-semibold">
              Unable to load dashboard
            </h2>

            <p className="text-[#8996AD] mt-2">
              {error}
            </p>

            <button
              onClick={fetchDashboard}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalCredentials =
    dashboard?.totalCredentials ?? 0;

  const sharedCredentials =
    dashboard?.sharedCredentials ?? 0;

  const weakPasswordCount =
    dashboard?.weakPasswordCount ?? 0;

  const failedLoginCount =
    dashboard?.failedLoginCount ?? 0;

  const recentSecurityAlerts =
    dashboard?.recentSecurityAlerts ?? [];

  const recentUserActivity =
    dashboard?.recentUserActivity ?? [];

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-indigo-400" />
              </div>

              <div>
                <h1 className="font-display text-3xl font-bold">
                  SecureVault Dashboard
                </h1>

                <p className="mt-1 text-[#8996AD]">
                  Welcome to your secure credential vault.
                </p>
              </div>

            </div>
          </div>

          <button
            onClick={fetchDashboard}
            className="w-fit flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-700 bg-[#111827] hover:bg-[#182033] transition text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>

        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          <DashboardCard
            icon={<KeyRound className="w-5 h-5" />}
            title="Total Credentials"
            value={totalCredentials}
            description="Active credentials in vault"
          />

          <DashboardCard
            icon={<Share2 className="w-5 h-5" />}
            title="Shared Credentials"
            value={sharedCredentials}
            description="Currently shared credentials"
          />

          <DashboardCard
            icon={<ShieldAlert className="w-5 h-5" />}
            title="Weak Passwords"
            value={weakPasswordCount}
            description="Credentials needing attention"
            danger={weakPasswordCount > 0}
          />

          <DashboardCard
            icon={<LogIn className="w-5 h-5" />}
            title="Failed Logins"
            value={failedLoginCount}
            description="Failed login attempts"
            danger={failedLoginCount > 0}
          />

        </div>

        {/* MAIN SECTIONS */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">

          {/* SECURITY ALERTS */}

          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Recent Security Alerts
                  </h2>

                  <p className="text-sm text-[#8996AD]">
                    Latest detected security events
                  </p>
                </div>

              </div>

              <span className="text-xs text-[#8996AD]">
                {recentSecurityAlerts.length}
              </span>

            </div>

            {recentSecurityAlerts.length === 0 ? (
              <EmptyState
                icon={
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                }
                text="No security alerts"
                description="Your account has no recent security alerts."
              />
            ) : (
              <div className="space-y-3">
                {recentSecurityAlerts.map((alert) => (
                  <ActivityItem
                    key={alert.id}
                    type="alert"
                    title={
                      alert.alertMessage ||
                      alert.action ||
                      "Security alert"
                    }
                    time={formatDate(alert.timestamp)}
                    risk={alert.riskLevel}
                  />
                ))}
              </div>
            )}

          </div>

          {/* RECENT ACTIVITY */}

          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-indigo-400" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Recent Activity
                  </h2>

                  <p className="text-sm text-[#8996AD]">
                    Your latest account activity
                  </p>
                </div>

              </div>

              <span className="text-xs text-[#8996AD]">
                {recentUserActivity.length}
              </span>

            </div>

            {recentUserActivity.length === 0 ? (
              <EmptyState
                icon={
                  <Activity className="w-5 h-5 text-indigo-400" />
                }
                text="No recent activity"
                description="Your recent activity will appear here."
              />
            ) : (
              <div className="space-y-3">
                {recentUserActivity.map((activity) => (
                  <ActivityItem
                    key={activity.id}
                    type="activity"
                    title={
                      activity.action ||
                      "Account activity"
                    }
                    time={formatDate(activity.timestamp)}
                    success={activity.success}
                  />
                ))}
              </div>
            )}

          </div>

        </div>

        {/* SECURITY OVERVIEW */}

        <div className="mt-6 bg-[#111827] border border-gray-800 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>

            <div>
              <h2 className="font-semibold">
                Security Overview
              </h2>

              <p className="text-sm text-[#8996AD]">
                Current state of your SecureVault account
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <OverviewItem
              label="Vault Credentials"
              value={totalCredentials}
              description="Active credentials"
            />

            <OverviewItem
              label="Shared"
              value={sharedCredentials}
              description="Credentials shared with others"
            />

            <OverviewItem
              label="Password Health"
              value={
                weakPasswordCount === 0
                  ? "Good"
                  : "Attention"
              }
              description={
                weakPasswordCount === 0
                  ? "No weak passwords detected"
                  : `${weakPasswordCount} weak password${
                      weakPasswordCount > 1 ? "s" : ""
                    } detected`
              }
              danger={weakPasswordCount > 0}
            />

          </div>

        </div>

      </div>
    </div>
  );
}


/* =========================================================
   DASHBOARD CARD
========================================================= */

function DashboardCard({
  icon,
  title,
  value,
  description,
  danger = false,
}) {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition">

      <div className="flex items-start justify-between">

        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            danger
              ? "bg-red-500/10 text-red-400"
              : "bg-indigo-500/10 text-indigo-400"
          }`}
        >
          {icon}
        </div>

        {danger && (
          <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-full">
            Attention
          </span>
        )}

      </div>

      <div className="mt-5">

        <p className="text-sm text-[#8996AD]">
          {title}
        </p>

        <p className="text-3xl font-semibold mt-1">
          {value}
        </p>

        <p className="text-xs text-gray-500 mt-2">
          {description}
        </p>

      </div>

    </div>
  );
}


/* =========================================================
   ACTIVITY ITEM
========================================================= */

function ActivityItem({
  type,
  title,
  time,
  risk,
  success,
}) {
  const isAlert = type === "alert";

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0A0E17] border border-gray-800">

      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          isAlert
            ? "bg-red-500/10"
            : success
            ? "bg-emerald-500/10"
            : "bg-gray-800"
        }`}
      >
        {isAlert ? (
          <AlertTriangle className="w-4 h-4 text-red-400" />
        ) : (
          <Activity className="w-4 h-4 text-indigo-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-sm text-gray-200 truncate">
          {title}
        </p>

        <div className="flex items-center gap-2 mt-1">

          <Clock className="w-3 h-3 text-gray-500" />

          <span className="text-xs text-gray-500">
            {time}
          </span>

        </div>

      </div>

      {risk && (
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            risk === "HIGH"
              ? "text-red-400 bg-red-400/10"
              : risk === "MEDIUM"
              ? "text-yellow-400 bg-yellow-400/10"
              : "text-emerald-400 bg-emerald-400/10"
          }`}
        >
          {risk}
        </span>
      )}

      {!isAlert && typeof success === "boolean" && (
        <span
          className={`text-xs ${
            success
              ? "text-emerald-400"
              : "text-red-400"
          }`}
        >
          {success ? "Success" : "Failed"}
        </span>
      )}

    </div>
  );
}


/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon,
  text,
  description,
}) {
  return (
    <div className="py-8 text-center">

      <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center mx-auto mb-3">
        {icon}
      </div>

      <p className="text-sm text-gray-300">
        {text}
      </p>

      <p className="text-xs text-gray-500 mt-1">
        {description}
      </p>

    </div>
  );
}


/* =========================================================
   OVERVIEW ITEM
========================================================= */

function OverviewItem({
  label,
  value,
  description,
  danger = false,
}) {
  return (
    <div className="p-4 rounded-xl bg-[#0A0E17] border border-gray-800">

      <p className="text-sm text-[#8996AD]">
        {label}
      </p>

      <p
        className={`text-2xl font-semibold mt-2 ${
          danger ? "text-red-400" : "text-white"
        }`}
      >
        {value}
      </p>

      <p className="text-xs text-gray-500 mt-1">
        {description}
      </p>

    </div>
  );
}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(timestamp) {
  if (!timestamp) {
    return "Unknown time";
  }

  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return timestamp;
  }
}