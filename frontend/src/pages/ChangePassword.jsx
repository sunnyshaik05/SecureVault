import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import api from "../api/api";

// =============================================================
// PASSWORD INPUT
// =============================================================

function PasswordInput({
  name,
  label,
  placeholder,
  value,
  showPassword,
  setShowPassword,
  handleChange,
  saving,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-[#E7ECF5]"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]"
        />

        <input
          id={name}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={saving}
          autoComplete={
            name === "currentPassword"
              ? "current-password"
              : "new-password"
          }
          className="w-full rounded-xl border border-[#232D40] bg-[#0A0E17] py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-[#66748A] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/20 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword((previous) => !previous)
          }
          disabled={saving}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8996AD] transition hover:text-white disabled:opacity-50"
          aria-label={
            showPassword
              ? "Hide password"
              : "Show password"
          }
        >
          {showPassword ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );
}

// =============================================================
// PASSWORD RULE
// =============================================================

function PasswordRule({ valid, text }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs ${
        valid
          ? "text-[#22D3C7]"
          : "text-[#66748A]"
      }`}
    >
      {valid ? (
        <CheckCircle2 size={14} />
      ) : (
        <XCircle size={14} />
      )}

      <span>{text}</span>
    </div>
  );
}

// =============================================================
// CHANGE PASSWORD
// =============================================================

function ChangePassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // HANDLE INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================================================
  // PASSWORD VALIDATION
  // =========================================================

  const passwordRules = {
    minLength: form.newPassword.length >= 8,
    hasUppercase: /[A-Z]/.test(form.newPassword),
    hasLowercase: /[a-z]/.test(form.newPassword),
    hasNumber: /[0-9]/.test(form.newPassword),
  };

  const isPasswordStrong =
    passwordRules.minLength &&
    passwordRules.hasUppercase &&
    passwordRules.hasLowercase &&
    passwordRules.hasNumber;

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (!form.newPassword) {
      setError("Please enter your new password.");
      return;
    }

    if (!isPasswordStrong) {
      setError(
        "New password must contain at least 8 characters, one uppercase letter, one lowercase letter, and one number."
      );
      return;
    }

    if (!form.confirmPassword) {
      setError("Please confirm your new password.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        "/auth/change-password",
        {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }
      );

      const message =
        response.data?.message ||
        "Password changed successfully.";

      setSuccess(message);

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Change password failed:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to change password."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] px-4 py-6 md:px-8 md:py-8">

      <div className="mx-auto max-w-3xl">

        {/* =====================================================
            TOP BAR
        ===================================================== */}

        <div className="mb-8 flex items-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-[#8996AD] transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back
          </button>
        </div>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="mb-8">
          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3E6BF0]/10">
              <LockKeyhole className="h-6 w-6 text-[#3E6BF0]" />
            </div>

            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight">
                Change Password
              </h1>

              <p className="mt-2 text-sm text-[#8996AD]">
                Update your SecureVault account password.
              </p>
            </div>

          </div>
        </div>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#E5534B]/30 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* =====================================================
            SUCCESS
        ===================================================== */}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#22D3C7]/30 bg-[#22D3C7]/10 px-4 py-3 text-sm text-[#22D3C7]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* =====================================================
            PASSWORD CARD
        ===================================================== */}

        <section className="rounded-2xl border border-[#232D40] bg-[#111827] shadow-[0_8px_32px_rgba(0,0,0,0.25)]">

          <div className="border-b border-[#232D40] px-6 py-5">
            <h2 className="font-display text-lg font-semibold">
              Password Security
            </h2>

            <p className="mt-1 text-sm text-[#8996AD]">
              Choose a strong password to keep your vault secure.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-6"
          >

            {/* CURRENT PASSWORD */}

            <PasswordInput
              name="currentPassword"
              label="Current Password"
              placeholder="Enter your current password"
              value={form.currentPassword}
              showPassword={showCurrent}
              setShowPassword={setShowCurrent}
              handleChange={handleChange}
              saving={saving}
            />

            {/* NEW PASSWORD */}

            <PasswordInput
              name="newPassword"
              label="New Password"
              placeholder="Enter your new password"
              value={form.newPassword}
              showPassword={showNew}
              setShowPassword={setShowNew}
              handleChange={handleChange}
              saving={saving}
            />

            {/* PASSWORD REQUIREMENTS */}

            <div className="rounded-xl border border-[#232D40] bg-[#0A0E17]/60 p-4">

              <p className="mb-3 text-xs font-medium text-[#C7D0E0]">
                Password requirements
              </p>

              <div className="grid gap-2 sm:grid-cols-2">

                <PasswordRule
                  valid={passwordRules.minLength}
                  text="At least 8 characters"
                />

                <PasswordRule
                  valid={passwordRules.hasUppercase}
                  text="One uppercase letter"
                />

                <PasswordRule
                  valid={passwordRules.hasLowercase}
                  text="One lowercase letter"
                />

                <PasswordRule
                  valid={passwordRules.hasNumber}
                  text="One number"
                />

              </div>
            </div>

            {/* CONFIRM PASSWORD */}

            <PasswordInput
              name="confirmPassword"
              label="Confirm New Password"
              placeholder="Re-enter your new password"
              value={form.confirmPassword}
              showPassword={showConfirm}
              setShowPassword={setShowConfirm}
              handleChange={handleChange}
              saving={saving}
            />

            {/* MATCH STATUS */}

            {form.confirmPassword && (
              <div
                className={`text-xs ${
                  form.newPassword === form.confirmPassword
                    ? "text-[#22D3C7]"
                    : "text-[#E5534B]"
                }`}
              >
                {form.newPassword === form.confirmPassword
                  ? "Passwords match."
                  : "Passwords do not match."}
              </div>
            )}

            {/* SAVE */}

            <div className="flex justify-end border-t border-[#232D40] pt-5">

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Update Password
                  </>
                )}

              </button>

            </div>

          </form>

        </section>

      </div>
    </div>
  );
}

export default ChangePassword;
