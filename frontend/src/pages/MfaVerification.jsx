import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { ShieldCheck, ArrowLeft, MailCheck } from "lucide-react";

const API_BASE_URL =
  "https://securevault-production-b011.up.railway.app/api";

function MfaVerification() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================================
  // SEND / RESEND OTP
  // =========================================================

  const handleSendOtp = async () => {
    if (!email) {
      setError("Email not found. Please login again.");
      return;
    }

    try {
      setSending(true);
      setError("");
      setMessage("");

      const response = await axios.post(
        `${API_BASE_URL}/auth/mfa/send`,
        null,
        {
          params: {
            email,
          },
        }
      );

      if (response.data?.success) {
        setMessage(
          "A new verification code has been sent to your email."
        );
      } else {
        setError(
          response.data?.message ||
            "Failed to send verification code."
        );
      }
    } catch (err) {
      console.error("Send OTP error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to send OTP. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  // =========================================================
  // VERIFY OTP
  // =========================================================

  const handleVerifyOtp = async (event) => {
    event.preventDefault();

    if (!email) {
      setError("Email not found. Please login again.");
      return;
    }

    if (otp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await axios.post(
        `${API_BASE_URL}/auth/mfa/verify`,
        null,
        {
          params: {
            email,
            otp,
          },
        }
      );

      const result = response.data;

      console.log("MFA verification response:", result);

      if (!result?.success) {
        setError(
          result?.message ||
            "Invalid or expired verification code."
        );
        return;
      }

      // =====================================================
      // GET FINAL JWT TOKEN
      // =====================================================

      const token =
        result?.token ||
        result?.data?.token ||
        result?.data?.accessToken ||
        result?.accessToken;

      // =====================================================
      // SAVE JWT
      // =====================================================

      if (token) {
        localStorage.setItem("sv_token", token);
      }

      // =====================================================
      // SAVE USER IF BACKEND RETURNS USER DATA
      // =====================================================

      const user =
        result?.user ||
        result?.data?.user;

      if (user) {
        localStorage.setItem(
          "sv_user",
          JSON.stringify(user)
        );
      }

      // =====================================================
      // MFA SUCCESS
      // =====================================================

      setMessage(
        "Verification successful! Redirecting..."
      );

      setTimeout(() => {
        navigate("/dashboard", {
          replace: true,
        });
      }, 700);
    } catch (err) {
      console.error("Verify OTP error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid or expired verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // BACK TO LOGIN
  // =========================================================

  const handleBackToLogin = () => {
    localStorage.removeItem("sv_token");
    localStorage.removeItem("sv_user");

    navigate("/login", {
      replace: true,
    });
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md">

        {/* ===================================================
            BRANDING
        =================================================== */}

        <div className="mb-8 text-center">

          <div className="mb-5 flex items-center justify-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#3E6BF0]/30 bg-[#3E6BF0]/10">

              <ShieldCheck
                className="h-7 w-7 text-[#22D3C7]"
              />

            </div>

            <span className="text-2xl font-bold tracking-tight text-[#E7ECF5]">
              Secure
              <span className="text-[#3E6BF0]">
                Vault
              </span>
            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Verify your identity
          </h1>

          <p className="mt-2 text-sm text-[#8996AD]">
            Two-factor authentication is enabled
            for your account.
          </p>

        </div>

        {/* ===================================================
            CARD
        =================================================== */}

        <div className="rounded-[20px] border border-[#232D40] bg-[#111827] p-7 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">

          {/* ICON */}

          <div className="mb-6 flex justify-center">

            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#3E6BF0]/30 bg-[#3E6BF0]/10">

              <MailCheck
                className="h-8 w-8 text-[#3E6BF0]"
              />

            </div>

          </div>

          {/* HEADING */}

          <div className="mb-7 text-center">

            <h2 className="text-xl font-semibold text-[#E7ECF5]">
              Enter verification code
            </h2>

            <p className="mt-2 text-sm text-[#8996AD]">
              We sent a 6-digit code to
            </p>

            <p className="mt-1 break-all text-sm font-medium text-[#E7ECF5]">
              {email || "your email"}
            </p>

          </div>

          {/* =================================================
              SUCCESS MESSAGE
          ================================================= */}

          {message && (
            <div className="mb-5 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#22C55E]">
              {message}
            </div>
          )}

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (
            <div className="mb-5 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
              {error}
            </div>
          )}

          {/* =================================================
              OTP FORM
          ================================================= */}

          <form onSubmit={handleVerifyOtp}>

            <label
              htmlFor="otp"
              className="mb-2 block text-sm font-medium text-[#E7ECF5]"
            >
              Verification Code
            </label>

            <input
              id="otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) => {
                const value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6);

                setOtp(value);
                setError("");
                setMessage("");
              }}
              placeholder="000000"
              className="w-full rounded-lg border border-[#232D40] bg-[#0A0E17] px-4 py-3 text-center text-xl tracking-[0.45em] text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/40"
            />

            {/* =================================================
                VERIFY BUTTON
            ================================================= */}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="mt-5 w-full rounded-lg bg-[#3E6BF0] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Verifying..."
                : "Verify & Continue"}
            </button>

          </form>

          {/* =================================================
              RESEND
          ================================================= */}

          <div className="mt-6 text-center">

            <p className="mb-2 text-sm text-[#8996AD]">
              Didn't receive the code?
            </p>

            <button
              type="button"
              onClick={handleSendOtp}
              disabled={sending}
              className="text-sm font-medium text-[#3E6BF0] transition hover:text-[#5580F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending
                ? "Sending..."
                : "Resend Code"}
            </button>

          </div>

          {/* =================================================
              BACK TO LOGIN
          ================================================= */}

          <button
            type="button"
            onClick={handleBackToLogin}
            className="mt-6 flex w-full items-center justify-center gap-2 border-t border-[#232D40] pt-5 text-sm text-[#8996AD] transition hover:text-[#E7ECF5]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </button>

        </div>

        {/* ===================================================
            SECURITY BADGE
        =================================================== */}

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#22D3C7]">

          <ShieldCheck className="h-3.5 w-3.5" />

          <span>
            Secure two-factor authentication
          </span>

        </div>

      </div>

    </div>
  );
}

export default MfaVerification;