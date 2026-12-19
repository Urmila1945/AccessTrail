import { useEffect, useState } from "react";
import { getAuditLogs, getAuditFilterOptions } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

const ACTIONS = [
  "",
  "access_requested",
  "access_approved",
  "access_rejected",
  "access_granted",
  "access_renewed",
  "access_revoked",
  "offboarding_started",
  "offboarding_closed",
  "user_created",
  "user_updated",
  "user_deactivated",
  "tool_created",
  "tool_updated",
  "password_changed",
];

function ActionBadge({ action = "" }) {
  const danger = ["access_rejected", "access_revoked", "user_deactivated"].includes(action);
  const success = ["access_approved", "access_granted", "offboarding_closed", "access_renewed"].includes(action);
  const warn = ["offboarding_started"].includes(action);

  const bg = danger
    ? "var(--color-red-light)"
    : success
      ? "var(--color-green-light)"
      : warn
        ? "var(--color-amber-light)"
        : "var(--color-slate-light)";
  const color = danger ? "var(--color-red)" : success ? "var(--color-green)" : warn ? "var(--color-amber)" : "var(--color-slate-badge)";
  const border = danger
    ? "var(--color-red-border)"
    : success
      ? "var(--color-green-border)"
      : warn
        ? "var(--color-amber-border)"
        : "var(--color-slate-border)";

  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 7px",
        borderRadius: 3,
        fontSize: 12,
        fontWeight: 500,
        background: bg,
        border: `1px solid ${border}`,
        color,
        whiteSpace: "nowrap",
      }}
    >
      {action.replace(/_/g, " ")}
    </span>
  );
}

export default function Audit() {
  const { user } = useAuth();
  const [logs, setLogs] = useState(null);
  const [meta, setMeta] = useState({});
  const [options, setOptions] = useState({ tools: [], people: [] });
  const [filters, setFilters] = useState({
    person: "",
    tool: "",
    action: "",
    from: "",
    to: "",
    page: 1,
  });

  useEffect(() => {
    getAuditFilterOptions()
      .then((r) => setOptions(r.data.data || { tools: [], people: [] }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLogs(null);
    // Strip empty string params so Zod optional objectId checks pass cleanly
    const params = { page: filters.page, limit: 20 };
    if (filters.person) params.person = filters.person;
    if (filters.tool) params.tool = filters.tool;
    if (filters.action) params.action = filters.action;
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;

    getAuditLogs(params)
      .then((r) => {
        setLogs(r.data.data || []);
        setMeta(r.data.meta || {});
      })
      .catch(() => setLogs([]));
  }, [filters]);

  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 }));
  const clear = () => setFilters({ person: "", tool: "", action: "", from: "", to: "", page: 1 });

  return (
    <div className="page-container" style={{ maxWidth: 1160, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Audit history"
        subtitle={
          user?.role === "owner"
            ? "Append-only record scoped to the tools you own."
            : "Append-only record of every action across the company."
        }
      />

      {/* Filter bar */}
      <div
        className="glass-card"
        style={{
          padding: "14px 16px",
          marginBottom: 18,
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
        }}
      >
        <select
          aria-label="Filter by person"
          className="at-input"
          value={filters.person}
          onChange={(e) => set("person", e.target.value)}
          style={{ flex: "1 1 170px", padding: "8.5px 12px", fontSize: 13 }}
        >
          <option value="">All people</option>
          {options.people.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by tool"
          className="at-input"
          value={filters.tool}
          onChange={(e) => set("tool", e.target.value)}
          style={{ flex: "1 1 170px", padding: "8.5px 12px", fontSize: 13 }}
        >
          <option value="">All tools</option>
          {options.tools.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by action"
          className="at-input"
          value={filters.action}
          onChange={(e) => set("action", e.target.value)}
          style={{ flex: "1 1 170px", padding: "8.5px 12px", fontSize: 13 }}
        >
          {ACTIONS.map((a) => (
            <option key={a || "all"} value={a}>
              {a ? a.replace(/_/g, " ") : "All actions"}
            </option>
          ))}
        </select>

        <input
          aria-label="From date"
          type="date"
          className="at-input"
          value={filters.from}
          onChange={(e) => set("from", e.target.value)}
          style={{ flex: "0 1 155px", padding: "8.5px 12px", fontSize: 13 }}
        />
        <input
          aria-label="To date"
          type="date"
          className="at-input"
          value={filters.to}
          onChange={(e) => set("to", e.target.value)}
          style={{ flex: "0 1 155px", padding: "8.5px 12px", fontSize: 13 }}
        />

        <Btn variant="ghost" style={{ padding: "8.5px 14px", fontSize: 12.5 }} onClick={clear}>
          Clear
        </Btn>
      </div>

      {!logs ? (
        <Loader />
      ) : logs.length === 0 ? (
        <EmptyState message="No audit entries match your filters. Clear filters to view the full log." />
      ) : (
        <>
          <Card>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Subject</th>
                    <th>Tool</th>
                    <th>Message</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 13, whiteSpace: "nowrap" }}>
                        {log.actorName || "—"}
                      </td>
                      <td>
                        <ActionBadge action={log.action} />
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {log.subjectName || "—"}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-primary)", whiteSpace: "nowrap" }}>
                        {log.toolName || "—"}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-muted)", maxWidth: 280 }}>
                        {log.message}
                      </td>
                      <td className="tabular" style={{ fontSize: 12.5, color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 16,
              fontSize: 12.5,
              color: "var(--color-text-muted)",
            }}
          >
            <span className="tabular">{meta.total ?? 0} total entries</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Btn
                variant="ghost"
                style={{ padding: "6px 12px", fontSize: 12 }}
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              >
                Previous
              </Btn>
              <span className="tabular">
                Page {meta.page ?? 1} of {meta.pages ?? 1}
              </span>
              <Btn
                variant="ghost"
                style={{ padding: "6px 12px", fontSize: 12 }}
                disabled={filters.page >= (meta.pages ?? 1)}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              >
                Next
              </Btn>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
