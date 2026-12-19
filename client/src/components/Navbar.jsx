import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ChangePasswordModal from "./ChangePasswordModal.jsx";

const ICONS = {
  overview: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
    </svg>
  ),
  myaccess: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  ),
  request: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  ),
  approvals: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  granted: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  tools: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h6v6H4zM14 6h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
    </svg>
  ),
  people: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  offboarding: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  audit: (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  lock: (
    <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  logout: (
    <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
    </svg>
  ),
};

function SideLink({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `side-link${isActive ? " is-active" : ""}`}
    >
      <span className="side-icon">{icon}</span>
      <span className="nav-label">{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    await logout();
    toast("Signed out");
    navigate("/login");
  };

  return (
    <>
      <aside className="app-sidebar">
        {/* Brand */}
        <NavLink to="/" className="side-brand">
          <span aria-hidden="true" className="side-brand-mark">A</span>
          <span className="nav-label side-brand-text">AccessTrail</span>
        </NavLink>

        {/* Role-scoped navigation */}
        <nav aria-label="Main navigation" className="side-nav">
          <SideLink to="/" icon={ICONS.overview} label="Overview" end />
          <SideLink to="/my-access" icon={ICONS.myaccess} label="My access" />
          <SideLink to="/request" icon={ICONS.request} label="Request access" />

          {isOwnerOrAdmin && (
            <>
              <div className="side-divider" />
              <SideLink to="/approvals" icon={ICONS.approvals} label="To review" />
              <SideLink to="/granted" icon={ICONS.granted} label="Granted access" />
            </>
          )}

          <div className="side-divider" />
          <SideLink to="/tools" icon={ICONS.tools} label="Tools" />

          {isAdmin && (
            <>
              <SideLink to="/people" icon={ICONS.people} label="People" />
              <SideLink to="/offboarding" icon={ICONS.offboarding} label="Offboarding" />
            </>
          )}

          {isOwnerOrAdmin && <SideLink to="/audit" icon={ICONS.audit} label="Audit history" />}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="side-user">
            <span className="side-avatar">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </span>
            <div className="nav-label" style={{ minWidth: 0 }}>
              <p className="side-user-name">{user?.name}</p>
              <p className="side-user-role">{user?.role}</p>
            </div>
          </div>

          <button type="button" className="side-action" onClick={() => setShowPassword(true)}>
            <span className="side-icon">{ICONS.lock}</span>
            <span className="nav-label">Change password</span>
          </button>

          <button type="button" className="side-action side-action--danger" onClick={handleLogout}>
            <span className="side-icon">{ICONS.logout}</span>
            <span className="nav-label">Sign out</span>
          </button>
        </div>
      </aside>

      {showPassword && <ChangePasswordModal onClose={() => setShowPassword(false)} />}
    </>
  );
}
