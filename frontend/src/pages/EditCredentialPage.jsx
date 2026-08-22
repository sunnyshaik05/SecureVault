import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Save,
  X,
} from "lucide-react";

import api from "../api/api";

function EditCredentialPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    title: "",
    username: "",
    password: "",
    websiteUrl: "",
    notes: "",
    category: "PERSONAL",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

        const response = await api.get(`/vault/${id}?userId=${user.id}`);
        const credential = response.data?.data;

        if (!credential) {
          throw new Error("Credential not found.");
        }

        setFormData({
          title: credential.title || "",
          username: credential.username || "",
          password: credential.password || "",
          websiteUrl: credential.websiteUrl || "",
          notes: credential.notes || "",
          category: credential.category || "PERSONAL",
        });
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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError("Title is required.");
      return;
    }

    if (!formData.username.trim()) {
      setError("Username is required.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Password is required.");
      return;
    }

    if (!formData.category) {
      setError("Category is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const userResponse = await api.get("/auth/me");
      const user = userResponse.data?.data;

      if (!user?.id) {
        throw new Error("Unable to identify the logged-in user.");
      }

      const payload = {
        title: formData.title.trim(),
        username: formData.username.trim(),
        password: formData.password,
        websiteUrl: formData.websiteUrl.trim(),
        notes: formData.notes.trim(),
        category: formData.category,
        userId: user.id,
      };

      await api.put(`/vault/${id}`, payload);

      setSuccess("Credential updated successfully.");

      setTimeout(() => {
        navigate(`/vault/${id}`);
      }, 800);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.data ||
        err.message ||
        "Failed to update credential.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[900px]">
        <div className="rounded-xl border border-[#232D40] bg-[#111827] p-10 text-center">
          <p className="text-sm text-[#8996AD]">
            Loading credential...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[900px]">
      <button
        type="button"
        onClick={() => navigate(`/vault/${id}`)}
        disabled={saving}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-[#8996AD] transition hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Credential
      </button>

      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#E7ECF5]">
          Edit Credential
        </h1>

        <p className="mt-1 text-sm text-[#8996AD]">
          Update your credential information securely.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">
        <div className="border-b border-[#232D40] px-6 py-5">
          <h2 className="font-display text-lg font-semibold text-[#E7ECF5]">
            Credential details
          </h2>

          <p className="mt-1 text-sm text-[#8996AD]">
            Changes will be saved securely to your vault.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            {error && (
              <div className="rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-[#22D3C7]/40 bg-[#22D3C7]/10 px-4 py-3 text-sm text-[#22D3C7]">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-medium text-[#E7ECF5]"
                >
                  Title
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="e.g. Amazon"
                  className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium text-[#E7ECF5]"
                >
                  Username / Email
                </label>

                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 pr-11 font-mono text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  disabled={saving}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8996AD] transition hover:text-[#E7ECF5] disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="websiteUrl"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Website URL
              </label>

              <input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                value={formData.websiteUrl}
                onChange={handleChange}
                disabled={saving}
                placeholder="https://example.com"
                className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Category
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={saving}
                className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 text-sm text-[#E7ECF5] outline-none transition focus:border-[#3E6BF0] disabled:opacity-50"
              >
                <option value="PERSONAL">Personal</option>
                <option value="WORK">Work</option>
                <option value="DEVELOPMENT">Development</option>
                <option value="SOCIAL">Social</option>
                <option value="BANKING">Banking</option>
                <option value="ENTERTAINMENT">Entertainment</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Secure Notes
              </label>

              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                disabled={saving}
                rows={5}
                placeholder="Add any additional information..."
                className="w-full resize-none rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#232D40] bg-[#0F1725] px-6 py-4">
            <button
              type="button"
              onClick={() => navigate(`/vault/${id}`)}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditCredentialPage;