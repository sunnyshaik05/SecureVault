
import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  const token = localStorage.getItem("sv_token");

  // =========================================================
  // NO TOKEN → LOGIN
  // =========================================================

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    // =======================================================
    // DECODE JWT
    // =======================================================

    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    // =======================================================
    // GET ROLE
    // =======================================================

    const role = payload.role?.toUpperCase();

    // =======================================================
    // ONLY ADMIN ALLOWED
    // =======================================================

    if (role !== "ADMIN") {
      return <Navigate to="/dashboard" replace />;
    }

    // =======================================================
    // ADMIN → ALLOW ACCESS
    // =======================================================

    return children;

  } catch (error) {
    console.error("Invalid JWT:", error);

    // Invalid token → remove token
    localStorage.removeItem("sv_token");

    return <Navigate to="/login" replace />;
  }
}

export default AdminRoute;
