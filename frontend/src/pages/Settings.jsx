import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Bell,
  Palette,
  LogOut,
  ChevronRight,
  Save,
  Loader2,
} from "lucide-react";

import api from "../api/api";

function Settings() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("sv_notifications");

    return saved === null ? true : saved === "true";
  });

  // =========================================================
  // FETCH CURRENT USER
  // =========================================================

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/auth/me");

        const currentUser =
          response.data?.data ?? response.data;

        if (!currentUser) {
          throw new Error("User information not found.");
        }

        setUser(currentUser);

        setProfile({
          name: currentUser.name || "",
          email: currentUser.email || "",
        });

        localStorage.setItem(
          "sv_user",
          JSON.stringify(currentUser)
        );
      } catch (err) {
        console.error("Settings user fetch error:", err);

        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Unable to load user information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // =========================================================
  // PROFILE CHANGE
  // =========================================================

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    const trimmedName = profile.name.trim();

    if (!trimmedName) {
      setError("Name is required.");
      return;
    }

    if (trimmedName.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // =====================================================
      // UPDATE PROFILE IN BACKEND
      // =====================================================

      const response = await api.put(
        "/auth/profile",
        {
          name: trimmedName,
        }
      );

      const updatedUser =
        response.data?.data ?? response.data;

      setUser(updatedUser);

      setProfile({
        name: updatedUser?.name || trimmedName,
        email: updatedUser?.email || profile.email,
      });

      // Keep local user information updated
      localStorage.setItem(
        "sv_user",
        JSON.stringify(updatedUser)
      );

      setSuccess(
        "Profile information updated successfully."
      );

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Profile save error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // NOTIFICATION TOGGLE
  // =========================================================

  const handleNotificationToggle = () => {
    setNotifications((previous) => {
      const newValue = !previous;

      localStorage.setItem(
        "sv_notifications",
        String(newValue)
      );

      return newValue;
    });
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      localStorage.removeItem("sv_token");
      localStorage.removeItem("sv_user");

      navigate("/login", {
        replace: true,
      });
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#8996AD]">
          <Loader2 className="h-5 w-5 animate-spin text-[#3E6BF0]" />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5] px-4 py-6 md:px-8 md:py-8">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Settings
        </h1>

        <p className="mt-2 text-sm text-[#8996AD]">
          Manage your SecureVault account and preferences.
        </p>
      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="mb-5 rounded-xl border border-[#E5534B]/30 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
          {error}
        </div>
      )}

      {/* =====================================================
          SUCCESS
      ===================================================== */}

      {success && (
        <div className="mb-5 rounded-xl border border-[#22D3C7]/30 bg-[#22D3C7]/10 px-4 py-3 text-sm text-[#22D3C7]">
          {success}
        </div>
      )}

      <div className="mx-auto max-w-5xl space-y-6">

        {/* ===================================================
            PROFILE
        =================================================== */}

        <section className="rounded-2xl border border-[#232D40] bg-[#111827] shadow-[0_8px_32px_rgba(0,0,0,0.25)]">

          <div className="flex items-center gap-4 border-b border-[#232D40] px-6 py-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10">
              <User className="h-5 w-5 text-[#3E6BF0]" />
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Profile
              </h2>

              <p className="mt-1 text-sm text-[#8996AD]">
                Manage your personal information.
              </p>
            </div>

          </div>

          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 p-6"
          >

            {/* NAME */}

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium"
              >
                Full Name
              </label>

              <div className="relative">

                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]" />

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={profile.name}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-[#232D40] bg-[#0A0E17] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/20"
                  placeholder="Enter your name"
                />

              </div>
            </div>

            {/* EMAIL */}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8996AD]" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-[#232D40] bg-[#0A0E17]/70 py-3 pl-10 pr-4 text-sm text-[#8996AD] outline-none"
                />

              </div>

              <p className="mt-2 text-xs text-[#66748A]">
                Email address cannot be changed here.
              </p>
            </div>

            {/* SAVE */}

            <div className="flex justify-end">

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}

              </button>

            </div>

          </form>
        </section>

        {/* ===================================================
            SECURITY
        =================================================== */}

        <section className="rounded-2xl border border-[#232D40] bg-[#111827]">

          <div className="flex items-center gap-4 border-b border-[#232D40] px-6 py-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#22D3C7]/10">
              <ShieldCheck className="h-5 w-5 text-[#22D3C7]" />
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Security
              </h2>

              <p className="mt-1 text-sm text-[#8996AD]">
                Protect your SecureVault account.
              </p>
            </div>

          </div>

          <div className="divide-y divide-[#232D40]">

            {/* CHANGE PASSWORD */}

            <button
              type="button"
              onClick={() => navigate("/change-password")}
              className="flex w-full items-center justify-between px-6 py-5 text-left transition hover:bg-[#1A2333]"
            >

              <div className="flex items-center gap-4">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10">
                  <LockKeyhole className="h-5 w-5 text-[#3E6BF0]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Change Password
                  </p>

                  <p className="mt-1 text-xs text-[#8996AD]">
                    Update your account password securely.
                  </p>
                </div>

              </div>

              <ChevronRight className="h-5 w-5 text-[#66748A]" />

            </button>

          </div>
        </section>

        {/* ===================================================
            PREFERENCES
        =================================================== */}

        <section className="rounded-2xl border border-[#232D40] bg-[#111827]">

          <div className="flex items-center gap-4 border-b border-[#232D40] px-6 py-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F59E0B]/10">
              <Palette className="h-5 w-5 text-[#F59E0B]" />
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Preferences
              </h2>

              <p className="mt-1 text-sm text-[#8996AD]">
                Customize your SecureVault experience.
              </p>
            </div>

          </div>

          <div className="divide-y divide-[#232D40]">

            {/* APPEARANCE */}

            <div className="flex items-center justify-between px-6 py-5">

              <div className="flex items-center gap-4">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E6BF0]/10">
                  <Palette className="h-5 w-5 text-[#3E6BF0]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Appearance
                  </p>

                  <p className="mt-1 text-xs text-[#8996AD]">
                    SecureVault currently uses dark mode.
                  </p>
                </div>

              </div>

              <span className="rounded-lg border border-[#232D40] bg-[#0A0E17] px-3 py-1.5 text-xs text-[#8996AD]">
                Dark
              </span>

            </div>

            {/* NOTIFICATIONS */}

            <div className="flex items-center justify-between px-6 py-5">

              <div className="flex items-center gap-4">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22D3C7]/10">
                  <Bell className="h-5 w-5 text-[#22D3C7]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Notifications
                  </p>

                  <p className="mt-1 text-xs text-[#8996AD]">
                    Receive security and account notifications.
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={handleNotificationToggle}
                className={`relative h-6 w-11 rounded-full transition ${
                  notifications
                    ? "bg-[#3E6BF0]"
                    : "bg-[#232D40]"
                }`}
                aria-label="Toggle notifications"
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    notifications
                      ? "left-6"
                      : "left-1"
                  }`}
                />
              </button>

            </div>

          </div>
        </section>

        {/* ===================================================
            ACCOUNT
        =================================================== */}

        <section className="rounded-2xl border border-[#232D40] bg-[#111827]">

          <div className="flex items-center gap-4 border-b border-[#232D40] px-6 py-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5534B]/10">
              <LogOut className="h-5 w-5 text-[#E5534B]" />
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Account
              </h2>

              <p className="mt-1 text-sm text-[#8996AD]">
                Manage your SecureVault session.
              </p>
            </div>

          </div>

          <div className="p-6">

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-between rounded-xl border border-[#E5534B]/30 bg-[#E5534B]/5 px-5 py-4 text-left transition hover:bg-[#E5534B]/10"
            >

              <div className="flex items-center gap-4">

                <LogOut className="h-5 w-5 text-[#E5534B]" />

                <div>
                  <p className="text-sm font-medium text-[#E5534B]">
                    Log Out
                  </p>

                  <p className="mt-1 text-xs text-[#8996AD]">
                    Sign out of your SecureVault account.
                  </p>
                </div>

              </div>

              <ChevronRight className="h-5 w-5 text-[#66748A]" />

            </button>

          </div>
        </section>

      </div>
    </div>
  );
}

export default Settings;
