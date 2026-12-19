import { useEffect, useState } from "react";
import { getExpiring, getOverdue, renewRequest, revokeRequest } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";

export default function Expiring() {
  const { toast } = useToast();
  const [expiring, setExpiring] = useState(null);
  const [overdue, setOverdue] = useState(null);
  const [renewModal, setRenewModal] = useState(null);
  const [newDate, setNewDate] = useState("");

  const load = () => {
    getExpiring(7).then((r) => setExpiring(r.data.data));
    getOverdue().then((r) => setOverdue(r.data.data));
  };
  useEffect(() => { load(); }, []);

  const handleRevoke = async (id) => {
    try {
      await revokeRequest(id);
      toast("Access revoked");
      load();
    } catch (err) {
      toast(err.response?.data?.message || "Failed", "error");
    }
  };

  const handleRenew = async () => {
    if (!newDate) return toast("Pick a date", "error");
    try {
      await renewRequest(renewModal, { newEndDate: newDate });
      toast("Access renewed");
      setRenewModal(null);
      load();
    } catch (err) {
      toast(err.response?.data?.message || "Failed", "error");
    }
  };

  if (!expiring || !overdue) return <Loader />;

  const Row = ({ r }) => (
    <tr className="border-t border-slate-100 hover:bg-slate-50">
      <td className="px-4 py-3 text-sm font-medium text-slate-900">{r.requester?.name}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{r.tool?.name}</td>
      <td className="px-4 py-3 text-sm text-slate-500">{new Date(r.endDate).toLocaleDateString()}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => { setRenewModal(r._id); setNewDate(""); }}
            className="rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-100"
          >Renew</button>
          <button
            onClick={() => handleRevoke(r._id)}
            className="rounded bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
          >Revoke</button>
        </div>
      </td>
    </tr>
  );

  const Table = ({ rows, title, empty }) => (
    <div className="mt-8">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{title}</h2>
      {rows.length === 0 ? <EmptyState message={empty} /> : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Tool</th>
                <th className="px-4 py-3">End Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>{rows.map((r) => <Row key={r._id} r={r} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Expiring & Overdue Access</h1>
      <Table rows={overdue} title="Overdue" empty="No overdue access — great!" />
      <Table rows={expiring} title="Expiring in 7 days" empty="Nothing expiring soon." />

      {renewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-semibold text-slate-900">Renew Access</h2>
            <input
              type="date" value={newDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setNewDate(e.target.value)}
              className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setRenewModal(null)} className="text-sm text-slate-500">Cancel</button>
              <button onClick={handleRenew} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                Confirm Renew
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
