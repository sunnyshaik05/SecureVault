import { useState } from "react";
import { useSelector } from "react-redux";
import { X, Share2, Mail, Shield, Loader2, AlertCircle } from "lucide-react";
import api from "../../api/api";

const permissions = [
  {
    value: "READ",
    label: "Read only",
    description: "Can view the shared credential",
  },
  {
    value: "EDIT",
    label: "Can edit",
    description: "Can view and edit the credential",
  },
];

function ShareCredentialModal({
  isOpen,
  onClose,
  credential,
  onSuccess,
}) {
  const user = useSelector((state) => state.auth.user);

  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("READ");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isOpen || !credential) {
    return null;
  }

  const handleClose = () => {
    if (loading) return;

    setEmail("");
    setPermission("READ");
    setError("");
    setSuccess("");

    onClose?.();
  };

 const handleSubmit = async (event) => {
  event.preventDefault();

  console.log("SHARE BUTTON CLICKED");

  console.log("Credential received by modal:", credential);
  console.log("Logged-in user:", user);

  setError("");
  setSuccess("");

    // Check logged-in user
    if (!user?.id) {
      setError("Please login again. User information not found.");
      return;
    }

    // Check email
    if (!email.trim()) {
      setError("Please enter the email address.");
      return;
    }

    // Prevent sharing with yourself
    if (
      user?.email &&
      user.email.toLowerCase() === email.trim().toLowerCase()
    ) {
      setError("You cannot share a credential with yourself.");
      return;
    }

    // Check credential ID
    if (!credential?.id) {
      setError("Credential ID is missing.");
      return;
    }

    try {
      setLoading(true);

      console.log("Sharing credential:", {
        credentialId: credential.id,
        ownerId: user.id,
        sharedWithEmail: email.trim(),
        permission,
      });

      const response = await api.post(
        "/share",
        {
          credentialId: Number(credential.id),
          sharedWithEmail: email.trim(),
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

      setEmail("");

      if (onSuccess) {
        await onSuccess();
      }

      setTimeout(() => {
        handleClose();
      }, 1000);
    } catch (err) {
      console.error("Failed to share credential:", err);

      if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Invalid sharing request."
        );
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError(
          "You are not authorized to share this credential."
        );
      } else if (err.response?.status === 404) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Credential or user not found."
        );
      } else if (err.response?.status === 405) {
        setError(
          "Sharing request method is not supported by the backend."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Failed to share credential."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-xl border border-[#232D40] bg-[#111827] shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232D40] px-5 py-4">
          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
              <Share2 className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-[#E7ECF5]">
                Share Credential
              </h2>

              <p className="text-xs text-[#8996AD]">
                Share this credential securely
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg p-2 text-[#8996AD] transition hover:bg-[#1A2333] hover:text-[#E7ECF5] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5">

          {/* Credential */}
          <div className="mb-5 rounded-lg border border-[#232D40] bg-[#0D1420] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8996AD]">
              Credential
            </p>

            <p className="mt-1 text-sm font-semibold text-[#E7ECF5]">
              {credential.title}
            </p>

            <p className="mt-1 text-xs text-[#8996AD]">
              {credential.username}
            </p>

            <p className="mt-2 text-[11px] text-[#66748C]">
              Credential ID: {credential.id}
            </p>
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-[#E7ECF5]">
              Share with
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]" />

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter user's email"
                disabled={loading}
                autoComplete="off"
                className="h-11 w-full rounded-lg border border-[#232D40] bg-[#111827] pl-10 pr-4 text-sm text-[#E7ECF5] outline-none placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
              />
            </div>

            <p className="mt-2 text-xs text-[#66748C]">
              Enter the email of an existing SecureVault user.
            </p>
          </div>

          {/* Permission */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-[#E7ECF5]">
              Permission
            </label>

            <div className="space-y-2">
              {permissions.map((item) => (
                <label
                  key={item.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                    permission === item.value
                      ? "border-[#3E6BF0] bg-[#3E6BF0]/10"
                      : "border-[#232D40] bg-[#111827] hover:border-[#3E6BF0]/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="permission"
                    value={item.value}
                    checked={permission === item.value}
                    onChange={(event) =>
                      setPermission(event.target.value)
                    }
                    disabled={loading}
                    className="mt-1 accent-[#3E6BF0]"
                  />

                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#3E6BF0]" />

                  <div>
                    <p className="text-sm font-medium text-[#E7ECF5]">
                      {item.label}
                    </p>

                    <p className="mt-0.5 text-xs text-[#8996AD]">
                      {item.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-3 py-3 text-sm text-[#E5534B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mb-4 rounded-lg border border-[#20B26B]/40 bg-[#20B26B]/10 px-3 py-3 text-sm text-[#20B26B]">
              {success}
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-lg border border-[#232D40] bg-[#111827] px-4 py-2.5 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  Share Credential
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

export default ShareCredentialModal;