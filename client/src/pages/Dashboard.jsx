import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardSummary } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/Loader.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";

function MetricRow({ label, count, detail, tone = "default", onClick }) {
  const colorMap = {
    default: "var(--color-text-primary)",
    teal: "var(--color-accent)",
    amber: "var(--color-amber)",
    red: "var(--color-red)",
  };
  return (
    <tr
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <td style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>
        {label}
      </td>
      <td
        className="tabular"
        style={{
          fontSize: 20,
          fontWeight: 600,
          color: colorMap[tone] || colorMap.default,
          width: 100,
        }}
      >
        {count ?? 0}
      </td>
      <td style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
        {detail}
      </td>
    </tr>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboardSummary().then((r) => setData(r.data.data));
  }, []);

  if (!data) return <Loader />;

  const statusCount = (s) => data.statuses?.find((x) => x._id === s)?.count ?? 0;

  const links = {
    employee: [
      { label: "Request access", to: "/request", desc: "Ask a tool owner for time-boxed access." },
      { label: "My access", to: "/my-access", desc: "Check request statuses and lease bars." },
      { label: "Tools", to: "/tools", desc: "See available tools and their owners." },
    ],
    owner: [
      { label: "To review", to: "/approvals", desc: "Approve, reject, or grant pending requests." },
      { label: "Granted access", to: "/granted", desc: "Full list with lease bars, renew, and revoke." },
      { label: "Request access", to: "/request", desc: "Request access to a tool owned by someone else." },
      { label: "Audit history", to: "/audit", desc: "History scoped to the tools you own." },
    ],
    admin: [
      { label: "Granted access", to: "/granted", desc: "All active access across the company." },
      { label: "People", to: "/people", desc: "Add users and update roles." },
      { label: "Offboarding", to: "/offboarding", desc: "Start or close offboarding checklists." },
      { label: "Audit history", to: "/audit", desc: "Full append-only activity record." },
    ],
  };

  return (
    <div className="page-container">
      <PageHeader
        title={`Overview`}
        subtitle={`Signed in as ${user?.name} (${user?.role}). Click any row below to act on it.`}
      />

      {/* Actionable summary table (flat rules, no glowing card grid) */}
      <Card style={{ marginBottom: 28 }}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Count</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              {user?.role === "employee" && (
                <>
                  <MetricRow
                    label="Active access"
                    count={statusCount("granted")}
                    detail="View your active leases and end dates."
                    tone="teal"
                    onClick={() => navigate("/my-access")}
                  />
                  <MetricRow
                    label="Requests waiting"
                    count={statusCount("requested")}
                    detail="Waiting on the tool owner to decide."
                    onClick={() => navigate("/my-access")}
                  />
                  <MetricRow
                    label="Expiring in 7 days"
                    count={data.expiringSoon}
                    detail="Ask the owner to renew if you still need it."
                    tone={data.expiringSoon > 0 ? "amber" : "default"}
                    onClick={() => navigate("/my-access")}
                  />
                  <MetricRow
                    label="Overdue"
                    count={data.overdue}
                    detail="Past end date; owner should renew or revoke."
                    tone={data.overdue > 0 ? "red" : "default"}
                    onClick={() => navigate("/my-access")}
                  />
                </>
              )}

              {user?.role === "owner" && (
                <>
                  <MetricRow
                    label="Requests waiting"
                    count={(data.pendingApprovals ?? 0) + (data.waitingGrant ?? 0)}
                    detail={`${data.pendingApprovals ?? 0} to approve, ${data.waitingGrant ?? 0} approved and waiting to be granted.`}
                    tone="teal"
                    onClick={() => navigate("/approvals")}
                  />
                  <MetricRow
                    label="Granted on my tools"
                    count={data.grantedCount}
                    detail="Review everyone who currently holds access."
                    onClick={() => navigate("/granted")}
                  />
                  <MetricRow
                    label="Expiring in 7 days"
                    count={data.expiringSoon}
                    detail="Renew or revoke before the lease runs out."
                    tone={data.expiringSoon > 0 ? "amber" : "default"}
                    onClick={() => navigate("/granted?filter=expiring")}
                  />
                  <MetricRow
                    label="Overdue"
                    count={data.overdue}
                    detail="Past end date — revoke or renew now."
                    tone={data.overdue > 0 ? "red" : "default"}
                    onClick={() => navigate("/granted?filter=overdue")}
                  />
                </>
              )}

              {user?.role === "admin" && (
                <>
                  <MetricRow
                    label="Requests waiting"
                    count={statusCount("requested")}
                    detail="Requests awaiting decision from tool owners."
                    tone="teal"
                    onClick={() => navigate("/approvals")}
                  />
                  <MetricRow
                    label="Expiring in 7 days"
                    count={data.expiringSoon}
                    detail="Active access ending within the next 7 days."
                    tone={data.expiringSoon > 0 ? "amber" : "default"}
                    onClick={() => navigate("/granted?filter=expiring")}
                  />
                  <MetricRow
                    label="Overdue"
                    count={data.overdue}
                    detail="Active access past its end date."
                    tone={data.overdue > 0 ? "red" : "default"}
                    onClick={() => navigate("/granted?filter=overdue")}
                  />
                  <MetricRow
                    label="Open offboardings"
                    count={data.openOffboardings ?? 0}
                    detail="Cannot close until every access is revoked."
                    tone={data.openOffboardings > 0 ? "amber" : "default"}
                    onClick={() => navigate("/offboarding")}
                  />
                </>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div
        className="dashboard-cols"
        style={{
          display: "grid",
          gridTemplateColumns: user?.role === "admin" && data.recentAudit?.length > 0 ? "minmax(0, 1fr) minmax(0, 1.5fr)" : "1fr",
          gap: 24,
          alignItems: "start",
        }}
      >
        <section>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 10px" }}>
            Shortcuts
          </h2>
          <Card>
            <div className="table-scroll">
              <table>
                <tbody>
                  {(links[user?.role] || []).map((l) => (
                    <tr key={l.to} onClick={() => navigate(l.to)} style={{ cursor: "pointer" }}>
                      <td style={{ fontSize: 13.5, fontWeight: 500, color: "var(--color-accent)", width: 150, whiteSpace: "nowrap" }}>
                        {l.label}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        {l.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {user?.role === "admin" && data.recentAudit?.length > 0 && (
          <section>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
                Recent audit events
              </h2>
              <button
                type="button"
                onClick={() => navigate("/audit")}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-accent)",
                  fontSize: 12.5,
                  fontWeight: 500,
                  padding: 0,
                }}
              >
                View all
              </button>
            </div>
            <Card>
              <div className="table-scroll">
                <table>
                  <tbody>
                    {data.recentAudit.map((log) => (
                      <tr key={log._id}>
                        <td style={{ fontSize: 13, color: "var(--color-text-primary)" }}>
                          {log.message || `${log.actorName} ${log.action.replace(/_/g, " ")}`}
                        </td>
                        <td className="tabular" style={{ fontSize: 12, color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>
                          {new Date(log.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}
