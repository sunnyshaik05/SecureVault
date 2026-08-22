
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  KeyRound,
  Share2,
  Shield,
  ScrollText,
  FileBarChart,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCog,
} from "lucide-react";

// =========================================================
// NORMAL USER NAVIGATION
// =========================================================

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Vault",
    path: "/vault",
    icon: KeyRound,
  },
  {
    name: "Sharing",
    path: "/sharing",
    icon: Share2,
  },
  {
    name: "Security",
    path: "/security",
    icon: Shield,
  },
  {
    name: "Audit Logs",
    path: "/audit-logs",
    icon: ScrollText,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: FileBarChart,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

// =========================================================
// GET ROLE FROM JWT
// =========================================================

function getUserRole() {
  try {
    const token = localStorage.getItem("sv_token");

    if (!token) {
      return null;
    }

    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    return payload.role?.toUpperCase() || null;
  } catch (error) {
    console.error("Failed to read user role:", error);
    return null;
  }
}

// =========================================================
// SIDEBAR
// =========================================================

function Sidebar({ collapsed, setCollapsed }) {

  const role = getUserRole();

  const isAdmin = role === "ADMIN";

  // =======================================================
  // ADD ADMIN DASHBOARD ONLY FOR ADMIN
  // =======================================================

  const visibleNavigation = isAdmin
    ? [
        ...navigation,
        {
          name: "Admin Dashboard",
          path: "/admin/dashboard",
          icon: UserCog,
        },
      ]
    : navigation;

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-[#232D40] bg-[#111827] transition-all duration-300 ${
        collapsed ? "w-[76px]" : "w-[306px]"
      }`}
    >

      {/* =====================================================
          LOGO
      ===================================================== */}

      <div
        className={`flex h-[70px] shrink-0 items-center border-b border-[#232D40] ${
          collapsed
            ? "justify-center"
            : "justify-between px-5"
        }`}
      >

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center">
            <ShieldCheck className="h-7 w-7 text-[#3E6BF0]" />
          </div>

          {!collapsed && (
            <span className="font-display text-[20px] font-bold tracking-tight text-[#E7ECF5]">
              Secure
              <span className="text-[#3E6BF0]">
                Vault
              </span>
            </span>
          )}

        </div>

        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="rounded-lg p-2 text-[#8996AD] transition hover:bg-[#1A2333] hover:text-[#E7ECF5]"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

      </div>

      {/* =====================================================
          EXPAND BUTTON WHEN COLLAPSED
      ===================================================== */}

      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="absolute -right-3 top-[76px] flex h-6 w-6 items-center justify-center rounded-full border border-[#232D40] bg-[#111827] text-[#8996AD] shadow-lg transition hover:text-[#E7ECF5]"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <nav className="flex-1 px-3 py-5">

        <div className="space-y-2">

          {visibleNavigation.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={
                  collapsed
                    ? item.name
                    : undefined
                }
                className={({ isActive }) =>
                  `group flex h-12 items-center rounded-lg transition-all ${
                    collapsed
                      ? "justify-center"
                      : "gap-4 px-4"
                  } ${
                    isActive
                      ? "bg-[#3E6BF0]/10 text-[#3E6BF0]"
                      : "text-[#8996AD] hover:bg-[#1A2333] hover:text-[#E7ECF5]"
                  }`
                }
              >

                {({ isActive }) => (
                  <>

                    <Icon
                      className={`h-[23px] w-[23px] shrink-0 ${
                        isActive
                          ? "text-[#3E6BF0]"
                          : "text-[#8996AD] group-hover:text-[#E7ECF5]"
                      }`}
                      strokeWidth={1.8}
                    />

                    {!collapsed && (
                      <span className="font-body text-[15px] font-medium">
                        {item.name}
                      </span>
                    )}

                  </>
                )}

              </NavLink>
            );

          })}

        </div>

      </nav>

      {/* =====================================================
          BOTTOM BRANDING
      ===================================================== */}

      {!collapsed && (
        <div className="border-t border-[#232D40] px-5 py-4">

          <div className="flex items-center gap-2 text-xs text-[#8996AD]">

            <ShieldCheck className="h-4 w-4 text-[#22D3C7]" />

            <span>
              SecureVault
            </span>

          </div>

        </div>
      )}

    </aside>
  );
}

export default Sidebar;
