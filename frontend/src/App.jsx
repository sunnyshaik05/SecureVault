
import { Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "./pages/LandingPage";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Vault from "./pages/Vault";
import Trash from "./pages/Trash";
import CredentialDetailsPage from "./pages/CredentialDetailsPage";
import EditCredentialPage from "./pages/EditCredentialPage";
import Sharing from "./pages/Sharing";
import Security from "./pages/Security";
import AuditLogs from "./pages/AuditLogs";
import ReportsPage from "./pages/ReportsPage";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import MfaVerification from "./pages/MfaVerification";

import AdminDashboard from "./pages/AdminDashboard";
import AdminRoute from "./components/auth/AdminRoute";

import MainLayout from "./components/layout/MainLayout";

// =========================================================
// APP
// =========================================================

function App() {
  return (
    <Routes>

      {/* =====================================================
          LANDING PAGE
      ===================================================== */}

      <Route
        path="/"
        element={<LandingPage />}
      />

      {/* =====================================================
          AUTH
      ===================================================== */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* =====================================================
          DASHBOARD
      ===================================================== */}

      <Route
        path="/dashboard"
        element={
          <MainLayout>
            <Dashboard />
          </MainLayout>
        }
      />

      {/* =====================================================
          ADMIN DASHBOARD
          ADMIN ONLY
      ===================================================== */}

      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminDashboard />
            </MainLayout>
          </AdminRoute>
        }
      />

      {/* =====================================================
          VAULT
      ===================================================== */}

      <Route
        path="/vault"
        element={
          <MainLayout>
            <Vault />
          </MainLayout>
        }
      />

      {/* =====================================================
          CREDENTIAL DETAILS
      ===================================================== */}

      <Route
        path="/vault/:id"
        element={
          <MainLayout>
            <CredentialDetailsPage />
          </MainLayout>
        }
      />

      {/* =====================================================
          EDIT CREDENTIAL
      ===================================================== */}

      <Route
        path="/vault/:id/edit"
        element={
          <MainLayout>
            <EditCredentialPage />
          </MainLayout>
        }
      />

      {/* =====================================================
          TRASH
      ===================================================== */}

      <Route
        path="/trash"
        element={
          <MainLayout>
            <Trash />
          </MainLayout>
        }
      />

      {/* =====================================================
          SHARING
      ===================================================== */}

      <Route
        path="/sharing"
        element={
          <MainLayout>
            <Sharing />
          </MainLayout>
        }
      />

      {/* =====================================================
          SECURITY
      ===================================================== */}

      <Route
        path="/security"
        element={
          <MainLayout>
            <Security />
          </MainLayout>
        }
      />

      {/* =====================================================
          AUDIT LOGS
      ===================================================== */}

      <Route
        path="/audit-logs"
        element={
          <MainLayout>
            <AuditLogs />
          </MainLayout>
        }
      />

      {/* =====================================================
          REPORTS
      ===================================================== */}

      <Route
        path="/reports"
        element={
          <MainLayout>
            <ReportsPage />
          </MainLayout>
        }
      />

      {/* =====================================================
          SETTINGS
      ===================================================== */}

      <Route
        path="/settings"
        element={
          <MainLayout>
            <Settings />
          </MainLayout>
        }
      />

      {/* =====================================================
          PROFILE
      ===================================================== */}

      <Route
        path="/profile"
        element={
          <MainLayout>
            <Profile />
          </MainLayout>
        }
      />

      {/* =====================================================
          CHANGE PASSWORD
      ===================================================== */}

      <Route
        path="/change-password"
        element={
          <MainLayout>
            <ChangePassword />
          </MainLayout>
        }
      />

      {/* =====================================================
          MFA VERIFICATION
      ===================================================== */}

      <Route
        path="/mfa-verification"
        element={<MfaVerification />}
      />

      {/* =====================================================
          DEFAULT
      ===================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;
