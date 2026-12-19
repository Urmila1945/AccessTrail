import { useEffect, useMemo, useState } from "react";
import { getPendingApprovals, approveRequest, rejectRequest, grantRequest } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import LeavingBadge from "../components/LeavingBadge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

export default function Approvals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => getPendingApprovals().then((r) => setRequests(r.data.data || []));
  useEffect(() => { load(); }, []);

  const sameId = (a, b) => Boolean(a && b) && String(a) === String(b);

  const filtered = useMemo(() => {
    if (!requests) return [];
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (q) {
        const name = (r.user?.name || "").toLowerCase();
        const tool = (r.tool?.name || "").toLowerCase();
        const reason = (r.reason || "").toLowerCase();
        if (!name.includes(q) && !tool.includes(q) && !reason.includes(q)) return false;
      }
      return true;
    });
  }, [requests, search, statusFilter]);

  const act = async (fn, successMsg) => {
    setBusy(true);
    try {
      await fn();
      toast(successMsg);
      await load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Action failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (!requests) return <Loader />;

  return (
    <div className="page-container" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="To review"
        subtitle={`${requests.length} request${requests.length !== 1 ? "s" : ""} waiting for approval or to be marked as granted.`}
      />

      {requests.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <input
            type="search"
            className="at-input"
            placeholder="Search by person, tool, or reason…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search requests to review"
            style={{ maxWidth: 320, padding: "9px 13px", fontSize: 13 }}
          />
          <select
            className="at-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            style={{ maxWidth: 190, padding: "9px 13px", fontSize: 13 }}
          >
            <option value="all">All pending</option>
            <option value="requested">Waiting approval</option>
            <option value="approved">Approved (to grant)</option>
          </select>
        </div>
      )}

      {requests.length === 0 ? (
        <EmptyState message="Nothing waiting for review right now. New requests for your tools will appear here." />
      ) : filtered.length === 0 ? (
        <EmptyState message="No requests match your current search or filter." />
      ) : (
        <Card>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Tool</th>
                  <th>Reason</th>
                  <th>Until</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const ownerId = r?.tool?.owner?._id || r?.tool?.owner;
                  const isToolOwner = sameId(ownerId, user?._id);
                  const isSelf = sameId(r?.user?._id, user?._id);
                  const canDecide = isToolOwner && !isSelf;
                  const isLeaving = r.user?.status === "offboarding";

                  return (
                    <tr key={r._id}>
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
                        <p style={{ fontSize: 13.5, color: "var(--color-text-primary)", fontWeight: 500, margin: 0 }}>
                          {r.tool?.name}
                        </p>
                        {r.tool?.owner?.name && user?.role === "admin" && (
                          <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "2px 0 0" }}>
                            Owner: {r.tool.owner.name}
                          </p>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-secondary)", maxWidth: 230 }}>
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
                        <StatusBadge status={r.status} />
                      </td>
                      <td>
                        {!canDecide ? (
                          <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                            {isSelf ? "Own request" : "Owner decides"}
                          </span>
                        ) : (
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {r.status === "requested" && (
                              <>
                                <Btn
                                  variant="primary"
                                  disabled={busy}
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => act(() => approveRequest(r._id), "Request approved.")}
                                >
                                  Approve
                                </Btn>
                                <Btn
                                  variant="danger"
                                  disabled={busy}
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => setRejectTarget(r)}
                                >
                                  Reject
                                </Btn>
                              </>
                            )}
                            {r.status === "approved" && (
                              <>
                                <Btn
                                  variant="green"
                                  disabled={busy}
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() =>
                                    act(() => grantRequest(r._id), "Access marked as granted.")
                                  }
                                >
                                  Mark as granted
                                </Btn>
                                <Btn
                                  variant="danger"
                                  disabled={busy}
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => setRejectTarget(r)}
                                >
                                  Reject
                                </Btn>
                              </>
                            )}
                          </div>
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

      {rejectTarget && (
        <ConfirmModal
          title="Reject access request?"
          message={`Reject ${rejectTarget.user?.name}'s request for ${rejectTarget.tool?.name}. A written reason is required and shown to the requester.`}
          confirmLabel="Reject request"
          confirmVariant="danger"
          requireReason
          reasonLabel="Rejection reason"
          reasonPlaceholder="e.g. Access requires manager sign-off or a shorter end date."
          minReasonLength={5}
          busy={busy}
          onConfirm={(reason) => {
            act(
              () => rejectRequest(rejectTarget._id, { rejectionReason: reason }),
              "Request rejected."
            ).then(() => setRejectTarget(null));
          }}
          onCancel={() => setRejectTarget(null)}
        />
      )}
    </div>
  );
}
