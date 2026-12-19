import { useState, useEffect } from "react";
import Btn from "./Btn.jsx";

/**
 * ConfirmModal — flat in-page confirmation dialog (replaces alert()/confirm()).
 */
export default function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  requireReason = false,
  reasonLabel = "Reason",
  reasonPlaceholder = "Explain why",
  minReasonLength = 5,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, busy]);

  const handleConfirm = () => {
    if (requireReason && reason.trim().length < minReasonLength) {
      setError(`Please enter at least ${minReasonLength} characters.`);
      return;
    }
    setError("");
    onConfirm(requireReason ? reason.trim() : undefined);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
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
          maxWidth: 440,
          borderRadius: 6,
          padding: "22px 24px 20px",
          boxShadow: "var(--shadow-card-lg)",
        }}
      >
        <h2
          id="confirm-modal-title"
          style={{ fontSize: 16, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 8px" }}
        >
          {title}
        </h2>
        <p style={{ fontSize: 13.5, color: "var(--color-text-secondary)", lineHeight: 1.5, margin: "0 0 16px" }}>
          {message}
        </p>

        {requireReason && (
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="confirm-reason" className="at-label">
              {reasonLabel} (minimum {minReasonLength} characters)
            </label>
            <textarea
              id="confirm-reason"
              className="at-input"
              rows={3}
              autoFocus
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={reasonPlaceholder}
              style={{ resize: "vertical" }}
            />
            {error && (
              <p style={{ fontSize: 12, color: "var(--color-red)", margin: "5px 0 0" }}>{error}</p>
            )}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Btn variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Btn>
          <Btn variant={confirmVariant} onClick={handleConfirm} disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </Btn>
        </div>
      </div>
    </div>
  );
}
