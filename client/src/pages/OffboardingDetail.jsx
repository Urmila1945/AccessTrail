import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getOffboardingById,
  revokeOffboardingItem,
  closeOffboarding,
} from "../api/endpoints.js";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LeaseBar from "../components/LeaseBar.jsx";
import LeavingBadge from "../components/LeavingBadge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

export default function OffboardingDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => getOffboardingById(id).then((r) => setData(r.data.data));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setBusy(true);
    try {
      await revokeOffboardingItem(id, revokeTarget._id);
      toast(`Revoked access to ${revokeTarget.tool?.name}.`);
      setRevokeTarget(null);
      await load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not revoke access.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleClose = async () => {
    setBusy(true);
    try {
      await closeOffboarding(id);
      toast("Offboarding closed. Their session is now blocked.");
      navigate("/offboarding");
    } catch (err) {
      toast(err.response?.data?.error?.message || "Cannot close offboarding yet.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <Loader />;

  const { offboarding, activeAccess = [] } = data;
  const remaining = activeAccess.length;
  const isOpen = offboarding.status === "open";
  const snapshotTotal = offboarding.items?.length || 0;
  const total = Math.max(snapshotTotal, remaining);
  const revokedCount = Math.max(0, total - remaining);
  const pct = total === 0 ? 100 : Math.round((revokedCount / total) * 100);

  return (
    <div className="page-container" style={{ maxWidth: 920, margin: "0 auto", padding: "32px 40px" }}>
      <button
        onClick={() => navigate("/offboarding")}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 500,
          color: "var(--color-accent)",
          marginBottom: 14,
          padding: 0,
        }}
      >
        Back to offboarding
      </button>

      <div style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <h1 className="page-title" style={{ margin: 0 }}>
            Offboarding: {offboarding.employee?.name}
          </h1>
          {isOpen && <LeavingBadge />}
        </div>
        <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: "5px 0 0" }}>
          Started {new Date(offboarding.createdAt).toLocaleDateString()}
          {offboarding.startedBy?.name ? ` by ${offboarding.startedBy.name}` : ""}
        </p>
      </div>

      {/* Progress bar */}
      {isOpen && (
        <Card style={{ padding: "18px 22px", marginBottom: 22 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12.5,
              color: "var(--color-text-secondary)",
              marginBottom: 8,
            }}
          >
            <span className="tabular">
              {revokedCount} of {total} revoked
            </span>
            <span
              className="tabular"
              style={{ fontWeight: 600, color: remaining === 0 ? "var(--color-green)" : "var(--color-amber)" }}
            >
              {remaining === 0 ? "Ready to close" : `${remaining} remaining`}
            </span>
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 2,
              background: "var(--color-border-soft)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${pct}%`,
                background: remaining === 0 ? "var(--color-accent)" : "var(--color-amber-bright)",
                transition: "width 0.25s ease",
              }}
            />
          </div>
        </Card>
      )}

      {/* Live active access list */}
      <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 10px" }}>
        Live granted access ({remaining})
      </h2>
      {remaining === 0 ? (
        <div style={{ marginBottom: 22 }}>
          <EmptyState
            message={
              isOpen
                ? "All access has been revoked. You can now close this offboarding below."
                : "No active access remains on this closed offboarding."
            }
          />
        </div>
      ) : (
        <Card style={{ marginBottom: 22 }}>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Owner</th>
                  <th>Lease</th>
                  {isOpen && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {activeAccess.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14 }}>
                      {r.tool?.name}
                    </td>
                    <td style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                      {r.tool?.owner?.name || "—"}
                    </td>
                    <td style={{ minWidth: 200 }}>
                      {r.grantedAt ? (
                        <LeaseBar grantedAt={r.grantedAt} endDate={r.endDate} />
                      ) : (
                        "—"
                      )}
                    </td>
                    {isOpen && (
                      <td>
                        <Btn
                          variant="danger"
                          disabled={busy}
                          style={{ padding: "6px 12px", fontSize: 12 }}
                          onClick={() => setRevokeTarget(r)}
                        >
                          Revoke access
                        </Btn>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Snapshot checklist */}
      {offboarding.items?.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 10px" }}>
            Checklist snapshot ({offboarding.items.length})
          </h2>
          <Card>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tool</th>
                    <th>Status</th>
                    <th>Revoked on</th>
                  </tr>
                </thead>
                <tbody>
                  {offboarding.items.map((item) => {
                    const stillLive = activeAccess.some(
                      (a) => String(a._id) === String(item.accessRequest)
                    );
                    const done = !stillLive;
                    return (
                      <tr key={item._id || item.accessRequest}>
                        <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 13.5 }}>
                          {item.toolName}
                        </td>
                        <td>
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: 3,
                              fontSize: 12,
                              fontWeight: 500,
                              background: done ? "var(--color-green-light)" : "var(--color-amber-light)",
                              border: `1px solid ${done ? "var(--color-green-border)" : "var(--color-amber-border)"}`,
                              color: done ? "var(--color-green)" : "var(--color-amber)",
                            }}
                          >
                            {done ? "Revoked" : "Pending"}
                          </span>
                        </td>
                        <td className="tabular" style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                          {item.revokedAt ? new Date(item.revokedAt).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Close button — strictly disabled until remaining === 0 */}
      {isOpen ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
          <Btn
            variant="green"
            disabled={busy || remaining > 0}
            onClick={handleClose}
            style={{ padding: "11px 22px", fontSize: 14 }}
          >
            {busy ? "Closing…" : "Close offboarding"}
          </Btn>
          {remaining > 0 && (
            <p style={{ fontSize: 12.5, color: "var(--color-amber)", margin: 0 }}>
              Revoke the remaining {remaining} live access grant{remaining !== 1 ? "s" : ""} to enable closing.
            </p>
          )}
        </div>
      ) : (
        <div
          style={{
            padding: "16px 20px",
            borderRadius: 12,
            background: "var(--color-green-light)",
            border: "1px solid var(--color-green-border)",
            fontSize: 13.5,
            color: "var(--color-green)",
          }}
        >
          Offboarding closed on {offboarding.closedAt ? new Date(offboarding.closedAt).toLocaleDateString() : "—"}.
          Their account is marked offboarded and their session token is revoked.
        </div>
      )}

      {revokeTarget && (
        <ConfirmModal
          title="Revoke access?"
          message={`Revoke ${offboarding.employee?.name}'s access to ${revokeTarget.tool?.name}. Make sure their real login is removed too.`}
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
