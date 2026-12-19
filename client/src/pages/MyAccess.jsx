import { useEffect, useState } from "react";
import { getMyRequests } from "../api/endpoints.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";

const daysLeft = (endDate) => {
  const diff = new Date(endDate) - new Date();
  return Math.ceil(diff / 86_400_000);
};

export default function MyAccess() {
  const [requests, setRequests] = useState(null);

  useEffect(() => { getMyRequests().then((r) => setRequests(r.data.data)); }, []);

  if (!requests) return <Loader />;

  const grouped = requests.reduce((acc, r) => {
    const key = r.status;
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  const ORDER = ["granted", "approved", "requested", "rejected", "revoked"];

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">My Access</h1>
      {requests.length === 0 ? (
        <EmptyState message="You haven't requested any access yet." />
      ) : (
        ORDER.filter((s) => grouped[s]).map((status) => (
          <div key={status} className="mt-6">
            <h2 className="mb-3 text-sm font-semibold capitalize text-slate-600">{status}</h2>
            <div className="flex flex-col gap-3">
              {grouped[status].map((r) => {
                const overdue = r.status === "granted" && new Date(r.endDate) < new Date();
                const days = r.endDate ? daysLeft(r.endDate) : null;
                return (
                  <div key={r._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4">
                    <div>
                      <p className="font-medium text-slate-900">{r.tool?.name}</p>
                      <p className="text-xs capitalize text-slate-400">{r.tool?.category}</p>
                      {r.rejectionReason && (
                        <p className="mt-1 text-xs text-red-500">{r.rejectionReason}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {r.status === "granted" && days !== null && (
                        <span className={`text-xs font-medium ${overdue ? "text-red-600" : days <= 7 ? "text-amber-600" : "text-green-600"}`}>
                          {overdue ? `${Math.abs(days)}d overdue` : `${days}d left`}
                        </span>
                      )}
                      <StatusBadge status={r.status} isOverdue={overdue} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
