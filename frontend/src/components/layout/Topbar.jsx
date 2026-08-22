import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import api from "../../api/api";

function Topbar({ collapsed }) {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const menuRef = useRef(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data?.data || null);
      } catch {
        // User information is optional for the topbar.
      }
    };

    loadUser();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Logout should continue locally even if the API fails.
    }

    localStorage.removeItem("sv_token");
    localStorage.removeItem("token");

    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const displayName = user?.name || "User";

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header
      className={`fixed right-0 top-0 z-30 h-[70px] border-b border-[#232D40] bg-[#0A0E17] transition-all duration-300 ${
        collapsed ? "left-[76px]" : "left-[306px]"
      }`}
    >
      <div className="flex h-full items-center justify-between px-7">
        {/* Search */}
        <div className="relative w-[472px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8996AD]" />

          <input
            type="text"
            placeholder="Search credentials..."
            className="h-12 w-full rounded-lg border border-[#232D40] bg-[#111827] pl-11 pr-4 text-sm text-[#E7ECF5] outline-none placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30"
          />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-5">
          {/* Notifications */}
          <button
            type="button"
            className="relative rounded-lg p-2 text-[#8996AD] transition hover:bg-[#1A2333] hover:text-[#E7ECF5]"
            aria-label="Notifications"
          >
            <Bell className="h-6 w-6" strokeWidth={1.7} />

            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#0A0E17] bg-[#E5534B]" />
          </button>

          {/* Profile */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-[#1A2333]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3E6BF0]/15 text-sm font-semibold text-[#3E6BF0]">
                {initials || "U"}
              </div>

              <span className="hidden text-sm font-semibold text-[#E7ECF5] md:block">
                {displayName}
              </span>

              <ChevronDown
                className={`h-4 w-4 text-[#8996AD] transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <div className="absolute right-0 top-[52px] w-60 overflow-hidden rounded-xl border border-[#232D40] bg-[#111827] shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
                {/* User info */}
                <div className="border-b border-[#232D40] px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3E6BF0]/15 text-sm font-semibold text-[#3E6BF0]">
                      {initials || "U"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#E7ECF5]">
                        {displayName}
                      </p>

                      <p className="truncate text-xs text-[#8996AD]">
                        {user?.email || "SecureVault user"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profile */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/profile");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[#8996AD] transition hover:bg-[#1A2333] hover:text-[#E7ECF5]"
                >
                  <User className="h-4 w-4" />
                  Profile
                </button>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t border-[#232D40] px-4 py-3 text-left text-sm text-[#E5534B] transition hover:bg-[#E5534B]/10"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;