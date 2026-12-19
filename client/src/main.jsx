import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";

import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Navbar from "./components/Navbar.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Tools from "./pages/Tools.jsx";
import RequestAccess from "./pages/RequestAccess.jsx";
import Approvals from "./pages/Approvals.jsx";
import MyAccess from "./pages/MyAccess.jsx";
import Expiring from "./pages/Expiring.jsx";
import Offboarding from "./pages/Offboarding.jsx";
import OffboardingDetail from "./pages/OffboardingDetail.jsx";
import Audit from "./pages/Audit.jsx";

function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Navbar />
      <main className="flex-1 ml-[68px] min-h-screen overflow-y-auto">
        {children}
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

            {/* Protected */}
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
              <ProtectedRoute roles={["employee"]}>
                <Layout><RequestAccess /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/my-access" element={
              <ProtectedRoute roles={["employee"]}>
                <Layout><MyAccess /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/approvals" element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <Layout><Approvals /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/expiring" element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <Layout><Expiring /></Layout>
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
            <Route path="/audit" element={
              <ProtectedRoute roles={["admin"]}>
                <Layout><Audit /></Layout>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
