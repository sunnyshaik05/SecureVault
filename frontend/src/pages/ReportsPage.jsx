import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

import {
  ShieldCheck,
  KeyRound,
  Star,
  LogIn,
  LogOut,
  AlertTriangle,
  FileText,
  Download,
  Activity,
  RefreshCw,
  Smartphone,
  ShieldAlert,
  LockKeyhole,
} from "lucide-react";

const API_URL = "https://securevault-production-b011.up.railway.app/api";

// =========================================================
// REPORTS PAGE
// =========================================================

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 

  // =========================================================
  // FETCH SECURITY SUMMARY
  // =========================================================

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("sv_token");

      if (!token) {
        setError("Authentication token not found.");
        return;
      }

      const response = await fetch(
        `${API_URL}/reports/security-summary`,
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
          `Report request failed: ${response.status}`
        );
      }

      const result = await response.json();

      console.log("Report API response:", result);

      /*
       * Backend returns:
       *
       * {
       *   success: true,
       *   message: "...",
       *   data: {
       *      ...
       *   }
       * }
       */

      setReport(result?.data || null);

      if (!result?.data) {
        setError("Report data not found.");
      }

    } catch (err) {
      console.error("Report fetch error:", err);
      setError("Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchReport();
  }, []);

  // =========================================================
  // CSV DOWNLOAD
  // =========================================================

  const downloadCSV = () => {
    if (!report) return;

    const rows = [
      ["SecureVault Security Report", ""],
      ["Generated At", new Date().toLocaleString()],
      [""],

      ["Metric", "Value"],

      [
        "Total Credentials",
        report.totalCredentials ?? 0,
      ],

      [
        "Strong Passwords",
        report.strongPasswords ?? 0,
      ],

      [
        "Medium Passwords",
        report.mediumPasswords ?? 0,
      ],

      [
        "Weak Passwords",
        report.weakPasswords ?? 0,
      ],

      [
        "Favorite Credentials",
        report.favoriteCredentials ?? 0,
      ],

      [
        "Password Health",
        `${report.passwordHealthPercentage ?? 0}%`,
      ],

      [
        "Total Logins",
        report.totalLogins ?? 0,
      ],

      [
        "Successful Logins",
        report.successfulLogins ?? 0,
      ],

      [
        "Failed Logins",
        report.failedLogins ?? 0,
      ],

      [
        "New Device Logins",
        report.newDeviceLogins ?? 0,
      ],

      [
        "Security Alerts",
        report.securityAlerts ?? 0,
      ],

      [
        "High Risk Activities",
        report.highRiskActivities ?? 0,
      ],

      [
        "Security Score",
        report.securityScore ?? 0,
      ],
    ];

    const csvContent = rows
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "securevault-security-report.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // =========================================================
  // PDF DOWNLOAD
  // =========================================================

 const downloadPDF = () => {
  if (!report) return;


  const doc = new jsPDF();

  const generatedAt = new Date().toLocaleString();

  // =========================
  // HEADER
  // =========================

  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("SecureVault Security Report", 20, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${generatedAt}`, 20, 28);

  // =========================
  // LINE
  // =========================

  doc.setDrawColor(220, 220, 220);
  doc.line(20, 34, 190, 34);

  // =========================
  // REPORT DATA
  // =========================

  const rows = [
    ["Total Credentials", report.totalCredentials ?? 0],
    ["Strong Passwords", report.strongPasswords ?? 0],
    ["Medium Passwords", report.mediumPasswords ?? 0],
    ["Weak Passwords", report.weakPasswords ?? 0],
    ["Favorite Credentials", report.favoriteCredentials ?? 0],
    ["Password Health", `${report.passwordHealthPercentage ?? 0}%`],
    ["Total Logins", report.totalLogins ?? 0],
    ["Successful Logins", report.successfulLogins ?? 0],
    ["Failed Logins", report.failedLogins ?? 0],
    ["New Device Logins", report.newDeviceLogins ?? 0],
    ["Security Alerts", report.securityAlerts ?? 0],
    ["High Risk Activities", report.highRiskActivities ?? 0],
    ["Security Score", report.securityScore ?? 0],
  ];

  // =========================
  // TABLE HEADER
  // =========================

  let y = 45;

  doc.setFillColor(243, 244, 246);
  doc.rect(20, y, 170, 10, "F");

  doc.setTextColor(17, 24, 39);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");

  doc.text("Metric", 25, y + 7);
  doc.text("Value", 150, y + 7);

  y += 10;

  // =========================
  // TABLE ROWS
  // =========================

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  rows.forEach(([label, value]) => {
    doc.setDrawColor(220, 220, 220);

    doc.rect(20, y, 170, 10);

    doc.setTextColor(55, 65, 81);
    doc.text(String(label), 25, y + 7);

    doc.setTextColor(17, 24, 39);
    doc.text(String(value), 150, y + 7);

    y += 10;
  });

  // =========================
  // FOOTER
  // =========================

  y += 15;

  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);

  doc.text(
    "This report was generated by SecureVault.",
    20,
    y
  );

  // =========================
  // DOWNLOAD
  // =========================

  doc.save("securevault-security-report.pdf");
};

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-white p-6">

        <div className="max-w-7xl mx-auto">

          <div className="bg-[#111827] border border-red-500/20 rounded-2xl p-8 text-center">

            <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />

            <h2 className="text-lg font-semibold">
              Unable to load reports
            </h2>

            <p className="text-gray-400 mt-2">
              {error}
            </p>

            <button
              onClick={fetchReport}
              className="mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition"
            >
              Try Again
            </button>

          </div>

        </div>

      </div>
    );
  }

  // =========================================================
  // REPORT VALUES
  // =========================================================

  const totalCredentials =
    report?.totalCredentials ?? 0;

  const strongPasswords =
    report?.strongPasswords ?? 0;

  const mediumPasswords =
    report?.mediumPasswords ?? 0;

  const weakPasswords =
    report?.weakPasswords ?? 0;

  const favoriteCredentials =
    report?.favoriteCredentials ?? 0;

  const passwordHealthPercentage =
    report?.passwordHealthPercentage ?? 0;

  const totalLogins =
    report?.totalLogins ?? 0;

  const successfulLogins =
    report?.successfulLogins ?? 0;

  const failedLogins =
    report?.failedLogins ?? 0;

  const newDeviceLogins =
    report?.newDeviceLogins ?? 0;

  const securityAlerts =
    report?.securityAlerts ?? 0;

  const highRiskActivities =
    report?.highRiskActivities ?? 0;

  const securityScore =
    report?.securityScore ?? 0;

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">

      <div className="max-w-7xl mx-auto px-6 py-7">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center">

                <FileText className="w-6 h-6 text-indigo-400" />

              </div>

              <div>

                <h1 className="text-2xl font-semibold">
                  Security Reports
                </h1>

                <p className="text-sm text-gray-400 mt-1">
                  Overview of your vault and security activity
                </p>

              </div>

            </div>

          </div>

          {/* =====================================================
              DOWNLOAD BUTTONS
          ===================================================== */}

          <div className="flex items-center gap-3">

            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-700 bg-[#111827] hover:bg-[#182033] transition text-sm"
            >

              <Download className="w-4 h-4" />

              CSV

            </button>

            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition text-sm"
            >

              <Download className="w-4 h-4" />

              PDF

            </button>

            <button
              onClick={fetchReport}
              title="Refresh"
              className="w-10 h-10 rounded-lg border border-gray-700 bg-[#111827] hover:bg-[#182033] flex items-center justify-center transition"
            >

              <RefreshCw className="w-4 h-4" />

            </button>

          </div>

        </div>

        {/* =====================================================
            SECURITY SCORE
        ===================================================== */}

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 mb-6">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

            <div className="flex items-center gap-4">

              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">

                <ShieldCheck className="w-6 h-6 text-emerald-400" />

              </div>

              <div>

                <h2 className="font-semibold text-lg">
                  Overall Security Score
                </h2>

                <p className="text-sm text-gray-400 mt-1">
                  Based on password health and security activity
                </p>

              </div>

            </div>

            <div className="text-left md:text-right">

              <p className="text-4xl font-bold">
                {securityScore}
                <span className="text-lg text-gray-500">
                  /100
                </span>
              </p>

              <p className="text-sm text-gray-400 mt-1">
                Security Score
              </p>

            </div>

          </div>

          <div className="mt-6">

            <div className="h-3 bg-gray-800 rounded-full overflow-hidden">

              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    securityScore,
                    100
                  )}%`,
                }}
              />

            </div>

          </div>

        </div>

        {/* =====================================================
            SUMMARY CARDS
        ===================================================== */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          <ReportCard
            icon={
              <KeyRound className="w-5 h-5" />
            }
            title="Total Credentials"
            value={totalCredentials}
            description="Active credentials in vault"
          />

          <ReportCard
            icon={
              <LockKeyhole className="w-5 h-5" />
            }
            title="Strong Passwords"
            value={strongPasswords}
            description="Strong password credentials"
          />

          <ReportCard
            icon={
              <ShieldCheck className="w-5 h-5" />
            }
            title="Medium Passwords"
            value={mediumPasswords}
            description="Passwords needing improvement"
          />

          <ReportCard
            icon={
              <ShieldAlert className="w-5 h-5" />
            }
            title="Weak Passwords"
            value={weakPasswords}
            description="Passwords requiring attention"
            danger={weakPasswords > 0}
          />

          <ReportCard
            icon={
              <Star className="w-5 h-5" />
            }
            title="Favorite Credentials"
            value={favoriteCredentials}
            description="Marked as favorites"
          />

          <ReportCard
            icon={
              <ShieldCheck className="w-5 h-5" />
            }
            title="Password Health"
            value={`${passwordHealthPercentage}%`}
            description="Overall password health"
          />

          <ReportCard
            icon={
              <LogIn className="w-5 h-5" />
            }
            title="Successful Logins"
            value={successfulLogins}
            description="Successful login activity"
          />

          <ReportCard
            icon={
              <LogOut className="w-5 h-5" />
            }
            title="Failed Logins"
            value={failedLogins}
            description="Failed login attempts"
            danger={failedLogins > 0}
          />

          <ReportCard
            icon={
              <AlertTriangle className="w-5 h-5" />
            }
            title="Security Alerts"
            value={securityAlerts}
            description="Detected security events"
            danger={securityAlerts > 0}
          />

        </div>

        {/* =====================================================
            REPORT SECTIONS
        ===================================================== */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">

          {/* ===================================================
              PASSWORD HEALTH
          =================================================== */}

          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">

                <ShieldCheck className="w-5 h-5 text-emerald-400" />

              </div>

              <div>

                <h2 className="font-semibold">
                  Password Health
                </h2>

                <p className="text-sm text-gray-400">
                  Credential password strength
                </p>

              </div>

            </div>

            <div className="space-y-5">

              <ProgressRow
                label="Strong Passwords"
                value={strongPasswords}
                total={totalCredentials || 1}
              />

              <ProgressRow
                label="Medium Passwords"
                value={mediumPasswords}
                total={totalCredentials || 1}
              />

              <ProgressRow
                label="Weak Passwords"
                value={weakPasswords}
                total={totalCredentials || 1}
              />

            </div>

          </div>

          {/* ===================================================
              LOGIN ACTIVITY
          =================================================== */}

          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">

                <Activity className="w-5 h-5 text-indigo-400" />

              </div>

              <div>

                <h2 className="font-semibold">
                  Login Activity
                </h2>

                <p className="text-sm text-gray-400">
                  Authentication and security activity
                </p>

              </div>

            </div>

            <div className="space-y-4">

              <ActivityRow
                label="Total Logins"
                value={totalLogins}
                icon={
                  <Activity className="w-4 h-4 text-indigo-400" />
                }
              />

              <ActivityRow
                label="Successful Logins"
                value={successfulLogins}
                icon={
                  <LogIn className="w-4 h-4 text-emerald-400" />
                }
              />

              <ActivityRow
                label="Failed Logins"
                value={failedLogins}
                icon={
                  <LogOut className="w-4 h-4 text-red-400" />
                }
              />

              <ActivityRow
                label="New Device Logins"
                value={newDeviceLogins}
                icon={
                  <Smartphone className="w-4 h-4 text-yellow-400" />
                }
              />

            </div>

          </div>

        </div>

        {/* =====================================================
            SECURITY EVENTS
        ===================================================== */}

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 mt-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">

              <AlertTriangle className="w-5 h-5 text-red-400" />

            </div>

            <div>

              <h2 className="font-semibold">
                Security Events
              </h2>

              <p className="text-sm text-gray-400">
                Potentially risky security activity
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <ActivityRow
              label="Security Alerts"
              value={securityAlerts}
              icon={
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
              }
            />

            <ActivityRow
              label="High Risk Activities"
              value={highRiskActivities}
              icon={
                <ShieldAlert className="w-4 h-4 text-red-400" />
              }
            />

          </div>

        </div>

        {/* =====================================================
            REPORT INFORMATION
        ===================================================== */}

        <div className="mt-6 bg-[#111827] border border-gray-800 rounded-2xl p-6">

          <div className="flex items-start gap-4">

            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">

              <FileText className="w-5 h-5 text-purple-400" />

            </div>

            <div>

              <h2 className="font-semibold">
                Security Report
              </h2>

              <p className="text-sm text-gray-400 mt-1 leading-6">

                This report provides an overview of your SecureVault
                credentials, password health, login activity and
                detected security events.

              </p>

              <p className="text-xs text-gray-500 mt-3">

                Use the PDF or CSV buttons above to export this report.

              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

// =========================================================
// REPORT CARD
// =========================================================

function ReportCard({
  icon,
  title,
  value,
  description,
  danger = false,
}) {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition">

      <div className="flex items-start justify-between">

        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">

          {icon}

        </div>

        {danger && (
          <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-full">

            Attention

          </span>
        )}

      </div>

      <div className="mt-5">

        <p className="text-sm text-gray-400">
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

// =========================================================
// PROGRESS ROW
// =========================================================

function ProgressRow({
  label,
  value,
  total,
}) {
  const percentage =
    Math.min(
      Math.round(
        (value / total) * 100
      ),
      100
    );

  return (
    <div>

      <div className="flex items-center justify-between mb-2">

        <span className="text-sm text-gray-300">
          {label}
        </span>

        <span className="text-sm text-gray-400">
          {value}
        </span>

      </div>

      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">

        <div
          className="h-full bg-indigo-500 rounded-full transition-all"
          style={{
            width: `${percentage}%`,
          }}
        />

      </div>

    </div>
  );
}

// =========================================================
// ACTIVITY ROW
// =========================================================

function ActivityRow({
  label,
  value,
  icon,
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-[#0b0f19] border border-gray-800">

      <div className="flex items-center gap-3">

        <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">

          {icon}

        </div>

        <span className="text-sm text-gray-300">
          {label}
        </span>

      </div>

      <span className="font-semibold">
        {value}
      </span>

    </div>
  );
}