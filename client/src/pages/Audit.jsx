import { useEffect, useState } from "react";
import { getAuditLogs } from "../api/endpoints.js";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";

const ACTIONS = [
  "", "user_created", "tool_created", "request_created", "approved", "rejected",
  "granted", "revoked", "renewed", "offboarding_started", "item_revoked",
  "offboarding_completed", "force_completed",
];

export default function Audit() {
  const [logs, setLogs] = useState(null);
  const [meta, setMeta] = useState({});
  const [filters, setFilters] = useState({ action: "", from: "", to: "", page: 1 });

  useEffect(() => {
    setLogs(null);
    getAuditLogs({ ...filters, limit: 20 }).then((r) => {
      setLogs(r.data.data);
      setMeta(r.data.meta);
    });
  }, [filters]);

  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 }));

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Audit Log</h1>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={filters.action}
          onChange={(e) => set("action", e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          {ACTIONS.map((a) => <option key={a} value={a}>{a || "All actions"}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={(e) => set("from", e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <input type="date" value={filters.to} onChange={(e) => set("to", e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <button onClick={() => setFilters({ action: "", from: "", to: "", page: 1 })}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-500 hover:bg-slate-200">
          Clear
        </button>
      </div>

      {!logs ? <Loader /> : logs.length === 0 ? <EmptyState message="No audit entries match your filters." /> : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{log.actor?.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{log.action.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{log.targetType}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>{meta.total} total entries</span>
            <div className="flex gap-2">
              <button
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-40"
              >← Prev</button>
              <span className="px-2 py-1.5 text-xs">Page {meta.page} of {meta.pages}</span>
              <button
                disabled={filters.page >= meta.pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-40"
              >Next →</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
