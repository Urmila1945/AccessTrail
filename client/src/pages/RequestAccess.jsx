import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTools, createRequest } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";

const defaultEnd = () => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0];
};

export default function RequestAccess() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [tools, setTools] = useState([]);
  const [form, setForm] = useState({ toolId: "", reason: "", endDate: defaultEnd() });
  const [loading, setLoading] = useState(false);

  useEffect(() => { getTools().then((r) => setTools(r.data.data)); }, []);

  const selectedTool = tools.find((t) => t._id === form.toolId);

  const submit = async (e) => {
    e.preventDefault();
    if (form.reason.length < 20) return toast("Reason must be at least 20 characters", "error");
    if (new Date(form.endDate) <= new Date()) return toast("End date must be in the future", "error");
    setLoading(true);
    try {
      await createRequest({ ...form, startDate: new Date().toISOString() });
      toast("Access request submitted!");
      navigate("/my-access");
    } catch (err) {
      toast(err.response?.data?.message || "Failed to submit", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Request Access</h1>
      <p className="mt-1 text-sm text-slate-500">Fill in the details below to request tool access.</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Tool</label>
          <select
            required value={form.toolId}
            onChange={(e) => setForm({ ...form, toolId: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">Select a tool…</option>
            {tools.map((t) => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>
          {selectedTool && (
            <p className="mt-1 text-xs text-slate-400">Owner: {selectedTool.ownerUser?.name}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Reason <span className="text-slate-400">(min 20 chars)</span>
          </label>
          <textarea
            required rows={4}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="Explain why you need access to this tool…"
          />
          <p className={`mt-1 text-xs ${form.reason.length < 20 ? "text-amber-500" : "text-green-600"}`}>
            {form.reason.length}/20 minimum characters
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Access Until</label>
          <input
            type="date" required
            value={form.endDate}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit" disabled={loading}
          className="rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Submitting…" : "Submit Request"}
        </button>
      </form>
    </div>
  );
}
