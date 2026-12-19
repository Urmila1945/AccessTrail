import { useEffect, useState } from "react";
import { getPendingApprovals, approveRequest, rejectRequest, grantRequest } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";

export default function Approvals() {
  const { toast } = useToast();
  const [requests, setRequests] = useState(null);
  const [rejectModal, setRejectModal] = useState(null); // { id }
  const [reason, setReason] = useState("");

  const load = () => getPendingApprovals().then((r) => setRequests(r.data.data));
  useEffect(() => { load(); }, []);

  const handle = async (action, id, extra) => {
    try {
      if (action === "approve") await approveRequest(id);
      if (action === "reject") await rejectRequest(id, { rejectionReason: extra });
      if (action === "grant") await grantRequest(id);
      toast(`Request ${action}ed`);
      load();
    } catch (err) {
      toast(err.response?.data?.message || "Action failed", "error");
    }
  };

  if (!requests) return <Loader />;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Approvals Inbox</h1>
      <p className="mt-1 text-sm text-slate-500">{requests.length} pending</p>

      {requests.length === 0 ? (
        <EmptyState message="No pending requests — you're all caught up." />
      ) : (
        <div className="mt-6 flex flex-col gap-3">
          {requests.map((r) => (
            <div key={r._id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{r.tool?.name}</p>
                  <p className="text-xs text-slate-400">
                    {r.requester?.name} · {r.requester?.department}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">{r.reason}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Until {new Date(r.endDate).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-4 flex gap-2">
                {r.status === "requested" && (
                  <>
                    <button
                      onClick={() => handle("approve", r._id)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >Approve</button>
                    <button
                      onClick={() => { setRejectModal({ id: r._id }); setReason(""); }}
                      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >Reject</button>
                  </>
                )}
                {r.status === "approved" && (
                  <button
                    onClick={() => handle("grant", r._id)}
                    className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                  >Mark Granted</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-semibold text-slate-900">Rejection Reason</h2>
            <textarea
              rows={3} value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="Explain why this request is being rejected…"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setRejectModal(null)} className="text-sm text-slate-500 hover:text-slate-700">Cancel</button>
              <button
                onClick={async () => {
                  if (!reason.trim()) return toast("Reason required", "error");
                  await handle("reject", rejectModal.id, reason);
                  setRejectModal(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >Confirm Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
