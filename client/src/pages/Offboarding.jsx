import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOffboardings, getUsers, startOffboarding } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LeavingBadge from "../components/LeavingBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

export default function Offboarding() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [offboardings, setOffboardings] = useState(null);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => {
    getOffboardings().then((r) => setOffboardings(r.data.data || []));
    getUsers().then((r) =>
      setUsers((r.data.data || []).filter((u) => u.status === "active" && u.role !== "admin"))
    );
  };

  useEffect(() => { load(); }, []);

  const start = async () => {
    if (!selected) return toast("Select a person to offboard first.", "error");
    setLoading(true);
    try {
      const r = await startOffboarding({ employeeId: selected });
      const newId = r?.data?.data?._id;
      toast("Offboarding started. Pending requests were auto-rejected.");
      if (newId) navigate(`/offboarding/${newId}`);
      else load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not start offboarding.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!offboardings) return <Loader />;

  const open = offboardings.filter((o) => o.status === "open");
  const closed = offboardings.filter((o) => o.status === "closed");

  return (
    <div className="page-container" style={{ maxWidth: 960, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Offboarding"
        subtitle="Start a checklist for a departing person. Closing stays locked until every live access is revoked."
      />

      {/* Start new offboarding */}
      <Card style={{ padding: "22px 24px", marginBottom: 28 }}>
        <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 10px" }}>
          Start offboarding
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <select
            aria-label="Select person to offboard"
            className="at-input"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            style={{ flex: "1 1 260px", padding: "10px 14px", fontSize: 13.5 }}
          >
            <option value="">Select person to offboard…</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} — {u.role}
              </option>
            ))}
          </select>
          <Btn variant="danger" disabled={loading || !selected} onClick={start}>
            {loading ? "Starting…" : "Start offboarding"}
          </Btn>
        </div>
        <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "8px 0 0" }}>
          People who still own tools cannot be offboarded until their tools are reassigned on the Tools page.
        </p>
      </Card>

      {/* Open offboardings */}
      {open.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-amber)", margin: "0 0 10px" }}>
            Open checklists ({open.length})
          </h2>
          <Card>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Started</th>
                    <th>Snapshot items</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {open.map((o) => (
                    <tr
                      key={o._id}
                      onClick={() => navigate(`/offboarding/${o._id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14 }}>
                        {o.employee?.name}
                        <LeavingBadge />
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                        {o.items?.length ?? 0}
                      </td>
                      <td>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: 3,
                            fontSize: 12,
                            fontWeight: 500,
                            background: "var(--color-amber-light)",
                            border: "1px solid var(--color-amber-border)",
                            color: "var(--color-amber)",
                          }}
                        >
                          Open
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Closed offboardings */}
      {closed.length > 0 && (
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-green)", margin: "0 0 10px" }}>
            Closed checklists ({closed.length})
          </h2>
          <Card>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Started</th>
                    <th>Closed</th>
                  </tr>
                </thead>
                <tbody>
                  {closed.map((o) => (
                    <tr
                      key={o._id}
                      onClick={() => navigate(`/offboarding/${o._id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14 }}>
                        {o.employee?.name}
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                        {o.closedAt ? new Date(o.closedAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {offboardings.length === 0 && (
        <EmptyState message="No offboardings yet. Select a person above to start a checklist." />
      )}
    </div>
  );
}
