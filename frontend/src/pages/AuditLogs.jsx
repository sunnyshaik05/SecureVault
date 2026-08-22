import { useCallback, useEffect, useState } from "react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Download,
  FileDown,
  Globe,
  Loader2,
  Monitor,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import api from "../api/api";

function AuditLogs() {
  const [auditLogs, setAuditLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [error, setError] = useState("");

  // =========================================================
  // FETCH AUDIT LOGS
  // =========================================================

  const fetchAuditLogs = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await api.get("/audit");

        console.log("AUDIT LOGS =", response.data);

        setAuditLogs(
          Array.isArray(response.data)
            ? response.data
            : []
        );
      } catch (err) {
        console.error(
          "AUDIT LOGS ERROR =",
          err
        );

        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Failed to load audit logs."
        );

        setAuditLogs([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  // =========================================================
  // DATE FORMAT - INDIA TIME
  // =========================================================

  const formatDate = (value) => {
    if (!value) {
      return "Never";
    }

    const date = new Date(value);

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
  };

  // =========================================================
  // RISK STYLE
  // =========================================================

  const getRiskStyle = (risk) => {
    const value =
      String(risk || "").toUpperCase();

    if (
      value === "HIGH" ||
      value === "CRITICAL"
    ) {
      return "border-[#E5534B]/30 bg-[#E5534B]/10 text-[#E5534B]";
    }

    if (value === "MEDIUM") {
      return "border-[#F5A524]/30 bg-[#F5A524]/10 text-[#F5A524]";
    }

    return "border-[#20B26B]/30 bg-[#20B26B]/10 text-[#20B26B]";
  };

  // =========================================================
  // DOWNLOAD HELPER
  // =========================================================

  const downloadFile = (
    blob,
    filename
  ) => {
    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);
  };

  // =========================================================
  // DOWNLOAD CSV
  // =========================================================

  const handleDownloadCsv = async () => {
    try {
      setDownloadingCsv(true);
      setError("");

      const response = await api.get(
        "/audit/download/csv",
        {
          responseType: "blob",
        }
      );

      downloadFile(
        response.data,
        "securevault-audit-logs.csv"
      );
    } catch (err) {
      console.error(
        "CSV DOWNLOAD ERROR =",
        err
      );

      setError(
        "Failed to download CSV audit logs."
      );
    } finally {
      setDownloadingCsv(false);
    }
  };

  // =========================================================
  // DOWNLOAD PDF
  // =========================================================

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      setError("");

      const response = await api.get(
        "/audit/download/pdf",
        {
          responseType: "blob",
        }
      );

      downloadFile(
        response.data,
        "securevault-audit-logs.pdf"
      );
    } catch (err) {
      console.error(
        "PDF DOWNLOAD ERROR =",
        err
      );

      setError(
        "Failed to download PDF audit logs."
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[500px] w-full max-w-[1400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#3E6BF0]" />

          <p className="mt-3 text-sm text-[#8996AD]">
            Loading audit logs...
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="mx-auto w-full max-w-[1400px]">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-7 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

        {/* TITLE */}

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10 text-[#3E6BF0]">
            <Activity className="h-5 w-5" />
          </div>

          <div>
            <h1 className="font-display text-[30px] font-bold tracking-tight text-[#E7ECF5]">
              Audit Logs
            </h1>

            <p className="mt-1 text-sm text-[#8996AD]">
              Complete history of security and account activity
            </p>
          </div>

        </div>

        {/* ACTION BUTTONS */}

        <div className="flex flex-wrap items-center gap-2">

          {/* REFRESH */}

          <button
            type="button"
            onClick={() =>
              fetchAuditLogs(true)
            }
            disabled={refreshing}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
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

          {/* CSV */}

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={downloadingCsv}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#20B26B] hover:text-[#20B26B] disabled:cursor-not-allowed disabled:opacity-50"
          >

            {downloadingCsv ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}

            {downloadingCsv
              ? "Downloading..."
              : "Download CSV"}

          </button>

          {/* PDF */}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#E5534B] hover:text-[#E5534B] disabled:cursor-not-allowed disabled:opacity-50"
          >

            {downloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}

            {downloadingPdf
              ? "Downloading..."
              : "Download PDF"}

          </button>

        </div>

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
            className="ml-auto text-lg"
          >
            ×
          </button>

        </div>
      )}

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* TOTAL */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Total Events
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {auditLogs.length}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <Activity className="h-6 w-6" />
            </div>

          </div>

        </div>

        {/* SUCCESS */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Successful
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {
                  auditLogs.filter(
                    (log) => log.success
                  ).length
                }
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#20B26B]/10 text-[#20B26B]">
              <CheckCircle2 className="h-6 w-6" />
            </div>

          </div>

        </div>

        {/* FAILED */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Failed
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {
                  auditLogs.filter(
                    (log) => !log.success
                  ).length
                }
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E5534B]/10 text-[#E5534B]">
              <XCircle className="h-6 w-6" />
            </div>

          </div>

        </div>

        {/* ALERTS */}

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8996AD]">
                Security Alerts
              </p>

              <p className="mt-3 text-3xl font-bold text-[#E7ECF5]">
                {
                  auditLogs.filter(
                    (log) =>
                      log.securityAlert
                  ).length
                }
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5A524]/10 text-[#F5A524]">
              <ShieldAlert className="h-6 w-6" />
            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          AUDIT HISTORY
      ===================================================== */}

      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        {/* SECTION HEADER */}

        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <div>

              <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
                Audit History
              </h2>

              <p className="mt-1 text-xs text-[#8996AD]">
                All recorded actions in SecureVault
              </p>

            </div>

          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs text-[#8FA9D6]">
            {auditLogs.length}
          </span>

        </div>

        {/* ===================================================
            EMPTY STATE
        =================================================== */}

        {auditLogs.length === 0 ? (

          <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">

            <Activity className="h-10 w-10 text-[#66748C]" />

            <p className="mt-3 text-sm font-medium text-[#E7ECF5]">
              No audit activity
            </p>

            <p className="mt-1 text-xs text-[#8996AD]">
              Audit events will appear here when activity occurs.
            </p>

          </div>

        ) : (

          /* =================================================
             SCROLLABLE AUDIT LIST
             ================================================= */

          <div className="max-h-[650px] overflow-y-auto">

            {auditLogs.map(
              (log, index) => (

                <div
                  key={`${log.id}-${index}`}
                  className="border-b border-[#232D40] px-5 py-5 last:border-b-0"
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* LEFT */}

                    <div className="flex min-w-0 gap-4">

                      {/* STATUS ICON */}

                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                          log.success
                            ? "bg-[#20B26B]/10 text-[#20B26B]"
                            : "bg-[#E5534B]/10 text-[#E5534B]"
                        }`}
                      >

                        {log.success ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <XCircle className="h-5 w-5" />
                        )}

                      </div>

                      {/* CONTENT */}

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2">

                          <p className="text-sm font-bold text-[#E7ECF5]">
                            {log.action ||
                              "Activity"}
                          </p>

                          {log.securityAlert && (
                            <span className="flex items-center gap-1 rounded-full border border-[#E5534B]/30 bg-[#E5534B]/10 px-2 py-1 text-[10px] font-semibold text-[#E5534B]">
                              <AlertTriangle className="h-3 w-3" />
                              SECURITY ALERT
                            </span>
                          )}

                        </div>

                        {/* ENTITY */}

                        <p className="mt-2 text-xs text-[#8996AD]">
                          Entity:{" "}
                          <span className="text-[#B4BED0]">
                            {log.entityType ||
                              "—"}
                          </span>
                        </p>

                        {/* USER */}

                        <p className="mt-1 text-xs text-[#8996AD]">
                          User:{" "}
                          <span className="text-[#B4BED0]">
                            {log.performedBy ||
                              "—"}
                          </span>
                        </p>

                        {/* IP + DEVICE */}

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#66748C]">

                          {log.ipAddress && (
                            <span className="flex items-center gap-1.5">
                              <Globe className="h-3.5 w-3.5" />
                              {log.ipAddress}
                            </span>
                          )}

                          {log.deviceInfo && (
                            <span className="flex min-w-0 items-center gap-1.5">
                              <Monitor className="h-3.5 w-3.5 shrink-0" />

                              <span className="max-w-[650px] truncate">
                                {log.deviceInfo}
                              </span>
                            </span>
                          )}

                        </div>

                        {/* ALERT MESSAGE */}

                        {log.alertMessage && (
                          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#F5A524]/20 bg-[#F5A524]/5 px-3 py-2">

                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5A524]" />

                            <p className="text-xs text-[#B4BED0]">
                              {log.alertMessage}
                            </p>

                          </div>
                        )}

                      </div>

                    </div>

                    {/* RIGHT */}

                    <div className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end">

                      {/* RISK */}

                      {log.riskLevel && (
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRiskStyle(
                            log.riskLevel
                          )}`}
                        >
                          {log.riskLevel}
                        </span>
                      )}

                      {/* STATUS */}

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          log.success
                            ? "border-[#20B26B]/30 bg-[#20B26B]/10 text-[#20B26B]"
                            : "border-[#E5534B]/30 bg-[#E5534B]/10 text-[#E5534B]"
                        }`}
                      >
                        {log.success
                          ? "SUCCESS"
                          : "FAILED"}
                      </span>

                      {/* TIMESTAMP */}

                      <span className="flex items-center gap-1.5 text-xs text-[#66748C]">

                        <Clock3 className="h-3.5 w-3.5" />

                        {formatDate(
                          log.timestamp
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

    </div>
  );
}

export default AuditLogs;
