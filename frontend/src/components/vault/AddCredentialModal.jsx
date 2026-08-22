import { useState } from "react";
import { X, Eye, EyeOff, Wand2 } from "lucide-react";
import api from "../../api/api";

function AddCredentialModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: "",
    username: "",
    password: "",
    websiteUrl: "",
    notes: "",
    category: "PERSONAL",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const generatePassword = () => {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

    let password = "";

    for (let index = 0; index < 16; index += 1) {
      password += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }

    setFormData((previous) => ({
      ...previous,
      password,
    }));

    setShowPassword(true);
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

    const token = localStorage.getItem("sv_token");

    if (!token) {
      setError("Your session has expired. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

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

      await api.post("/vault", payload);

      setFormData({
        title: "",
        username: "",
        password: "",
        websiteUrl: "",
        notes: "",
        category: "PERSONAL",
      });

      setShowPassword(false);

      if (onSuccess) {
        await onSuccess();
      }

      onClose();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.data ||
        err.message ||
        "Failed to create credential.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#232D40] bg-[#111827] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#232D40] px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#E7ECF5]">
              Add Credential
            </h2>

            <p className="mt-1 text-sm text-[#8996AD]">
              Save a new credential securely in your vault.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8996AD] transition hover:bg-[#1A2333] hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">
            {error && (
              <div className="rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
                {error}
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
                  placeholder="e.g. Amazon"
                  disabled={loading}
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
                  placeholder="you@example.com"
                  disabled={loading}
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

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    disabled={loading}
                    className="h-11 w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 pr-11 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8996AD] transition hover:text-[#E7ECF5]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={generatePassword}
                  disabled={loading}
                  className="flex h-11 items-center gap-2 rounded-lg border border-[#232D40] bg-[#182235] px-4 text-sm font-medium text-[#E7ECF5] transition hover:border-[#3E6BF0] hover:bg-[#1A2945] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Wand2 className="h-4 w-4 text-[#22D3C7]" />
                  Generate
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
                placeholder="https://example.com"
                disabled={loading}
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
                disabled={loading}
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
                Notes
              </label>

              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add any additional information..."
                rows={4}
                disabled={loading}
                className="w-full resize-none rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#232D40] bg-[#0F1725] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-[#232D40] bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Credential"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCredentialModal;