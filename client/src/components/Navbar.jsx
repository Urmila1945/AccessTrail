import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const ROLE_BADGE = {
  admin:    "bg-rose-500/15 text-rose-400 border-rose-500/30",
  owner:    "bg-violet-500/15 text-violet-400 border-violet-500/30",
  employee: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

const ICONS = {
  dashboard: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  tools: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  request: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  ),
  myaccess: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  ),
  approvals: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  expiring: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  offboarding: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  audit: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  logout: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
};

function SideLink({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 relative
        ${isActive
          ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 shadow-sm shadow-indigo-500/10"
          : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 border border-transparent"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-400 rounded-full" />}
          <span className={`flex-shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`}>
            {icon}
          </span>
          <span className="text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300
            w-0 opacity-0 group-hover:w-32 group-hover:opacity-100">
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast("Logged out successfully");
    navigate("/login");
  };

  return (
    <aside className="group fixed left-0 top-0 h-screen z-50 flex flex-col
      w-[68px] hover:w-60 transition-all duration-300 ease-in-out
      bg-slate-900 border-r border-slate-800/80
      shadow-xl shadow-black/20">

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800/80">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white text-sm flex-shrink-0 shadow-lg shadow-indigo-500/30">
          A
        </div>
        <span className="font-bold text-white tracking-tight whitespace-nowrap overflow-hidden
          w-0 opacity-0 group-hover:w-32 group-hover:opacity-100 transition-all duration-300">
          AccessTrail
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 flex flex-col gap-1 px-2 py-4 overflow-hidden">
        <SideLink to="/" icon={ICONS.dashboard} label="Dashboard" end />
        <SideLink to="/tools" icon={ICONS.tools} label="Tools" />
        {user?.role === "employee" && <SideLink to="/request" icon={ICONS.request} label="Request" />}
        {user?.role === "employee" && <SideLink to="/my-access" icon={ICONS.myaccess} label="My Access" />}
        {(user?.role === "owner" || user?.role === "admin") && <SideLink to="/approvals" icon={ICONS.approvals} label="Approvals" />}
        {(user?.role === "owner" || user?.role === "admin") && <SideLink to="/expiring" icon={ICONS.expiring} label="Expiring" />}
        {user?.role === "admin" && <SideLink to="/offboarding" icon={ICONS.offboarding} label="Offboarding" />}
        {user?.role === "admin" && <SideLink to="/audit" icon={ICONS.audit} label="Audit" />}
      </nav>

      {/* User + Logout */}
      <div className="px-2 py-4 border-t border-slate-800/80 flex flex-col gap-2">
        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/40 to-violet-500/40 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden w-0 opacity-0 group-hover:w-36 group-hover:opacity-100 transition-all duration-300">
            <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
            {user?.role && (
              <span className={`inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded-full border mt-0.5 ${ROLE_BADGE[user.role]}`}>
                {user.role}
              </span>
            )}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 border border-transparent hover:border-rose-500/20 transition-all duration-150 w-full"
        >
          {ICONS.logout}
          <span className="text-sm font-medium whitespace-nowrap overflow-hidden
            w-0 opacity-0 group-hover:w-32 group-hover:opacity-100 transition-all duration-300">
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
}
