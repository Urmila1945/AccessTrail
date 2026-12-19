import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import StarField from "../components/StarField.jsx";

const DEMO_USERS = [
  { label: "Admin",          email: "admin@accesstrail.dev",  password: "Admin@123" },
  { label: "Owner (Urmila)", email: "urmila@accesstrail.dev", password: "Urmila@123" },
  { label: "Owner (Meera)",  email: "meera@accesstrail.dev",  password: "Meera@123" },
  { label: "Employee (Riya)",email: "riya@accesstrail.dev",   password: "Riya@123" },
  { label: "Employee (Dev)", email: "dev@accesstrail.dev",    password: "Dev@123" },
];

export default function Login() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const doLogin = async (email, password) => {
    setLoading(true);
    setError("");
    clearSessionNotice();
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          (err.code === "ERR_NETWORK" ? "Cannot reach the server. Make sure the backend is running." : "Email or password did not match. Check your details and try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    doLogin(form.email, form.password);
  };

  return (
    <div className="auth-split">
      {/* Dark slate left panel */}
      <aside className="auth-left">
        <StarField variant="slate" density={1.1} showLines showMeteors />
        <Link to="/landing" style={{ position: "relative", zIndex: 1, display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <span
            aria-hidden="true"
            style={{
              width: 24,
              height: 24,
              borderRadius: 3,
              background: "var(--color-accent)",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            A
          </span>
          <span style={{ fontFamily: "var(--font-condensed)", fontWeight: 600, fontSize: 19, color: "#ffffff" }}>
            AccessTrail
          </span>
        </Link>

        <div style={{ position: "relative", zIndex: 1, maxWidth: 380 }}>
          <h2
            style={{
              fontFamily: "var(--font-condensed)",
              fontSize: 30,
              fontWeight: 600,
              lineHeight: 1.2,
              color: "#ffffff",
              margin: "0 0 14px",
            }}
          >
            One record for every tool login and offboarding checklist.
          </h2>
          <p style={{ fontSize: 14, color: "#b8c4d1", lineHeight: 1.6, margin: 0 }}>
            Sign in to request tool access, review pending approvals, manage active leases, or close offboardings.
          </p>
        </div>

        <p style={{ position: "relative", zIndex: 1, fontSize: 12.5, color: "#8d9aab", margin: 0 }}>
          AccessTrail — built by Urmila.
        </p>
      </aside>

      {/* Form side */}
      <main className="auth-right">
        <StarField variant="workspace" density={0.72} showLines={false} showMeteors={true} />
        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420 }}>
          <Link
            to="/landing"
            className="auth-mobile-brand"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, textDecoration: "none" }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 22,
                height: 22,
                borderRadius: 3,
                background: "var(--color-sidebar-bg)",
                color: "#ffffff",
                fontSize: 12,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              A
            </span>
            <span style={{ fontFamily: "var(--font-condensed)", fontWeight: 600, fontSize: 18, color: "var(--color-text-primary)" }}>
              AccessTrail
            </span>
          </Link>

          <div className="surface" style={{ padding: "28px 28px 24px", borderRadius: 6 }}>
            <h1 className="page-title" style={{ margin: "0 0 4px" }}>Sign in</h1>
            <p style={{ fontSize: 13.5, color: "var(--color-text-muted)", margin: "0 0 20px" }}>
              Use your work email or pick a demo account.
            </p>

            {sessionNotice && !error && (
              <div
                role="alert"
                style={{
                  marginBottom: 16,
                  padding: "10px 12px",
                  borderRadius: 4,
                  background: "var(--color-amber-light)",
                  border: "1px solid var(--color-amber-border)",
                  fontSize: 13,
                  color: "var(--color-amber)",
                }}
              >
                {sessionNotice}
              </div>
            )}

            {error && (
              <div
                role="alert"
                style={{
                  marginBottom: 16,
                  padding: "10px 12px",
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
                <label htmlFor="login-email" className="at-label">Email address</label>
                <input
                  id="login-email"
                  className="at-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="urmila@accesstrail.dev"
                />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <label htmlFor="login-password" className="at-label" style={{ margin: 0 }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      fontSize: 12,
                      color: "var(--color-accent)",
                    }}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id="login-password"
                  className="at-input"
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: 4,
                  padding: "10px 14px",
                  background: "var(--color-accent)",
                  border: "1px solid var(--color-accent-hover)",
                  borderRadius: 4,
                  color: "#ffffff",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.65 : 1,
                }}
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            {/* Demo accounts */}
            <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--color-border-soft)" }}>
              <p style={{ fontSize: 12.5, fontWeight: 500, color: "var(--color-text-secondary)", margin: "0 0 10px" }}>
                Quick demo login
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {DEMO_USERS.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    disabled={loading}
                    onClick={() => doLogin(u.email, u.password)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 3,
                      fontSize: 12,
                      fontWeight: 500,
                      border: "1px solid var(--color-border-strong)",
                      background: "var(--color-surface-2)",
                      color: "var(--color-text-primary)",
                      opacity: loading ? 0.55 : 1,
                    }}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <p style={{ marginTop: 18, marginBottom: 0, fontSize: 12.5, color: "var(--color-text-muted)" }}>
              Need an account?{" "}
              <Link to="/signup" style={{ color: "var(--color-accent)", fontWeight: 500, textDecoration: "none" }}>
                How accounts are created
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
