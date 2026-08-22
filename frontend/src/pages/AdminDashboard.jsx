import { useEffect, useState } from "react";
import {
  Users,
  ShieldCheck,
  ShieldOff,
  UserCog,
  RefreshCw,
  Mail,
} from "lucide-react";

const AdminDashboard = () => {
  // =========================================================
  // DASHBOARD STATE
  // =========================================================

  const [dashboard, setDashboard] = useState({
    totalUsers: 0,
    adminUsers: 0,
    mfaEnabledUsers: 0,
    mfaDisabledUsers: 0,
  });

  // =========================================================
  // USERS STATE
  // =========================================================

  const [users, setUsers] = useState([]);

  // =========================================================
  // LOADING / ERROR
  // =========================================================

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);

  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");

  // =========================================================
  // FETCH ADMIN DASHBOARD
  // =========================================================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("sv_token");

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        "http://localhost:8080/api/admin/dashboard",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch admin dashboard"
        );
      }

      setDashboard(result.data);
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // FETCH ALL USERS
  // =========================================================

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      setUsersError("");

      const token = localStorage.getItem("sv_token");

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        "http://localhost:8080/api/admin/users",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch users"
        );
      }

      setUsers(result.data || []);
    } catch (err) {
      console.error("Admin users error:", err);
      setUsersError(err.message || "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  };

  // =========================================================
  // REFRESH EVERYTHING
  // =========================================================

  const handleRefresh = async () => {
    await Promise.all([
      fetchDashboard(),
      fetchUsers(),
    ]);
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchDashboard();
    fetchUsers();
  }, []);

  // =========================================================
  // DASHBOARD CARDS
  // =========================================================

  const cards = [
    {
      title: "Total Users",
      value: dashboard.totalUsers,
      icon: Users,
      description: "Registered users",
    },
    {
      title: "Admin Users",
      value: dashboard.adminUsers,
      icon: UserCog,
      description: "Users with admin access",
    },
    {
      title: "MFA Enabled",
      value: dashboard.mfaEnabledUsers,
      icon: ShieldCheck,
      description: "Users protected with MFA",
    },
    {
      title: "MFA Disabled",
      value: dashboard.mfaDisabledUsers,
      icon: ShieldOff,
      description: "Users without MFA",
    },
  ];

  // =========================================================
  // MFA PERCENTAGES
  // =========================================================

  const mfaEnabledPercentage =
    dashboard.totalUsers > 0
      ? (
          (dashboard.mfaEnabledUsers /
            dashboard.totalUsers) *
          100
        ).toFixed(0)
      : 0;

  const mfaDisabledPercentage =
    dashboard.totalUsers > 0
      ? (
          (dashboard.mfaDisabledUsers /
            dashboard.totalUsers) *
          100
        ).toFixed(0)
      : 0;

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white p-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center justify-between mb-8">

        <div>
          <h1 className="text-2xl font-semibold">
            Admin Dashboard
          </h1>

          <p className="text-sm text-gray-400 mt-1">
            Manage and monitor SecureVault users
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading || usersLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                     bg-[#111827] border border-gray-700
                     hover:bg-[#1A2333] transition
                     disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              loading || usersLoading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>

      </div>

      {/* =====================================================
          DASHBOARD ERROR
      ===================================================== */}

      {error && (
        <div
          className="mb-6 rounded-lg border border-red-500/30
                     bg-red-500/10 px-4 py-3
                     text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* =====================================================
          DASHBOARD CARDS
      ===================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-800
                         bg-[#111827] p-5
                         hover:border-gray-700 transition"
            >

              <div className="flex items-center justify-between">

                <div
                  className="w-11 h-11 rounded-lg
                             bg-[#1A2333]
                             flex items-center justify-center"
                >
                  <Icon
                    size={22}
                    className="text-[#3E6BF0]"
                  />
                </div>

              </div>

              <p className="text-sm text-gray-400 mt-5">
                {card.title}
              </p>

              {loading ? (
                <div
                  className="h-9 w-16 bg-gray-800
                             rounded mt-1 animate-pulse"
                />
              ) : (
                <h2 className="text-3xl font-semibold mt-1">
                  {card.value}
                </h2>
              )}

              <p className="text-xs text-gray-500 mt-2">
                {card.description}
              </p>

            </div>
          );
        })}

      </div>

      {/* =====================================================
          SECURITY OVERVIEW
      ===================================================== */}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ===================================================
            MFA OVERVIEW
        =================================================== */}

        <div
          className="rounded-xl border border-gray-800
                     bg-[#111827] p-6"
        >

          <h2 className="text-lg font-medium">
            MFA Overview
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Multi-factor authentication status
          </p>

          <div className="mt-6 space-y-5">

            {/* MFA ENABLED */}

            <div>

              <div className="flex justify-between text-sm mb-2">

                <span className="text-gray-300">
                  MFA Enabled
                </span>

                <span className="text-gray-400">
                  {dashboard.mfaEnabledUsers} users
                </span>

              </div>

              <div
                className="h-2 rounded-full
                           bg-gray-800 overflow-hidden"
              >

                <div
                  className="h-full bg-[#3E6BF0]
                             rounded-full transition-all"
                  style={{
                    width: `${mfaEnabledPercentage}%`,
                  }}
                />

              </div>

              <p className="text-xs text-gray-500 mt-1">
                {mfaEnabledPercentage}% of users
              </p>

            </div>

            {/* MFA DISABLED */}

            <div>

              <div className="flex justify-between text-sm mb-2">

                <span className="text-gray-300">
                  MFA Disabled
                </span>

                <span className="text-gray-400">
                  {dashboard.mfaDisabledUsers} users
                </span>

              </div>

              <div
                className="h-2 rounded-full
                           bg-gray-800 overflow-hidden"
              >

                <div
                  className="h-full bg-gray-600
                             rounded-full transition-all"
                  style={{
                    width: `${mfaDisabledPercentage}%`,
                  }}
                />

              </div>

              <p className="text-xs text-gray-500 mt-1">
                {mfaDisabledPercentage}% of users
              </p>

            </div>

          </div>

        </div>

        {/* ===================================================
            ACCESS OVERVIEW
        =================================================== */}

        <div
          className="rounded-xl border border-gray-800
                     bg-[#111827] p-6"
        >

          <h2 className="text-lg font-medium">
            Access Overview
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            User role distribution
          </p>

          <div className="mt-6">

            {/* ADMIN */}

            <div
              className="flex items-center justify-between
                         p-4 rounded-lg bg-[#1A2333]"
            >

              <div className="flex items-center gap-3">

                <div
                  className="w-10 h-10 rounded-lg
                             bg-[#0A0E17]
                             flex items-center justify-center"
                >
                  <UserCog
                    size={20}
                    className="text-[#3E6BF0]"
                  />
                </div>

                <div>

                  <p className="text-sm text-gray-300">
                    Administrators
                  </p>

                  <p className="text-xs text-gray-500">
                    Users with elevated privileges
                  </p>

                </div>

              </div>

              <span className="text-2xl font-semibold">
                {dashboard.adminUsers}
              </span>

            </div>

            {/* REGULAR USERS */}

            <div
              className="flex items-center justify-between
                         p-4 rounded-lg bg-[#1A2333] mt-3"
            >

              <div className="flex items-center gap-3">

                <div
                  className="w-10 h-10 rounded-lg
                             bg-[#0A0E17]
                             flex items-center justify-center"
                >
                  <Users
                    size={20}
                    className="text-[#3E6BF0]"
                  />
                </div>

                <div>

                  <p className="text-sm text-gray-300">
                    Regular Users
                  </p>

                  <p className="text-xs text-gray-500">
                    Standard SecureVault accounts
                  </p>

                </div>

              </div>

              <span className="text-2xl font-semibold">
                {Math.max(
                  dashboard.totalUsers -
                    dashboard.adminUsers,
                  0
                )}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          ALL USERS
      ===================================================== */}

      <div
        className="mt-6 rounded-xl border border-gray-800
                   bg-[#111827] overflow-hidden"
      >

        {/* USERS HEADER */}

        <div
          className="flex items-center justify-between
                     px-6 py-5 border-b border-gray-800"
        >

          <div>

            <h2 className="text-lg font-medium">
              All Users
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Manage and monitor registered SecureVault accounts
            </p>

          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Users size={16} />
            {users.length} users
          </div>

        </div>

        {/* USERS ERROR */}

        {usersError && (
          <div
            className="mx-6 mt-5 rounded-lg
                       border border-red-500/30
                       bg-red-500/10
                       px-4 py-3 text-sm text-red-400"
          >
            {usersError}
          </div>
        )}

        {/* USERS TABLE */}

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>

              <tr className="border-b border-gray-800">

                <th className="px-6 py-4 text-xs font-medium
                               uppercase tracking-wider
                               text-gray-500">
                  User
                </th>

                <th className="px-6 py-4 text-xs font-medium
                               uppercase tracking-wider
                               text-gray-500">
                  Email
                </th>

                <th className="px-6 py-4 text-xs font-medium
                               uppercase tracking-wider
                               text-gray-500">
                  Role
                </th>

                <th className="px-6 py-4 text-xs font-medium
                               uppercase tracking-wider
                               text-gray-500">
                  MFA
                </th>

              </tr>

            </thead>

            <tbody>

              {usersLoading ? (

                [...Array(5)].map((_, index) => (

                  <tr
                    key={index}
                    className="border-b border-gray-800"
                  >

                    <td className="px-6 py-5">
                      <div
                        className="h-5 w-32 bg-gray-800
                                   rounded animate-pulse"
                      />
                    </td>

                    <td className="px-6 py-5">
                      <div
                        className="h-5 w-48 bg-gray-800
                                   rounded animate-pulse"
                      />
                    </td>

                    <td className="px-6 py-5">
                      <div
                        className="h-6 w-20 bg-gray-800
                                   rounded animate-pulse"
                      />
                    </td>

                    <td className="px-6 py-5">
                      <div
                        className="h-6 w-20 bg-gray-800
                                   rounded animate-pulse"
                      />
                    </td>

                  </tr>

                ))

              ) : users.length === 0 ? (

                <tr>

                  <td
                    colSpan="4"
                    className="px-6 py-12 text-center
                               text-gray-500"
                  >
                    No users found.
                  </td>

                </tr>

              ) : (

                users.map((user) => (

                  <tr
                    key={user.id}
                    className="border-b border-gray-800
                               last:border-b-0
                               hover:bg-[#1A2333]/50
                               transition"
                  >

                    {/* USER */}

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        <div
                          className="w-9 h-9 rounded-full
                                     bg-[#1A2333]
                                     flex items-center
                                     justify-center"
                        >
                          <Users
                            size={17}
                            className="text-[#3E6BF0]"
                          />
                        </div>

                        <div>

                          <p className="text-sm font-medium text-gray-200">
                            {user.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            ID: {user.id}
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* EMAIL */}

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        <Mail
                          size={15}
                          className="text-gray-500"
                        />

                        <span className="text-sm text-gray-300">
                          {user.email}
                        </span>

                      </div>

                    </td>

                    {/* ROLE */}

                    <td className="px-6 py-4">

                      {user.role === "ADMIN" ? (

                        <span
                          className="inline-flex items-center gap-1.5
                                     rounded-full
                                     border border-blue-500/30
                                     bg-blue-500/10
                                     px-3 py-1
                                     text-xs font-medium
                                     text-blue-400"
                        >
                          <UserCog size={13} />
                          ADMIN
                        </span>

                      ) : (

                        <span
                          className="inline-flex items-center
                                     rounded-full
                                     border border-gray-600
                                     bg-gray-800
                                     px-3 py-1
                                     text-xs font-medium
                                     text-gray-300"
                        >
                          USER
                        </span>

                      )}

                    </td>

                    {/* MFA */}

                    <td className="px-6 py-4">

                      {user.mfaEnabled ? (

                        <span
                          className="inline-flex items-center gap-1.5
                                     rounded-full
                                     border border-green-500/30
                                     bg-green-500/10
                                     px-3 py-1
                                     text-xs font-medium
                                     text-green-400"
                        >
                          <ShieldCheck size={13} />
                          Enabled
                        </span>

                      ) : (

                        <span
                          className="inline-flex items-center gap-1.5
                                     rounded-full
                                     border border-gray-600
                                     bg-gray-800
                                     px-3 py-1
                                     text-xs font-medium
                                     text-gray-400"
                        >
                          <ShieldOff size={13} />
                          Disabled
                        </span>

                      )}

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;