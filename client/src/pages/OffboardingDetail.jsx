import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOffboardingById, revokeOffboardingItem, completeOffboarding } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function OffboardingDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [forceNote, setForceNote] = useState("");
  const [showForce, setShowForce] = useState(false);

  const load = () => getOffboardingById(id).then((r) => setData(r.data.data));
  useEffect(() => { load(); }, [id]);

  const revoke = async (accessId) => {
    try {
      await revokeOffboardingItem(id, accessId);
      toast("Item revoked");
      load();
    } catch (err) {
      toast(err.response?.data?.message || "Failed", "error");
    }
  };

  const complete = async (force = false) => {
    try {
      await completeOffboarding(id, force ? { note: forceNote } : {});
      toast("Offboarding completed");
      navigate("/offboarding");
    } catch (err) {
      toast(err.response?.data?.message || "Failed", "error");
    }
  };

  if (!data) return <Loader />;

  const { offboarding, activeAccesses } = data;
  const total = activeAccesses.length;
  const isOpen = offboarding.status === "open";

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <button onClick={() => navigate("/offboarding")} className="mb-4 text-xs text-slate-400 hover:text-slate-600">
        ← Back to Offboarding
      </button>
      <h1 className="text-xl font-semibold text-slate-900">
        Offboarding: {offboarding.employee?.name}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{offboarding.employee?.department}</p>

      {/* Progress bar */}
      {isOpen && (
        <div className="mt-5">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>{total} active access{total !== 1 ? "es" : ""} remaining</span>
            <span>{total === 0 ? "Ready to complete" : `${total} to revoke`}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-indigo-600 transition-all"
              style={{ width: total === 0 ? "100%" : "0%" }}
            />
          </div>
        </div>
      )}

      {/* Checklist */}
      <div className="mt-6">
        {total === 0 ? (
          <EmptyState message={`${offboarding.employee?.name.split(" ")[0]} has no active access — nothing to offboard.`} />
        ) : (
          <div className="flex flex-col gap-3">
            {activeAccesses.map((r) => (
              <div key={r._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4">
                <div>
                  <p className="font-medium text-slate-900">{r.tool?.name}</p>
                  <p className="text-xs capitalize text-slate-400">{r.tool?.category}</p>
                </div>
                {isOpen && (
                  <button
                    onClick={() => revoke(r._id)}
                    className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >Revoke</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complete / Force complete */}
      {isOpen && (
        <div className="mt-6 flex flex-col gap-3">
          {total === 0 ? (
            <button
              onClick={() => complete(false)}
              className="rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
            >Complete Offboarding</button>
          ) : (
            <>
              <button
                onClick={() => setShowForce(!showForce)}
                className="rounded-lg bg-slate-100 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200"
              >Force Complete (with note)</button>
              {showForce && (
                <div className="flex flex-col gap-2">
                  <textarea
                    rows={2} value={forceNote}
                    onChange={(e) => setForceNote(e.target.value)}
                    placeholder="Required: explain why force-completing…"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => complete(true)}
                    className="rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  >Confirm Force Complete</button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {!isOpen && (
        <div className="mt-6 rounded-xl bg-green-50 px-5 py-4 text-sm text-green-700">
          ✓ Offboarding completed on {new Date(offboarding.completedAt).toLocaleDateString()}
          {offboarding.note && <p className="mt-1 text-xs text-green-600">Note: {offboarding.note}</p>}
        </div>
      )}
    </div>
  );
}
