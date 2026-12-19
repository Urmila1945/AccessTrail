import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTools, createRequest } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

const todayIso = () => new Date().toISOString().split("T")[0];
const offsetIso = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split("T")[0];
};

export default function RequestAccess() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tools, setTools] = useState([]);
  const [form, setForm] = useState({ tool: "", reason: "", endDate: offsetIso(30) });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getTools()
      .then((r) => setTools(r.data.data || []))
      .catch(() => setError("Could not load tools. Refresh and try again."));
  }, []);

  const isOffboarding = user?.status === "offboarding";
  const selectedTool = tools.find((t) => t?._id === form.tool);
  const selectedOwnerId = selectedTool?.owner?._id || selectedTool?.owner;
  const isOwnTool =
    Boolean(selectedOwnerId && user?._id) && String(selectedOwnerId) === String(user._id);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (isOffboarding) {
      return setError("You cannot request new access while your offboarding is in progress.");
    }
    if (!form.tool) {
      return setError("Select a tool before submitting.");
    }
    if (isOwnTool) {
      return setError("You own this tool and cannot request access to it.");
    }
    if (form.reason.trim().length < 10) {
      return setError("Reason must be at least 10 characters so the tool owner can review it.");
    }
    setLoading(true);
    try {
      await createRequest({
        tool: form.tool,
        reason: form.reason.trim(),
        endDate: form.endDate,
      });
      toast("Access request submitted.");
      navigate("/my-access");
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        "Could not submit your request. Check the fields and try again.";
      setError(msg);
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 620, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Request access"
        subtitle="Explain why you need the tool and choose an end date (today through 365 days ahead)."
      />

      {isOffboarding && (
        <div
          role="alert"
          style={{
            marginBottom: 18,
            padding: "13px 16px",
            borderRadius: 12,
            background: "var(--color-red-light)",
            border: "1px solid var(--color-red-border)",
            color: "var(--color-red)",
            fontSize: 13.5,
          }}
        >
          Your account is currently being offboarded, so new access requests are blocked.
        </div>
      )}

      <Card style={{ padding: "28px" }}>
        {error && (
          <div
            role="alert"
            style={{
              marginBottom: 18,
              padding: "11px 14px",
              borderRadius: 10,
              background: "var(--color-red-light)",
              border: "1px solid var(--color-red-border)",
              color: "var(--color-red)",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label htmlFor="req-tool" className="at-label">Tool</label>
            <select
              id="req-tool"
              className="at-input"
              required
              disabled={isOffboarding}
              value={form.tool}
              onChange={(e) => setForm({ ...form, tool: e.target.value })}
            >
              <option value="">Select a tool…</option>
              {tools.map((t) => {
                const ownerId = t?.owner?._id || t?.owner;
                const owned = Boolean(ownerId && user?._id) && String(ownerId) === String(user._id);
                return (
                  <option key={t._id} value={t._id} disabled={owned}>
                    {t.name}{owned ? " (you own this tool)" : ""}
                  </option>
                );
              })}
            </select>
            {selectedTool && (
              <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--color-text-muted)" }}>
                Reviewed by:{" "}
                <strong style={{ color: "var(--color-text-primary)" }}>{selectedTool.owner?.name || "Tool owner"}</strong>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="req-reason" className="at-label">
              Reason <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>(minimum 10 characters)</span>
            </label>
            <textarea
              id="req-reason"
              className="at-input"
              required
              rows={4}
              disabled={isOffboarding}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Explain what project or task requires this tool and how you will use it"
              style={{ resize: "vertical" }}
            />
            <p
              className="tabular"
              style={{
                margin: "5px 0 0",
                fontSize: 12,
                color: form.reason.trim().length < 10 ? "var(--color-amber)" : "var(--color-green)",
              }}
            >
              {form.reason.trim().length} / 10 minimum characters
            </p>
          </div>

          <div>
            <label htmlFor="req-end" className="at-label">
              Access until <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>(UTC date, max 365 days ahead)</span>
            </label>
            <input
              id="req-end"
              className="at-input"
              type="date"
              required
              disabled={isOffboarding}
              value={form.endDate}
              min={todayIso()}
              max={offsetIso(365)}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => navigate("/my-access")}>
              Cancel
            </Btn>
            <Btn type="submit" disabled={loading || isOffboarding || isOwnTool}>
              {loading ? "Submitting…" : "Submit request"}
            </Btn>
          </div>
        </form>
      </Card>
    </div>
  );
}
