import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./global.css";

import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Navbar from "./components/Navbar.jsx";
import StarField from "./components/StarField.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Tools from "./pages/Tools.jsx";
import People from "./pages/People.jsx";
import RequestAccess from "./pages/RequestAccess.jsx";
import Approvals from "./pages/Approvals.jsx";
import GrantedAccess from "./pages/GrantedAccess.jsx";
import MyAccess from "./pages/MyAccess.jsx";
import Offboarding from "./pages/Offboarding.jsx";
import OffboardingDetail from "./pages/OffboardingDetail.jsx";
import Audit from "./pages/Audit.jsx";

function Layout({ children }) {
  return (
    <div className="app-shell">
      <div className="app-backdrop" aria-hidden="true">
        <StarField variant="workspace" density={0.78} fixed={true} showLines={false} showMeteors={true} />
      </div>
      <Navbar />
      <main className="app-main">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* All authenticated roles */}
            <Route path="/" element={
              <ProtectedRoute fallback="/landing">
                <Layout><Dashboard /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/tools" element={
              <ProtectedRoute>
                <Layout><Tools /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/request" element={
              <ProtectedRoute>
                <Layout><RequestAccess /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/my-access" element={
              <ProtectedRoute>
                <Layout><MyAccess /></Layout>
              </ProtectedRoute>
            } />

            {/* Owner + Admin */}
            <Route path="/approvals" element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <Layout><Approvals /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/granted" element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <Layout><GrantedAccess /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/expiring" element={<Navigate to="/granted?filter=expiring" replace />} />
            <Route path="/audit" element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <Layout><Audit /></Layout>
              </ProtectedRoute>
            } />

            {/* Admin only */}
            <Route path="/people" element={
              <ProtectedRoute roles={["admin"]}>
                <Layout><People /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/offboarding" element={
              <ProtectedRoute roles={["admin"]}>
                <Layout><Offboarding /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/offboarding/:id" element={
              <ProtectedRoute roles={["admin"]}>
                <Layout><OffboardingDetail /></Layout>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
