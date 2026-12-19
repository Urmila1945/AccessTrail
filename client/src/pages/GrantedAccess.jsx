import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getGrantedAccess, renewRequest, revokeRequest } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import LeaseBar from "../components/LeaseBar.jsx";
import LeavingBadge from "../components/LeavingBadge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

function RenewModal({ row, onConfirm, onCancel, busy }) {
  const currentEnd = new Date(row.endDate);
  const min = new Date(currentEnd);
  min.setUTCDate(min.getUTCDate() + 1);
  const max = new Date();
  max.setUTCDate(max.getUTCDate() + 365);

  const minStr = min.toISOString().split("T")[0];
  const maxStr = max.toISOString().split("T")[0];
  const [date, setDate] = useState(minStr <= maxStr ? minStr : "");
  const [error, setError] = useState("");

  const submit = () => {
    if (!date) return setError("Choose a new end date.");
    if (date <= currentEnd.toISOString().split("T")[0]) {
      return setError("New end date must be later than the current end date.");
    }
    if (date > maxStr) {
      return setError("End date cannot be more than 365 days from today.");
    }
    onConfirm(date);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="renew-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 150,
        background: "rgba(23, 33, 43, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div
        className="surface"
        style={{
          width: "100%",
          maxWidth: 410,
          borderRadius: 6,
          padding: "24px",
          boxShadow: "var(--shadow-card-lg)",
        }}
      >
        <h2 id="renew-title" style={{ fontSize: 16, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 6px" }}>
          Renew access
        </h2>
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 16px", lineHeight: 1.5 }}>
          Extend <strong>{row.user?.name}</strong>&apos;s access to <strong>{row.tool?.name}</strong>.
          Current end date: <span className="tabular">{currentEnd.toLocaleDateString()}</span>.
        </p>

        <label htmlFor="renew-date" className="at-label">New end date (UTC)</label>
        <input
          id="renew-date"
          className="at-input"
          type="date"
          value={date}
          min={minStr}
          max={maxStr}
          onChange={(e) => {
            setDate(e.target.value);
            if (error) setError("");
          }}
        />
        {error && <p style={{ fontSize: 12, color: "#b91c1c", margin: "6px 0 0" }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
          <Btn variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Btn>
          <Btn variant="primary" onClick={submit} disabled={busy}>
            {busy ? "Renewing…" : "Renew access"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

const FILTER_TABS = [
  { id: "all", label: "All granted" },
  { id: "expiring", label: "Expiring in 7 days" },
  { id: "overdue", label: "Overdue" },
];

export default function GrantedAccess() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeFilter = FILTER_TABS.some((t) => t.id === searchParams.get("filter"))
    ? searchParams.get("filter")
    : "all";

  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [renewTarget, setRenewTarget] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = (mode = activeFilter) => {
    setRows(null);
    getGrantedAccess(mode)
      .then((r) => setRows(r.data.data || []))
      .catch((err) => {
        setRows([]);
        toast(err.response?.data?.error?.message || "Failed to load granted access.", "error");
      });
  };

  useEffect(() => {
    load(activeFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.user?.name || "").toLowerCase().includes(q) ||
        (r.user?.email || "").toLowerCase().includes(q) ||
        (r.tool?.name || "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setBusy(true);
    try {
      await revokeRequest(revokeTarget._id);
      toast(`Revoked ${revokeTarget.user?.name}'s access to ${revokeTarget.tool?.name}.`);
      setRevokeTarget(null);
      load(activeFilter);
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not revoke access.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleRenew = async (date) => {
    if (!renewTarget) return;
    setBusy(true);
    try {
      await renewRequest(renewTarget._id, { newEndDate: date });
      toast(`Renewed ${renewTarget.user?.name}'s access until ${date}.`);
      setRenewTarget(null);
      load(activeFilter);
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not renew access.", "error");
    } finally {
      setBusy(false);
    }
  };

  const canRenew = (r) => {
    const ownerId = r?.tool?.owner?._id || r?.tool?.owner;
    return (
      Boolean(ownerId && user?._id) &&
      r?.user?.status !== "offboarding" &&
      String(ownerId) === String(user._id)
    );
  };

  return (
    <div className="page-container" style={{ maxWidth: 1140, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Granted access"
        subtitle={
          user?.role === "owner"
            ? "Everyone who currently holds active access to tools you own. Revoke leaving employees first."
            : "All active tool grants across the company. Tool owners renew; owners or admins can revoke."
        }
      />

      {/* Filter tabs + search */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {FILTER_TABS.map((t) => {
            const active = activeFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSearchParams(t.id === "all" ? {} : { filter: t.id })}
                style={{
                  padding: "6px 12px",
                  borderRadius: 4,
                  fontSize: 13,
                  fontWeight: 500,
                  border: active
                    ? "1px solid var(--color-accent)"
                    : "1px solid var(--color-border-strong)",
                  background: active
                    ? "var(--color-accent-light)"
                    : "#ffffff",
                  color: active ? "var(--color-accent-dark)" : "var(--color-text-secondary)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          className="at-input"
          placeholder="Search by person or tool…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search granted access"
          style={{ maxWidth: 280, padding: "8.5px 13px", fontSize: 13 }}
        />
      </div>

      {!rows ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState
          message={
            activeFilter === "all"
              ? "No granted access found. Approve and mark a request as granted from To review."
              : activeFilter === "expiring"
                ? "Nothing is expiring within the next 7 days."
                : "No overdue access right now."
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState message="No granted rows match your search. Clear the search box to see all records." />
      ) : (
        <Card>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Tool</th>
                  <th>Granted</th>
                  <th>End date</th>
                  <th>Lease</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const isLeaving = r.user?.status === "offboarding";
                  const renewable = canRenew(r);
                  return (
                    <tr
                      key={r._id}
                      style={isLeaving ? { background: "var(--color-red-light)" } : undefined}
                    >
                      <td>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14 }}>
                            {r.user?.name || "Unknown user"}
                          </span>
                          {isLeaving && <LeavingBadge />}
                        </div>
                        <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "2px 0 0" }}>
                          {r.user?.email}
                        </p>
                      </td>
                      <td>
                        <p style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 13.5, margin: 0 }}>
                          {r.tool?.name}
                        </p>
                        {user?.role === "admin" && r.tool?.owner?.name && (
                          <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "2px 0 0" }}>
                            Owner: {r.tool.owner.name}
                          </p>
                        )}
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {r.grantedAt ? new Date(r.grantedAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {r.endDate ? new Date(r.endDate).toLocaleDateString() : "—"}
                      </td>
                      <td style={{ minWidth: 205 }}>
                        {r.grantedAt ? (
                          <LeaseBar grantedAt={r.grantedAt} endDate={r.endDate} />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                          {renewable && (
                            <Btn
                              variant="amber"
                              style={{ padding: "6px 11px", fontSize: 12 }}
                              onClick={() => setRenewTarget(r)}
                            >
                              Renew
                            </Btn>
                          )}
                          <Btn
                            variant="danger"
                            style={{ padding: "6px 11px", fontSize: 12 }}
                            onClick={() => setRevokeTarget(r)}
                          >
                            Revoke access
                          </Btn>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {renewTarget && (
        <RenewModal
          row={renewTarget}
          busy={busy}
          onConfirm={handleRenew}
          onCancel={() => setRenewTarget(null)}
        />
      )}

      {revokeTarget && (
        <ConfirmModal
          title="Revoke access?"
          message={`Mark ${revokeTarget.user?.name}'s access to ${revokeTarget.tool?.name} as revoked. Remember to also remove their login inside the real tool.`}
          confirmLabel="Revoke access"
          confirmVariant="danger"
          busy={busy}
          onConfirm={handleRevoke}
          onCancel={() => setRevokeTarget(null)}
        />
      )}
    </div>
  );
}

