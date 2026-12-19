import { useEffect, useState } from "react";
import { getDashboardSummary } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatCard from "../components/StatCard.jsx";
import Loader from "../components/Loader.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboardSummary().then((r) => setData(r.data.data));
  }, []);

  if (!data) return <Loader />;

  const statusCount = (s) => data.statuses?.find((x) => x._id === s)?.count ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-300">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-xs text-slate-500">Here's what needs your attention today.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {user?.role === "employee" && (
          <>
            <StatCard label="Active Access" value={statusCount("granted")} color="green" />
            <StatCard label="Pending" value={statusCount("requested")} color="amber" />
            <StatCard label="Expiring Soon" value={data.expiringSoon} color="amber" />
            <StatCard label="Overdue" value={data.overdue} color="red" />
          </>
        )}
        {user?.role === "owner" && (
          <>
            <StatCard label="Pending Approvals" value={data.pendingApprovals} color="amber" />
            <StatCard label="Expiring Soon" value={data.expiringSoon} color="amber" />
            <StatCard label="Overdue" value={data.overdue} color="red" />
          </>
        )}
        {user?.role === "admin" && (
          <>
            <StatCard label="Granted" value={statusCount("granted")} color="green" />
            <StatCard label="Requested" value={statusCount("requested")} color="amber" />
            <StatCard label="Expiring Soon" value={data.expiringSoon} color="amber" />
            <StatCard label="Overdue" value={data.overdue} color="red" />
          </>
        )}
      </div>

      {user?.role === "admin" && data.recentAudit?.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-slate-300">Recent Activity</h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900 divide-y divide-slate-800">
            {data.recentAudit.map((log) => (
              <div key={log._id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <span className="text-sm font-medium text-slate-200">{log.actor?.name}</span>
                  <span className="ml-2 text-sm text-slate-500">{log.action.replace(/_/g, " ")}</span>
                </div>
                <span className="text-xs text-slate-600">
                  {new Date(log.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
