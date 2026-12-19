import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Btn from "./Btn.jsx";

export default function ChangePasswordModal({ onClose }) {
  const { logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 8) {
      return setError("New password must be at least 8 characters.");
    }
    if (form.newPassword !== form.confirm) {
      return setError("New password and confirmation do not match.");
    }
    setBusy(true);
    setError("");
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast("Password updated. Sign in again.");
      onClose();
      await logout("Password changed. Sign in with your new password.");
      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Could not update password. Check your current password and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cp-title"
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
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="surface"
        style={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 6,
          padding: "22px 24px 20px",
          boxShadow: "var(--shadow-card-lg)",
        }}
      >
        <h2 id="cp-title" style={{ fontSize: 16, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 6px" }}>
          Change password
        </h2>
        <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: "0 0 16px" }}>
          You will be signed out after saving so you can sign in with the new password.
        </p>

        {error && (
          <div
            role="alert"
            style={{
              marginBottom: 14,
              padding: "9px 12px",
              borderRadius: 4,
              background: "var(--color-red-light)",
              border: "1px solid var(--color-red-border)",
              fontSize: 13,
              color: "var(--color-red)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label htmlFor="cp-current" className="at-label">Current password</label>
            <input
              id="cp-current"
              className="at-input"
              type="password"
              required
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="cp-new" className="at-label">New password (minimum 8 characters)</label>
            <input
              id="cp-new"
              className="at-input"
              type="password"
              required
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="cp-confirm" className="at-label">Confirm new password</label>
            <input
              id="cp-confirm"
              className="at-input"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <Btn variant="ghost" onClick={onClose} disabled={busy}>Cancel</Btn>
            <Btn type="submit" variant="primary" disabled={busy}>
              {busy ? "Saving…" : "Update password"}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
