import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyRequests } from "../api/endpoints.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import LeaseBar from "../components/LeaseBar.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

const STATUS_OPTIONS = ["all", "granted", "approved", "requested", "rejected", "revoked"];

export default function MyAccess() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    getMyRequests().then((r) => setRequests(r.data.data || []));
  }, []);

  const filtered = useMemo(() => {
    if (!requests) return [];
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (q) {
        const toolName = (r.tool?.name || "").toLowerCase();
        const reason = (r.reason || "").toLowerCase();
        const owner = (r.tool?.owner?.name || "").toLowerCase();
        if (!toolName.includes(q) && !reason.includes(q) && !owner.includes(q)) return false;
      }
      return true;
    });
  }, [requests, search, statusFilter]);

  if (!requests) return <Loader />;

  return (
    <div className="page-container" style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="My access"
        subtitle={`${requests.length} total record${requests.length !== 1 ? "s" : ""} across tools you requested or hold.`}
        action={
          <Btn onClick={() => navigate("/request")}>Request access</Btn>
        }
      />

      {/* Search & status filter */}
      {requests.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <input
            type="search"
            className="at-input"
            placeholder="Search by tool, owner, or reason…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search my access"
            style={{ maxWidth: 320, padding: "9px 13px", fontSize: 13 }}
          />
          <select
            className="at-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            style={{ maxWidth: 180, padding: "9px 13px", fontSize: 13 }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All statuses" : s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          {(search || statusFilter !== "all") && (
            <Btn variant="ghost" style={{ fontSize: 12.5 }} onClick={() => { setSearch(""); setStatusFilter("all"); }}>
              Clear
            </Btn>
          )}
        </div>
      )}

      {requests.length === 0 ? (
        <EmptyState message="You have not requested any tool access yet. Click “Request access” above to ask a tool owner." />
      ) : filtered.length === 0 ? (
        <EmptyState message="No access records match your search or status filter. Clear filters to see all rows." />
      ) : (
        <Card>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Reason</th>
                  <th>Until</th>
                  <th>Status</th>
                  <th>Lease</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const overdue = r.status === "granted" && new Date(r.endDate) < new Date();
                  return (
                    <tr key={r._id}>
                      <td>
                        <p style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14, margin: 0 }}>
                          {r.tool?.name || "Unknown tool"}
                        </p>
                        {r.tool?.owner?.name && (
                          <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "2px 0 0" }}>
                            Owner: {r.tool.owner.name}
                          </p>
                        )}
                        {r.rejectionReason && (
                          <p style={{ fontSize: 12, color: "var(--color-red)", margin: "4px 0 0" }}>
                            Reason: {r.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-secondary)", maxWidth: 250 }}>
                        <span
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {r.reason}
                        </span>
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {r.endDate ? new Date(r.endDate).toLocaleDateString() : "—"}
                      </td>
                      <td>
                        <StatusBadge status={r.status} isOverdue={overdue} />
                      </td>
                      <td style={{ minWidth: 200 }}>
                        {r.status === "granted" && r.grantedAt ? (
                          <LeaseBar grantedAt={r.grantedAt} endDate={r.endDate} />
                        ) : (
                          <span style={{ fontSize: 12, color: "var(--color-text-subtle)" }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
