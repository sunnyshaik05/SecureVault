import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Copy,
  Check,
  Globe,
  KeyRound,
  Star,
  ExternalLink,
} from "lucide-react";
import api from "../api/api";

function CredentialDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [credential, setCredential] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
 

  useEffect(() => {
    const fetchCredential = async () => {
      try {
        setLoading(true);
        setError("");

        const userResponse = await api.get("/auth/me");
        const user = userResponse.data?.data;

        if (!user?.id) {
          throw new Error("Unable to identify the logged-in user.");
        }

        const response = await api.get(`/vault/${id}`, {
          params: {
            userId: user.id,
          },
        });

        const data = response.data?.data;

        if (!data) {
          throw new Error("Credential not found.");
        }

        setCredential(data);
      } catch (err) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.response?.data?.data ||
          err.message ||
          "Failed to load credential.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchCredential();
  }, [id]);

  const copyPassword = async () => {
    if (!credential?.password) {
      return;
    }

    try {
      await navigator.clipboard.writeText(credential.password);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setError("Unable to copy password.");
    }
  };

 const handleDelete = async () => {
  if (!credential) {
    return;
  }

  const confirmed = window.confirm(
    `Move "${credential.title}" to Trash?`
  );

  if (!confirmed) {
    return;
  }

  try {
    setDeleting(true);
    setError("");

    const userResponse = await api.get("/auth/me");
    const user = userResponse.data?.data;

    if (!user?.id) {
      throw new Error("Unable to identify the logged-in user.");
    }

    await api.delete(`/vault/${id}`, {
      params: {
        userId: user.id,
      },
    });

    navigate("/trash");
  } catch (err) {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.response?.data?.data ||
      err.message ||
      "Failed to delete credential.";

    setError(message);
  } finally {
    setDeleting(false);
  }
};

  const handleEdit = () => {
    navigate(`/vault/${id}/edit`);
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1000px]">
        <button
          type="button"
          onClick={() => navigate("/vault")}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-[#8996AD] transition hover:text-[#E7ECF5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vault
        </button>

        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-10 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#232D40] border-t-[#3E6BF0]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Loading credential...
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            Fetching secure credential details.
          </p>
        </div>
      </div>
    );
  }

  if (error && !credential) {
    return (
      <div className="mx-auto w-full max-w-[1000px]">
        <button
          type="button"
          onClick={() => navigate("/vault")}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-[#8996AD] transition hover:text-[#E7ECF5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vault
        </button>

        <div className="rounded-xl border border-[#E5534B]/40 bg-[#111827] p-10 text-center">
          <KeyRound className="mx-auto mb-4 h-10 w-10 text-[#E5534B]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Credential not found
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate("/vault")}
            className="mt-6 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
          >
            Back to Vault
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <button
        type="button"
        onClick={() => navigate("/vault")}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-[#8996AD] transition hover:text-[#E7ECF5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Vault
      </button>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#3E6BF0]/10 text-[#3E6BF0]">
            <Globe className="h-7 w-7" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-2xl font-bold text-[#E7ECF5]">
                {credential.title}
              </h1>

              {credential.favorite && (
                <Star className="h-5 w-5 shrink-0 fill-[#E0A527] text-[#E0A527]" />
              )}
            </div>

            <p className="mt-1 text-sm text-[#8996AD]">
              {credential.category || "OTHER"}
              {credential.updatedAt
                ? ` · Updated ${new Date(
                    credential.updatedAt
                  ).toLocaleString()}`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
                <button
          type="button"
          onClick={() => navigate(`/vault/${id}/edit`)}
          className="flex h-10 items-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0]"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex h-10 items-center gap-2 rounded-lg bg-[#E5534B] px-4 text-sm font-semibold text-white transition hover:bg-[#F0645C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {error && credential && (
        <div className="mb-5 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">
        <div className="border-b border-[#232D40] px-6 py-5">
          <h2 className="font-display text-lg font-semibold text-[#E7ECF5]">
            Credential details
          </h2>

          <p className="mt-1 text-sm text-[#8996AD]">
            Secure information stored in your vault.
          </p>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#8996AD]">
              Username
            </label>

            <div className="flex min-h-11 items-center rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-sm text-[#E7ECF5]">
              {credential.username}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#8996AD]">
              Password
            </label>

            <div className="flex h-11 overflow-hidden rounded-lg border border-[#232D40] bg-[#0A0E17]">
              <input
                type={showPassword ? "text" : "password"}
                value={credential.password || ""}
                readOnly
                className="min-w-0 flex-1 bg-transparent px-4 font-mono text-sm text-[#E7ECF5] outline-none"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((value) => !value)
                }
                className="px-3 text-[#8996AD] transition hover:bg-[#162033] hover:text-[#E7ECF5]"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={copyPassword}
                className="px-3 text-[#8996AD] transition hover:bg-[#162033] hover:text-[#22D3C7]"
                aria-label="Copy password"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#22D3C7]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            {copied && (
              <p className="mt-2 text-xs text-[#22D3C7]">
                Password copied to clipboard.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#8996AD]">
              Website
            </label>

            {credential.websiteUrl ? (
              <a
                href={credential.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-sm text-[#3E6BF0] transition hover:border-[#3E6BF0]"
              >
                <span className="truncate">
                  {credential.websiteUrl}
                </span>

                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            ) : (
              <div className="flex min-h-11 items-center rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-sm text-[#8996AD]">
                No website URL added.
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#8996AD]">
              Category
            </label>

            <span className="inline-flex rounded-full border border-[#3E6BF0]/20 bg-[#3E6BF0]/10 px-3 py-1.5 text-xs font-medium text-[#3E6BF0]">
              {credential.category || "OTHER"}
            </span>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#8996AD]">
              Secure notes
            </label>

            <div className="min-h-[100px] rounded-lg border border-[#232D40] bg-[#0A0E17] p-4 text-sm leading-6 text-[#E7ECF5]">
              {credential.notes || "No secure notes added."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CredentialDetailsPage;