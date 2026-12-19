import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const link = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? "text-indigo-400" : "text-slate-400 hover:text-slate-100"}`;

const ROLE_BADGE = {
  admin:    "bg-rose-500/15 text-rose-400 border-rose-500/30",
  owner:    "bg-violet-500/15 text-violet-400 border-violet-500/30",
  employee: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast("Logged out successfully");
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white text-xs">A</div>
          <span className="font-bold text-white tracking-tight">AccessTrail</span>
        </NavLink>

        <div className="flex items-center gap-5">
          <NavLink to="/" className={link} end>Dashboard</NavLink>
          <NavLink to="/tools" className={link}>Tools</NavLink>
          {user?.role === "employee" && <NavLink to="/request" className={link}>Request</NavLink>}
          {user?.role === "employee" && <NavLink to="/my-access" className={link}>My Access</NavLink>}
          {(user?.role === "owner" || user?.role === "admin") && <NavLink to="/approvals" className={link}>Approvals</NavLink>}
          {(user?.role === "owner" || user?.role === "admin") && <NavLink to="/expiring" className={link}>Expiring</NavLink>}
          {user?.role === "admin" && <NavLink to="/offboarding" className={link}>Offboarding</NavLink>}
          {user?.role === "admin" && <NavLink to="/audit" className={link}>Audit</NavLink>}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-xs font-semibold text-indigo-300">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="text-xs text-slate-300 hidden sm:block">{user?.name}</span>
            {user?.role && (
              <span className={`hidden sm:inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full border ${ROLE_BADGE[user.role]}`}>
                {user.role}
              </span>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
