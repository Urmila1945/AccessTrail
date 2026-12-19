import { useEffect, useState } from "react";
import { getExpiring, getOverdue, renewRequest, revokeRequest } from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import LeaseBar from "../components/LeaseBar.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

/* Inline renew modal */
function RenewModal({ currentEnd, onConfirm, onCancel }) {
  const [date, setDate] = useState("");
  const min = new Date(currentEnd);
  min.setDate(min.getDate() + 1);
  const minStr = min.toISOString().split("T")[0];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(36, 22, 69, 0.36)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div style={{
        width: "100%", maxWidth: 380, borderRadius: 16,
        background: "#fff", padding: "28px",
        border: "1px solid rgba(167,139,250,0.2)",
        boxShadow: "0 8px 40px rgba(30,27,75,0.2)",
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#1e1b4b", marginBottom: 6 }}>
          Renew access
        </h2>
        <p style={{ fontSize: 13, color: "#7c6fcd", marginBottom: 16 }}>
          New end date must be after the current end date
          ({new Date(currentEnd).toLocaleDateString()}).
        </p>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#4c1d95", display: "block", marginBottom: 6 }}>
          New end date
        </label>
        <input
          type="date" value={date} min={minStr}
          onChange={(e) => setDate(e.target.value)}
          style={{
            width: "100%", padding: "10px 12px", borderRadius: 8,
            border: "1px solid rgba(167,139,250,0.3)",
            fontSize: 13, color: "#1e1b4b", fontFamily: "inherit",
            outline: "none", boxSizing: "border-box",
          }}
          onFocus={e => e.target.style.borderColor = "#8b5cf6"}
          onBlur={e => e.target.style.borderColor = "rgba(167,139,250,0.3)"}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
          <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
          <Btn variant="primary" onClick={() => date && onConfirm(date)}>Confirm renewal</Btn>
        </div>
      </div>
    </div>
  );
}

function Section({ title, rows, onRevoke, onRenew, accentColor }) {
  if (rows.length === 0) return null;
  return (
    <div style={{ marginBottom: 32 }}>
      <p style={{
        fontSize: 11, fontWeight: 600, color: accentColor,
        textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10,
      }}>
        {title} · {rows.length}
      </p>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(167,139,250,0.15)" }}>
              {["Employee", "Tool", "End date", "Lease", "Actions"].map((h) => (
                <th key={h} style={{
                  padding: "10px 16px", textAlign: "left",
                  fontSize: 11, fontWeight: 600, color: "#7c6fcd",
                  background: "rgba(245,243,255,0.6)",
                  textTransform: "uppercase", letterSpacing: "0.05em",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r._id} style={{
                borderBottom: i < rows.length - 1
                  ? "1px solid rgba(167,139,250,0.08)" : "none",
              }}>
                <td style={{ padding: "12px 16px" }}>
                  <p style={{ fontWeight: 600, color: "#1e1b4b", fontSize: 14 }}>
                    {r.requester?.name}
                  </p>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: "#4c1d95", fontWeight: 500 }}>
                  {r.tool?.name}
                </td>
                <td className="tabular" style={{
                  padding: "12px 16px", fontSize: 12.5, color: "#64518f",
                  whiteSpace: "nowrap",
                }}>
                  {new Date(r.endDate).toLocaleDateString()}
                </td>
                <td style={{ padding: "12px 16px", minWidth: 200 }}>
                  {r.grantedAt && (
                    <LeaseBar grantedAt={r.grantedAt} endDate={r.endDate} />
                  )}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn variant="amber" style={{ padding: "6px 12px", fontSize: 12 }}
                      onClick={() => onRenew(r)}>
                      Renew
                    </Btn>
                    <Btn variant="danger" style={{ padding: "6px 12px", fontSize: 12 }}
                      onClick={() => onRevoke(r._id)}>
                      Revoke access
                    </Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export default function Expiring() {
  const { toast } = useToast();
  const [expiring, setExpiring] = useState(null);
  const [overdue, setOverdue]   = useState(null);
  const [renewTarget, setRenewTarget] = useState(null); // { id, endDate }

  const load = () => {
    getExpiring(7).then((r) => setExpiring(r.data.data));
    getOverdue().then((r) => setOverdue(r.data.data));
  };
  useEffect(() => { load(); }, []);

  const handleRevoke = async (id) => {
    try { await revokeRequest(id); toast("Access revoked"); load(); }
    catch (err) { toast(err.response?.data?.error?.message || "Failed", "error"); }
  };

  const handleRenew = async (date) => {
    try {
      await renewRequest(renewTarget.id, { newEndDate: date });
      toast("Access renewed");
      setRenewTarget(null);
      load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Failed", "error");
    }
  };

  if (!expiring || !overdue) return <Loader />;

  const total = overdue.length + expiring.length;

  return (
    <div className="page-container" style={{ maxWidth: 1040, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Expiring & overdue access"
        subtitle={total === 0 ? "Everything looks good." : `${total} item${total !== 1 ? "s" : ""} need attention`}
      />

      {total === 0 && (
        <EmptyState message="No access is overdue or expiring in the next 7 days." />
      )}

      <Section
        title="Overdue"
        rows={overdue}
        accentColor="#dc2626"
        onRevoke={handleRevoke}
        onRenew={(r) => setRenewTarget({ id: r._id, endDate: r.endDate })}
      />
      <Section
        title="Expiring in 7 days"
        rows={expiring}
        accentColor="#d97706"
        onRevoke={handleRevoke}
        onRenew={(r) => setRenewTarget({ id: r._id, endDate: r.endDate })}
      />

      {renewTarget && (
        <RenewModal
          currentEnd={renewTarget.endDate}
          onConfirm={handleRenew}
          onCancel={() => setRenewTarget(null)}
        />
      )}
    </div>
  );
}
