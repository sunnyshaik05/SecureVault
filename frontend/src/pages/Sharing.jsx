
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  Share2,
  Mail,
  Eye,
  Pencil,
  Loader2,
  RefreshCw,
  KeyRound,
  AlertCircle,
  Send,
  X,
  Save,
} from "lucide-react";

import api from "../api/api";

const permissionLabels = {
  READ: "Read only",
  EDIT: "Can edit",
};

function Sharing() {
  const user = useSelector((state) => state.auth.user);
  const [searchParams] = useSearchParams();

  const credentialIdFromUrl = searchParams.get("credential");

  // =========================================================
  // STATE
  // =========================================================

  const [receivedCredentials, setReceivedCredentials] = useState([]);
  const [sharedByMe, setSharedByMe] = useState([]);

  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [sharedWithEmail, setSharedWithEmail] = useState("");
  const [permission, setPermission] = useState("READ");

  const [credentialId, setCredentialId] = useState(
    credentialIdFromUrl || ""
  );

  // =========================================================
  // READ / EDIT MODAL
  // =========================================================

  const [selectedCredential, setSelectedCredential] =
    useState(null);

  const [selectedShare, setSelectedShare] =
    useState(null);

  const [showCredentialModal, setShowCredentialModal] =
    useState(false);

  const [editingCredential, setEditingCredential] =
    useState(false);

  const [credentialLoading, setCredentialLoading] =
    useState(false);

  const [savingCredential, setSavingCredential] =
    useState(false);

  const [credentialForm, setCredentialForm] = useState({
    title: "",
    username: "",
    password: "",
    websiteUrl: "",
    notes: "",
  });

  // =========================================================
  // CREDENTIAL ID FROM URL
  // =========================================================

  useEffect(() => {
    if (credentialIdFromUrl) {
      setCredentialId(credentialIdFromUrl);
    }
  }, [credentialIdFromUrl]);

  // =========================================================
  // FETCH RECEIVED CREDENTIALS
  // =========================================================

  const fetchReceivedCredentials = useCallback(async () => {
    if (!user?.id) {
      setReceivedCredentials([]);
      return;
    }

    try {
      const response = await api.get("/share/received", {
        params: {
          userId: user.id,
        },
      });

      console.log(
        "RECEIVED CREDENTIALS =",
        response.data
      );

      setReceivedCredentials(
        response.data?.data || []
      );
    } catch (err) {
      console.error(
        "Failed to fetch received credentials:",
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
            "Failed to load received credentials."
        );
      }

      setReceivedCredentials([]);
    }
  }, [user?.id]);

  // =========================================================
  // FETCH SHARED BY ME
  // =========================================================

  const fetchSharedByMe = useCallback(async () => {
    if (!user?.id) {
      setSharedByMe([]);
      return;
    }

    try {
      const response = await api.get("/share/owner", {
        params: {
          ownerId: user.id,
        },
      });

      console.log(
        "SHARED BY ME =",
        response.data
      );

      setSharedByMe(
        response.data?.data || []
      );
    } catch (err) {
      console.error(
        "Failed to fetch shared credentials:",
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
            "Failed to load shared credentials."
        );
      }

      setSharedByMe([]);
    }
  }, [user?.id]);

  // =========================================================
  // FETCH BOTH LISTS
  // =========================================================

  const fetchSharingData = useCallback(async () => {
    if (!user?.id) {
      setReceivedCredentials([]);
      setSharedByMe([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchReceivedCredentials(),
        fetchSharedByMe(),
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    user?.id,
    fetchReceivedCredentials,
    fetchSharedByMe,
  ]);

  useEffect(() => {
    fetchSharingData();
  }, [fetchSharingData]);

  // =========================================================
  // SHARE CREDENTIAL
  // =========================================================

  const handleShare = async (event) => {
    event.preventDefault();

    if (!user?.id) {
      setError("Please login first.");
      return;
    }

    if (!credentialId.trim()) {
      setError("Credential ID is required.");
      return;
    }

    if (!sharedWithEmail.trim()) {
      setError("Enter the email address of the user.");
      return;
    }

    try {
      setSharing(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        "/share",
        {
          credentialId: Number(credentialId),
          sharedWithEmail: sharedWithEmail.trim(),
          permission,
        },
        {
          params: {
            ownerId: user.id,
          },
        }
      );

      setSuccess(
        response.data?.message ||
          "Credential shared successfully."
      );

      setSharedWithEmail("");
      setPermission("READ");

      await fetchSharingData();
    } catch (err) {
      console.error(
        "Failed to share credential:",
        err
      );

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setError(
          "You are not authorized to share this credential."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Failed to share credential."
        );
      }
    } finally {
      setSharing(false);
    }
  };

  // =========================================================
  // READ SHARED CREDENTIAL
  // =========================================================

  const handleReadCredential = async (share) => {
    console.log("=================================");
    console.log("READ BUTTON CLICKED");
    console.log("SHARE OBJECT =", share);
    console.log("SHARE ID =", share?.shareId);
    console.log("USER ID =", user?.id);
    console.log("=================================");

    if (!share?.shareId) {
      setError(
        "Share ID is missing. Cannot open credential."
      );
      return;
    }

    if (!user?.id) {
      setError("Please login again.");
      return;
    }

    try {
      setCredentialLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/share/${share.shareId}/read`,
        {
          params: {
            userId: user.id,
          },
        }
      );

      console.log(
        "READ API RESPONSE =",
        response.data
      );

      const credential =
        response.data?.data || response.data;

      console.log(
        "CREDENTIAL RECEIVED =",
        credential
      );

      setSelectedShare(share);
      setSelectedCredential(credential);

      setCredentialForm({
        title: credential?.title || "",
        username: credential?.username || "",
        password: credential?.password || "",
        websiteUrl: credential?.websiteUrl || "",
        notes: credential?.notes || "",
      });

      setEditingCredential(false);
      setShowCredentialModal(true);
    } catch (err) {
      console.error(
        "READ CREDENTIAL ERROR =",
        err
      );

      console.error(
        "STATUS =",
        err.response?.status
      );

      console.error(
        "ERROR DATA =",
        err.response?.data
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to open shared credential."
      );
    } finally {
      setCredentialLoading(false);
    }
  };

  // =========================================================
  // EDIT SHARED CREDENTIAL
  // =========================================================

  const handleEditCredential = async (share) => {
    console.log(
      "EDIT BUTTON CLICKED",
      share
    );

    if (!share?.shareId) {
      setError("Share information is missing.");
      return;
    }

    if (share?.permission !== "EDIT") {
      setError(
        "You have read-only access to this credential."
      );
      return;
    }

    if (!user?.id) {
      setError("Please login again.");
      return;
    }

    try {
      setCredentialLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/share/${share.shareId}/read`,
        {
          params: {
            userId: user.id,
          },
        }
      );

      console.log(
        "EDIT - READ API RESPONSE =",
        response.data
      );

      const credential =
        response.data?.data || response.data;

      setSelectedShare(share);
      setSelectedCredential(credential);

      setCredentialForm({
        title: credential?.title || "",
        username: credential?.username || "",
        password: credential?.password || "",
        websiteUrl: credential?.websiteUrl || "",
        notes: credential?.notes || "",
      });

      setEditingCredential(true);
      setShowCredentialModal(true);
    } catch (err) {
      console.error(
        "EDIT SHARED CREDENTIAL ERROR =",
        err
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to open shared credential for editing."
      );
    } finally {
      setCredentialLoading(false);
    }
  };

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleCredentialFormChange = (event) => {
    const { name, value } = event.target;

    setCredentialForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // SAVE EDITED CREDENTIAL
  // =========================================================

  const handleSaveCredential = async (event) => {
    event.preventDefault();

    if (!selectedShare?.shareId) {
      setError("Share information is missing.");
      return;
    }

    if (!user?.id) {
      setError("Please login again.");
      return;
    }

    if (selectedShare.permission !== "EDIT") {
      setError(
        "You have read-only access to this credential."
      );
      return;
    }

    try {
      setSavingCredential(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/share/${selectedShare.shareId}/edit`,
        {
          id: selectedCredential?.id,
          title: credentialForm.title,
          username: credentialForm.username,
          password: credentialForm.password,
          websiteUrl: credentialForm.websiteUrl,
          notes: credentialForm.notes,
        },
        {
          params: {
            userId: user.id,
          },
        }
      );

      console.log(
        "EDIT RESPONSE =",
        response.data
      );

      setSuccess(
        response.data?.message ||
          "Shared credential updated successfully."
      );

      setSelectedCredential((previous) => ({
        ...previous,
        ...credentialForm,
      }));

      setEditingCredential(false);

      await fetchSharingData();
    } catch (err) {
      console.error(
        "UPDATE SHARED CREDENTIAL ERROR =",
        err
      );

      if (err.response?.status === 403) {
        setError(
          "You have read-only access to this credential."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Failed to update shared credential."
        );
      }
    } finally {
      setSavingCredential(false);
    }
  };

  // =========================================================
  // CLOSE MODAL
  // =========================================================

  const closeCredentialModal = () => {
    setShowCredentialModal(false);
    setSelectedCredential(null);
    setSelectedShare(null);
    setEditingCredential(false);

    setCredentialForm({
      title: "",
      username: "",
      password: "",
      websiteUrl: "",
      notes: "",
    });
  };

  // =========================================================
  // LOGIN CHECK
  // =========================================================

  if (!user?.id) {
    return (
      <div className="mx-auto flex min-h-[500px] w-full max-w-[1400px] items-center justify-center">
        <div className="text-center">
          <Share2 className="mx-auto mb-4 h-10 w-10 text-[#8996AD]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Please login
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            Login to access sharing.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // CREDENTIAL LIST
  // =========================================================

  const renderCredentialList = (
    credentials,
    type
  ) => {
    if (loading) {
      return (
        <div className="flex min-h-[220px] flex-col items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#3E6BF0]" />

          <p className="mt-3 text-sm text-[#8996AD]">
            Loading shared credentials...
          </p>
        </div>
      );
    }

    if (credentials.length === 0) {
      return (
        <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
          <KeyRound className="mb-4 h-10 w-10 text-[#8996AD]" />

          <h3 className="font-display text-lg font-semibold text-[#E7ECF5]">
            {type === "received"
              ? "No received credentials"
              : "No shared credentials"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-[#8996AD]">
            {type === "received"
              ? "Credentials shared with your account will appear here."
              : "Credentials you share with other users will appear here."}
          </p>
        </div>
      );
    }

    return (
      <div>
        {credentials.map((credential, index) => {
          const permissionValue =
            String(
              credential.permission || ""
            ).toUpperCase();

          const isEdit =
            permissionValue === "EDIT";

          return (
            <div
              key={
                credential.shareId ||
                `${credential.credentialId}-${credential.sharedWithEmail}-${index}`
              }
              className="flex flex-col gap-4 border-b border-[#232D40] px-5 py-5 transition last:border-b-0 hover:bg-[#162033]/70 sm:flex-row sm:items-center sm:justify-between"
            >
              {/* CREDENTIAL INFO */}

              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
                  <KeyRound className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#E7ECF5]">
                    {credential.credentialTitle ||
                      credential.title ||
                      `Credential #${credential.credentialId}`}
                  </p>

                  {credential.username && (
                    <p className="mt-1 truncate text-xs text-[#8996AD]">
                      {credential.username}
                    </p>
                  )}

                  {type === "received" ? (
                    <p className="mt-1 truncate text-xs text-[#66748C]">
                      Shared by{" "}
                      <span className="text-[#8FA9D6]">
                        {credential.ownerEmail ||
                          credential.ownerName ||
                          "Unknown user"}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 truncate text-xs text-[#66748C]">
                      Shared with{" "}
                      <span className="text-[#8FA9D6]">
                        {credential.sharedWithEmail ||
                          credential.recipientEmail ||
                          "Unknown user"}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* PERMISSION + BUTTONS */}

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                    isEdit
                      ? "border-[#3E6BF0]/40 bg-[#3E6BF0]/10 text-[#8FA9D6]"
                      : "border-[#2A354A] bg-[#182235] text-[#8FA9D6]"
                  }`}
                >
                  {isEdit ? (
                    <Pencil className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}

                  {permissionLabels[
                    permissionValue
                  ] || "Shared"}
                </span>

                {/* READ */}

                {type === "received" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleReadCredential(
                        credential
                      )
                    }
                    disabled={credentialLoading}
                    className="flex h-9 min-w-[76px] items-center justify-center gap-2 rounded-lg border border-[#3E6BF0]/50 bg-[#182235] px-3 text-xs font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] hover:bg-[#3E6BF0]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {credentialLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}

                    Read
                  </button>
                )}

                {/* EDIT */}

                {type === "received" && isEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      handleEditCredential(
                        credential
                      )
                    }
                    disabled={credentialLoading}
                    className="flex h-9 min-w-[76px] items-center justify-center gap-2 rounded-lg bg-[#3E6BF0] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {credentialLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Pencil className="h-4 w-4" />
                    )}

                    Edit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      {/* HEADER */}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10 text-[#3E6BF0]">
            <Share2 className="h-5 w-5" />
          </div>

          <div>
            <h1 className="font-display text-[30px] font-bold tracking-tight text-[#E7ECF5]">
              Sharing
            </h1>

            <p className="mt-1 text-sm text-[#8996AD]">
              Share and manage shared credentials
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchSharingData}
          disabled={loading}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          />

          Refresh
        </button>
      </div>

      {/* SHARE CREDENTIAL */}

      <div className="mb-6 rounded-xl border border-[#232D40] bg-[#111827] p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
            <Send className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
              Share Credential
            </h2>

            <p className="mt-1 text-xs text-[#8996AD]">
              Give another SecureVault user access to a credential.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleShare}
          className="grid gap-4 lg:grid-cols-[1fr_1.5fr_180px_auto]"
        >
          {/* Credential ID */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
              Credential ID
            </label>

            <input
              type="number"
              value={credentialId}
              onChange={(event) =>
                setCredentialId(
                  event.target.value
                )
              }
              placeholder="Enter credential ID"
              className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 text-sm text-[#E7ECF5] outline-none placeholder:text-[#66748C] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30"
            />
          </div>

          {/* Email */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
              Share with email
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66748C]" />

              <input
                type="email"
                value={sharedWithEmail}
                onChange={(event) =>
                  setSharedWithEmail(
                    event.target.value
                  )
                }
                placeholder="user@example.com"
                className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] pl-10 pr-4 text-sm text-[#E7ECF5] outline-none placeholder:text-[#66748C] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30"
              />
            </div>
          </div>

          {/* Permission */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
              Permission
            </label>

            <select
              value={permission}
              onChange={(event) =>
                setPermission(
                  event.target.value
                )
              }
              className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
            >
              <option value="READ">
                Read only
              </option>

              <option value="EDIT">
                Can edit
              </option>
            </select>
          </div>

          {/* Share Button */}

          <div className="flex items-end">
            <button
              type="submit"
              disabled={sharing}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#3E6BF0] px-5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sharing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}

              {sharing
                ? "Sharing..."
                : "Share"}
            </button>
          </div>
        </form>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
          <AlertCircle className="h-4 w-4 shrink-0" />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="mb-5 flex items-center rounded-lg border border-[#20B26B]/30 bg-[#20B26B]/10 px-4 py-3 text-sm text-[#20B26B]">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* RECEIVED CREDENTIALS */}

      <div className="mb-6 overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">
        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
              Received Credentials
            </h2>

            <p className="mt-1 text-xs text-[#8996AD]">
              Credentials shared with your account
            </p>
          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs font-medium text-[#8FA9D6]">
            {receivedCredentials.length}{" "}
            {receivedCredentials.length === 1
              ? "credential"
              : "credentials"}
          </span>
        </div>

        {renderCredentialList(
          receivedCredentials,
          "received"
        )}
      </div>

      {/* SHARED BY ME */}

      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">
        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#E7ECF5]">
              Shared by Me
            </h2>

            <p className="mt-1 text-xs text-[#8996AD]">
              Credentials you have shared with other users
            </p>
          </div>

          <span className="rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs font-medium text-[#8FA9D6]">
            {sharedByMe.length}{" "}
            {sharedByMe.length === 1
              ? "credential"
              : "credentials"}
          </span>
        </div>

        {renderCredentialList(
          sharedByMe,
          "shared"
        )}
      </div>

      {/* READ / EDIT MODAL */}

      {showCredentialModal &&
        selectedCredential && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#2A354A] bg-[#111827] shadow-2xl">
              {/* Modal Header */}

              <div className="flex items-center justify-between border-b border-[#232D40] px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
                    {editingCredential ? (
                      <Pencil className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#E7ECF5]">
                      {editingCredential
                        ? "Edit Shared Credential"
                        : "Shared Credential"}
                    </h2>

                    <p className="text-xs text-[#8996AD]">
                      {selectedShare?.permission ===
                      "EDIT"
                        ? "You have edit access"
                        : "You have read-only access"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={
                    closeCredentialModal
                  }
                  className="rounded-lg p-2 text-[#8996AD] transition hover:bg-[#182235] hover:text-[#E7ECF5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}

              <form
                onSubmit={
                  handleSaveCredential
                }
                className="space-y-5 p-6"
              >
                {/* Title */}

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
                    Title
                  </label>

                  {editingCredential ? (
                    <input
                      name="title"
                      value={
                        credentialForm.title
                      }
                      onChange={
                        handleCredentialFormChange
                      }
                      className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
                    />
                  ) : (
                    <div className="rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 text-sm text-[#E7ECF5]">
                      {selectedCredential.title ||
                        "-"}
                    </div>
                  )}
                </div>

                {/* Username */}

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
                    Username
                  </label>

                  {editingCredential ? (
                    <input
                      name="username"
                      value={
                        credentialForm.username
                      }
                      onChange={
                        handleCredentialFormChange
                      }
                      className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
                    />
                  ) : (
                    <div className="rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 text-sm text-[#E7ECF5]">
                      {selectedCredential.username ||
                        "-"}
                    </div>
                  )}
                </div>

                {/* Password */}

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
                    Password
                  </label>

                  {editingCredential ? (
                    <input
                      type="text"
                      name="password"
                      value={
                        credentialForm.password
                      }
                      onChange={
                        handleCredentialFormChange
                      }
                      className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 font-mono text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
                    />
                  ) : (
                    <div className="rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 font-mono text-sm text-[#E7ECF5]">
                      {selectedCredential.password ||
                        "-"}
                    </div>
                  )}
                </div>

                {/* Website */}

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
                    Website URL
                  </label>

                  {editingCredential ? (
                    <input
                      name="websiteUrl"
                      value={
                        credentialForm.websiteUrl
                      }
                      onChange={
                        handleCredentialFormChange
                      }
                      className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0D1420] px-4 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
                    />
                  ) : (
                    <div className="rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 text-sm text-[#8FA9D6]">
                      {selectedCredential.websiteUrl ||
                        "-"}
                    </div>
                  )}
                </div>

                {/* Notes */}

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#8996AD]">
                    Notes
                  </label>

                  {editingCredential ? (
                    <textarea
                      name="notes"
                      value={
                        credentialForm.notes
                      }
                      onChange={
                        handleCredentialFormChange
                      }
                      rows={4}
                      className="w-full resize-none rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
                    />
                  ) : (
                    <div className="min-h-[100px] whitespace-pre-wrap rounded-lg border border-[#232D40] bg-[#0D1420] px-4 py-3 text-sm text-[#E7ECF5]">
                      {selectedCredential.notes ||
                        "No notes"}
                    </div>
                  )}
                </div>

                {/* Buttons */}

                <div className="flex justify-end gap-3 border-t border-[#232D40] pt-5">
                  <button
                    type="button"
                    onClick={
                      closeCredentialModal
                    }
                    className="h-10 rounded-lg border border-[#2A354A] bg-[#182235] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0]"
                  >
                    Close
                  </button>

                  {!editingCredential &&
                    selectedShare?.permission ===
                      "EDIT" && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCredential(
                            true
                          )
                        }
                        className="flex h-10 items-center gap-2 rounded-lg bg-[#3E6BF0] px-4 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </button>
                    )}

                  {editingCredential && (
                    <button
                      type="submit"
                      disabled={
                        savingCredential
                      }
                      className="flex h-10 items-center gap-2 rounded-lg bg-[#20B26B] px-4 text-sm font-semibold text-white transition hover:bg-[#25C578] disabled:opacity-50"
                    >
                      {savingCredential ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}

                      {savingCredential
                        ? "Saving..."
                        : "Save Changes"}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}

export default Sharing;
