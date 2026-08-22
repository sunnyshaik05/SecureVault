import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  Trash2,
  RotateCcw,
  X,
  Users,
  BriefcaseBusiness,
  Landmark,
  Code2,
  Gamepad2,
  Folder,
  Loader2,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import api from "../api/api";

const categoryLabels = {
  PERSONAL: "Personal",
  WORK: "Work",
  DEVELOPMENT: "Development",
  SOCIAL: "Social",
  BANKING: "Banking",
  ENTERTAINMENT: "Entertainment",
  OTHER: "Other",
};

const categoryIcons = {
  PERSONAL: Users,
  WORK: BriefcaseBusiness,
  DEVELOPMENT: Code2,
  SOCIAL: Users,
  BANKING: Landmark,
  ENTERTAINMENT: Gamepad2,
  OTHER: Folder,
};

function Trash() {
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [deletedCredentials, setDeletedCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // FETCH TRASH
  // =========================================================

  const fetchTrash = useCallback(async () => {
    if (!user?.id) {
      setDeletedCredentials([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/vault/trash", {
        params: {
          userId: user.id,
        },
      });

      const data = response.data?.data || [];

      setDeletedCredentials(data);
    } catch (err) {
      console.error("Failed to load trash:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to load trash."
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchTrash();
  }, [fetchTrash]);

  // =========================================================
  // RESTORE
  // =========================================================

  const handleRestore = async (credential) => {
    if (!user?.id || !credential?.id) return;

    try {
      setError("");

      await api.put(
        `/vault/${credential.id}/restore`,
        null,
        {
          params: {
            userId: user.id,
          },
        }
      );

      // Remove from Trash immediately
      setDeletedCredentials((items) =>
        items.filter((item) => item.id !== credential.id)
      );
    } catch (err) {
      console.error("Failed to restore credential:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to restore credential."
      );
    }
  };

  // =========================================================
  // PERMANENT DELETE
  // =========================================================

  const handlePermanentDelete = async (credential) => {
    if (!user?.id || !credential?.id) return;

    const confirmed = window.confirm(
      `Permanently delete "${credential.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(
        `/vault/${credential.id}/permanent`,
        {
          params: {
            userId: user.id,
          },
        }
      );

      // Remove immediately from UI
      setDeletedCredentials((items) =>
        items.filter((item) => item.id !== credential.id)
      );
    } catch (err) {
      console.error(
        "Failed to permanently delete credential:",
        err
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to permanently delete credential."
      );
    }
  };

  // =========================================================
  // EMPTY TRASH
  // =========================================================

  const handleEmptyTrash = async () => {
    if (deletedCredentials.length === 0) return;

    const confirmed = window.confirm(
      "Permanently delete ALL credentials in Trash?\n\nThis action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");

      // Delete one by one using existing backend endpoint
      await Promise.all(
        deletedCredentials.map((credential) =>
          api.delete(
            `/vault/${credential.id}/permanent`,
            {
              params: {
                userId: user.id,
              },
            }
          )
        )
      );

      setDeletedCredentials([]);
    } catch (err) {
      console.error("Failed to empty trash:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to empty trash."
      );

      // Refresh actual backend state
      fetchTrash();
    }
  };

  // =========================================================
  // CATEGORY
  // =========================================================

  const getCategoryIcon = (category) => {
    return categoryIcons[category] || Folder;
  };

  const formatCategory = (category) => {
    return categoryLabels[category] || category || "Other";
  };

  // =========================================================
  // DATE
  // =========================================================

  const formatDeletedDate = (deletedAt) => {
    if (!deletedAt) return "";

    const date = new Date(deletedAt);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString();
  };

  // =========================================================
  // LOGIN
  // =========================================================

  if (!user?.id) {
    return (
      <div className="mx-auto flex min-h-[400px] w-full max-w-[1100px] items-center justify-center">
        <div className="text-center">
          <Trash2 className="mx-auto mb-4 h-10 w-10 text-[#8996AD]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Please login
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            Login to access your Trash.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-5 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="mx-auto w-full max-w-[1100px]">

      {/* HEADER */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E5534B]/10 text-[#E5534B]">
              <Trash2 className="h-5 w-5" />
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold text-[#E7ECF5]">
                Trash
              </h1>

              <p className="mt-1 text-sm text-[#8996AD]">
                Deleted credentials are kept here until permanently removed.
              </p>
            </div>

          </div>
        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => navigate("/vault")}
            className="flex h-10 items-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vault
          </button>

          <button
            type="button"
            onClick={fetchTrash}
            disabled={loading}
            title="Refresh"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#232D40] bg-[#111827] text-[#8996AD] transition hover:border-[#3E6BF0] hover:text-[#E7ECF5] disabled:opacity-40"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={handleEmptyTrash}
            disabled={
              loading || deletedCredentials.length === 0
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 text-sm font-semibold text-[#E5534B] transition hover:bg-[#E5534B]/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Empty Trash
          </button>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchTrash}
            className="rounded-md border border-[#E5534B]/40 px-3 py-1.5 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* LIST */}
      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="hidden grid-cols-[minmax(0,1fr)_auto] border-b border-[#232D40] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#8996AD] md:grid">
          <span>Credential</span>
          <span>Actions</span>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#3E6BF0]" />

            <p className="mt-3 text-sm text-[#8996AD]">
              Loading trash...
            </p>
          </div>
        ) : deletedCredentials.length === 0 ? (

          /* EMPTY */
          <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#22D3C7]/10 text-[#22D3C7]">
              <Trash2 className="h-6 w-6" />
            </div>

            <h2 className="font-display text-lg font-semibold text-[#E7ECF5]">
              Trash is empty
            </h2>

            <p className="mt-1 text-sm text-[#8996AD]">
              Deleted credentials will appear here.
            </p>

            <button
              type="button"
              onClick={() => navigate("/vault")}
              className="mt-5 rounded-lg bg-[#3E6BF0] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
            >
              Back to Vault
            </button>

          </div>

        ) : (

          /* CREDENTIALS */
          deletedCredentials.map((credential) => {

            const Icon = getCategoryIcon(
              credential.category
            );

            return (
              <div
                key={credential.id}
                className="flex flex-col gap-4 border-b border-[#232D40] px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >

                {/* LEFT */}
                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E5534B]/10 text-[#E5534B]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-[#E7ECF5]">
                      {credential.title}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-[#8996AD]">
                      {credential.username}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2">

                      <span className="rounded-full bg-[#3E6BF0]/10 px-2 py-0.5 text-[11px] font-medium text-[#3E6BF0]">
                        {formatCategory(credential.category)}
                      </span>

                      {credential.deletedAt && (
                        <span className="text-[11px] text-[#8996AD]">
                          Deleted{" "}
                          {formatDeletedDate(
                            credential.deletedAt
                          )}
                        </span>
                      )}

                    </div>

                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      handleRestore(credential)
                    }
                    className="flex h-9 items-center gap-2 rounded-lg border border-[#22D3C7]/30 bg-[#22D3C7]/10 px-3 text-xs font-semibold text-[#22D3C7] transition hover:bg-[#22D3C7]/20"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Restore
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handlePermanentDelete(
                        credential
                      )
                    }
                    className="flex h-9 items-center gap-2 rounded-lg border border-[#E5534B]/30 bg-[#E5534B]/10 px-3 text-xs font-semibold text-[#E5534B] transition hover:bg-[#E5534B]/20"
                  >
                    <X className="h-4 w-4" />
                    Permanently Delete
                  </button>

                </div>

              </div>
            );
          })
        )}

      </div>
    </div>
  );
}

export default Trash;