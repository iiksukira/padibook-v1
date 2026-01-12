import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./context/AuthContext";
import Dashboard from "./components/Dashboard";
import SuperAdminDashboard from "./pages/SuperAdminPage";
import AdminDashboard from "./pages/AdminPage";
import ViewerDashboard from "./pages/ViewerPage";
import { useAuth } from "./context/useAuth";
import type { JSX } from "react/jsx-dev-runtime";
import { PreferenceProvider } from "./context/PreferenceContext";

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles: string[];
}) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role!)) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PreferenceProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin"
              element={
                <ProtectedRoute allowedRoles={["superadmin"]}>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/viewer"
              element={
                <ProtectedRoute
                  allowedRoles={["viewer", "admin", "superadmin"]}
                >
                  <ViewerDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </PreferenceProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
