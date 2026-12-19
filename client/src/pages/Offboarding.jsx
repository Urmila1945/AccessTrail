import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOffboardings, getUsers, startOffboarding } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function Offboarding() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [offboardings, setOffboardings] = useState(null);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => getOffboardings().then((r) => setOffboardings(r.data.data));

  useEffect(() => {
    load();
    getUsers().then((r) => setUsers(r.data.data.filter((u) => u.role === "employee" && u.isActive)));
  }, []);

  const start = async () => {
    if (!selected) return toast("Select an employee", "error");
    setLoading(true);
    try {
      const r = await startOffboarding({ employeeId: selected });
      toast("Offboarding started");
      navigate(`/offboarding/${r.data.data._id}`);
    } catch (err) {
      toast(err.response?.data?.message || "Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!offboardings) return <Loader />;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Offboarding</h1>

      <div className="mt-6 flex gap-3">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">Select employee to offboard…</option>
          {users.map((u) => <option key={u._id} value={u._id}>{u.name} — {u.department}</option>)}
        </select>
        <button
          onClick={start} disabled={loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Starting…" : "Start Offboarding"}
        </button>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">All Offboardings</h2>
        {offboardings.length === 0 ? (
          <EmptyState message="No offboardings yet." />
        ) : (
          <div className="flex flex-col gap-3">
            {offboardings.map((o) => (
              <div
                key={o._id}
                onClick={() => navigate(`/offboarding/${o._id}`)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 hover:shadow-md transition"
              >
                <div>
                  <p className="font-medium text-slate-900">{o.employee?.name}</p>
                  <p className="text-xs text-slate-400">{o.employee?.department}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${o.status === "open" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
