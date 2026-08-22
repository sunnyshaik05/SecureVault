
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import api from "../api/api";
import {
  authRequestFailed,
  authRequestStarted,
  authRequestSucceeded,
} from "../store/authSlice";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error } = useSelector(
    (state) => state.auth
  );

  // =========================================================
  // LOCAL LOGIN LOADING
  // =========================================================
  // This remains TRUE until MFA page opens.
  // Redux loading may become false after authRequestSucceeded(),
  // so we use this separate state for the UI.
  // =========================================================

  const [isSigningIn, setIsSigningIn] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [validationError, setValidationError] = useState("");

  // =========================================================
  // HANDLE INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  };

  // =========================================================
  // LOGIN
  // =========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    // -------------------------------------------------------
    // VALIDATION
    // -------------------------------------------------------

    if (!formData.email.trim() || !formData.password) {
      setValidationError(
        "Email and password are required."
      );
      return;
    }

    // -------------------------------------------------------
    // START LOCAL LOADING
    // -------------------------------------------------------

    setIsSigningIn(true);
    setValidationError("");

    dispatch(authRequestStarted());

    try {
      // =====================================================
      // 1. LOGIN
      // =====================================================

      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const token = response.data?.data;

      if (!token) {
        throw new Error(
          "Login response did not contain a JWT token."
        );
      }

      console.log("Login successful");

      // =====================================================
      // 2. SAVE JWT
      // =====================================================

      localStorage.setItem("sv_token", token);

      console.log("JWT saved successfully");

      // =====================================================
      // 3. GET CURRENT USER
      // =====================================================

      const userResponse = await api.get("/auth/me");

      const user = userResponse.data?.data || null;

      console.log("Logged-in user:", user);

      if (!user) {
        throw new Error(
          "User information could not be loaded."
        );
      }

      // =====================================================
      // 4. SAVE USER
      // =====================================================

      localStorage.setItem(
        "sv_user",
        JSON.stringify(user)
      );

      console.log(
        "sv_user saved:",
        localStorage.getItem("sv_user")
      );

      // =====================================================
      // 5. UPDATE REDUX
      // =====================================================

      dispatch(
        authRequestSucceeded({
          token,
          user,
        })
      );

      // =====================================================
      // 6. SEND MFA OTP
      // =====================================================

      console.log(
        "Sending MFA verification code..."
      );

      const otpResponse = await api.post(
        "/auth/mfa/send",
        null,
        {
          params: {
            email: formData.email.trim(),
          },
        }
      );

      console.log(
        "OTP send response:",
        otpResponse.data
      );

      if (!otpResponse.data?.success) {
        throw new Error(
          otpResponse.data?.message ||
            "Failed to send verification code."
        );
      }

      console.log(
        "OTP sent successfully."
      );

      // =====================================================
      // 7. OPEN MFA PAGE
      // =====================================================

      navigate("/mfa-verification", {
        replace: true,
        state: {
          email: formData.email.trim(),
        },
      });

      // -----------------------------------------------------
      // IMPORTANT:
      //
      // Do NOT set isSigningIn(false) here.
      //
      // Login component is going to unmount because of
      // navigation to MFA page.
      //
      // So the button stays "Signing in..." until MFA page
      // actually replaces this page.
      // -----------------------------------------------------

    } catch (err) {
      console.error("Login error:", err);

      // =====================================================
      // CLEAR LOGIN DATA
      // =====================================================

      localStorage.removeItem("sv_token");
      localStorage.removeItem("sv_user");

      // =====================================================
      // STOP LOADING ONLY WHEN ERROR OCCURS
      // =====================================================

      setIsSigningIn(false);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Login failed. Please try again.";

      dispatch(
        authRequestFailed(message)
      );
    }
  };

  // =========================================================
  // FINAL LOADING STATE
  // =========================================================

  // Use LOCAL state for button.
  // This is the important fix.
  const buttonLoading = isSigningIn;

  const displayError =
    validationError || error;

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md">

        {/* =================================================
            SECUREVAULT BRANDING
        ================================================= */}

        <div className="mb-8 text-center">

          <div className="mb-5 flex items-center justify-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#3E6BF0]/30 bg-[#3E6BF0]/10">

              <ShieldCheck
                className="h-7 w-7 text-[#22D3C7]"
              />

            </div>

            <span className="font-display text-2xl font-bold tracking-tight text-[#E7ECF5]">

              Secure
              <span className="text-[#3E6BF0]">
                Vault
              </span>

            </span>

          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-[#8996AD]">
            Sign in to your SecureVault account
          </p>

        </div>

        {/* =================================================
            LOGIN CARD
        ================================================= */}

        <div className="rounded-[20px] border border-[#232D40] bg-[#111827] p-7 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* =================================================
                EMAIL
            ================================================= */}

            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Email
              </label>

              <div className="relative">

                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={buttonLoading}
                  className="w-full rounded-lg border border-[#232D40] bg-[#0A0E17] py-3 pl-10 pr-4 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/40 disabled:cursor-not-allowed disabled:opacity-60"
                />

              </div>

            </div>

            {/* =================================================
                PASSWORD
            ================================================= */}

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#E7ECF5]"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]"
                />

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={buttonLoading}
                  className="w-full rounded-lg border border-[#232D40] bg-[#0A0E17] py-3 pl-10 pr-11 text-sm text-[#E7ECF5] outline-none transition placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/40 disabled:cursor-not-allowed disabled:opacity-60"
                />

                {/* Eye Button */}

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (previous) =>
                        !previous
                    )
                  }
                  disabled={buttonLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8996AD] transition hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >

                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}

                </button>

              </div>

            </div>

            {/* =================================================
                ERROR
            ================================================= */}

            {displayError && !buttonLoading && (
              <div className="rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
                {displayError}
              </div>
            )}

            {/* =================================================
                SIGN IN BUTTON
            ================================================= */}

            <button
              type="submit"
              disabled={buttonLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#3E6BF0] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-70"
            >

              {buttonLoading ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                  />

                  <span>
                    Signing in...
                  </span>
                </>
              ) : (
                "Sign In"
              )}

            </button>

          </form>

          {/* =================================================
              REGISTER
          ================================================= */}

          <div className="mt-6 border-t border-[#232D40] pt-6 text-center text-sm text-[#8996AD]">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-medium text-[#3E6BF0] transition hover:text-[#5580F5]"
            >
              Create account
            </Link>

          </div>

        </div>

        {/* =================================================
            SECURITY BADGE
        ================================================= */}

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#22D3C7]">

          <LockKeyhole className="h-3.5 w-3.5" />

          <span>
            AES-256 encrypted credential vault
          </span>

        </div>

      </div>

    </div>
  );
}

export default Login;
