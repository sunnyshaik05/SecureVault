import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Pencil,
  Save,
  X,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import api from "../api/api";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // LOAD CURRENT USER
  // =========================================================

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/auth/me");

      const data = response.data?.data ?? response.data;

      setUser(data);
      setName(data?.name || "");
    } catch (err) {
      console.error("Profile loading failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // UPDATE PROFILE
  // =========================================================

  const handleSave = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name cannot be empty");
      return;
    }

    if (trimmedName.length < 2) {
      setError("Name must contain at least 2 characters");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        "/auth/profile",
        {
          name: trimmedName,
        }
      );

      const updatedUser =
        response.data?.data ?? response.data;

      setUser(updatedUser);
      setName(updatedUser?.name || trimmedName);

      setEditing(false);
      setSuccess("Profile updated successfully");

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Profile update failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CANCEL EDIT
  // =========================================================

  const handleCancel = () => {
    setName(user?.name || "");
    setEditing(false);
    setError("");
    setSuccess("");
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-full bg-[#0A0E17] flex items-center justify-center text-white">
        <div className="flex items-center gap-3 text-[#8996AD]">
          <Loader2
            size={20}
            className="animate-spin"
          />
          Loading profile...
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-full bg-[#0A0E17] text-white p-4 sm:p-6 lg:p-8">

      <div className="max-w-4xl mx-auto">

        {/* =====================================================
            BACK
        ===================================================== */}

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#8996AD] hover:text-white transition mb-6"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="mb-8">

          <h1 className="text-2xl sm:text-3xl font-semibold">
            Profile
          </h1>

          <p className="mt-2 text-[#8996AD]">
            Manage your SecureVault profile information.
          </p>

        </div>

        {/* =====================================================
            ALERTS
        ===================================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            {success}
          </div>
        )}

        {/* =====================================================
            PROFILE CARD
        ===================================================== */}

        <div className="rounded-2xl border border-[#263043] bg-[#111827] overflow-hidden">

          {/* ===================================================
              PROFILE HEADER
          =================================================== */}

          <div className="p-6 sm:p-8 border-b border-[#263043]">

            <div className="flex flex-col sm:flex-row sm:items-center gap-5">

              {/* AVATAR */}

              <div className="w-20 h-20 rounded-full bg-[#3E6BF0] flex items-center justify-center text-2xl font-semibold shadow-lg shadow-blue-500/20">

                {user?.name
                  ? user.name
                      .charAt(0)
                      .toUpperCase()
                  : "U"}

              </div>

              {/* USER INFO */}

              <div>

                <h2 className="text-xl font-semibold">
                  {user?.name || "User"}
                </h2>

                <p className="text-sm text-[#8996AD] mt-1">
                  {user?.email || ""}
                </p>

              </div>

            </div>

          </div>

          {/* ===================================================
              PROFILE DETAILS
          =================================================== */}

          <div className="p-6 sm:p-8 space-y-6">

            {/* NAME */}

            <div>

              <label className="block text-sm font-medium text-[#C7D0E0] mb-2">
                Full Name
              </label>

              <div className="relative">

                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                />

                <input
                  type="text"
                  value={name}
                  disabled={!editing}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  onKeyDown={(e) => {

                    if (
                      e.key === "Enter" &&
                      editing &&
                      !saving
                    ) {
                      handleSave();
                    }

                    if (
                      e.key === "Escape" &&
                      editing &&
                      !saving
                    ) {
                      handleCancel();
                    }

                  }}
                  className={`w-full rounded-xl border ${
                    editing
                      ? "border-[#3E6BF0] bg-[#0A0E17] focus:ring-2 focus:ring-[#3E6BF0]/20"
                      : "border-[#263043] bg-[#0A0E17]/60"
                  } py-3 pl-11 pr-4 text-white outline-none transition`}
                />

              </div>

            </div>

            {/* EMAIL */}

            <div>

              <label className="block text-sm font-medium text-[#C7D0E0] mb-2">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                />

                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full rounded-xl border border-[#263043] bg-[#0A0E17]/60 py-3 pl-11 pr-4 text-[#8996AD] outline-none cursor-not-allowed"
                />

              </div>

              <p className="mt-2 text-xs text-[#64748B]">
                Email address cannot be changed.
              </p>

            </div>

            {/* =================================================
                ACTIONS
            ================================================= */}

            <div className="pt-4 flex flex-wrap gap-3">

              {!editing ? (

                <button
                  onClick={() => {
                    setEditing(true);
                    setError("");
                    setSuccess("");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3E6BF0] px-5 py-3 text-sm font-medium text-white hover:bg-[#3159D4] transition"
                >
                  <Pencil size={17} />
                  Edit Profile
                </button>

              ) : (

                <>

                  {/* SAVE */}

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#3E6BF0] px-5 py-3 text-sm font-medium text-white hover:bg-[#3159D4] disabled:opacity-60 transition"
                  >

                    {saving ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={17} />
                    )}

                    {saving
                      ? "Saving..."
                      : "Save Changes"}

                  </button>

                  {/* CANCEL */}

                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#263043] bg-[#1A2333] px-5 py-3 text-sm font-medium text-[#C7D0E0] hover:bg-[#222D40] transition"
                  >
                    <X size={17} />
                    Cancel
                  </button>

                </>

              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
