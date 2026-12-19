import { Link } from "react-router-dom";
import StarField from "../components/StarField.jsx";

const ROLES = [
  {
    label: "Employee",
    desc: "Request access to tools with a reason and end date, and track active leases.",
  },
  {
    label: "Tool owner",
    desc: "Urmila Sharma and Meera Nair own tools and decide on requests, renewals, and revocations.",
  },
  {
    label: "Admin",
    desc: "Add people, assign tool owners, run offboarding checklists, and read the audit history.",
  },
];

export default function Signup() {
  return (
    <div className="auth-split">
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
              fontSize: 28,
              fontWeight: 600,
              color: "#ffffff",
              lineHeight: 1.2,
              margin: "0 0 18px",
            }}
          >
            Roles in AccessTrail
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {ROLES.map((r) => (
              <div key={r.label} style={{ borderLeft: "2px solid #2dd4bf", paddingLeft: 12 }}>
                <p style={{ fontSize: 13.5, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>{r.label}</p>
                <p style={{ fontSize: 13, color: "#b8c4d1", margin: "2px 0 0", lineHeight: 1.5 }}>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p style={{ position: "relative", zIndex: 1, fontSize: 12.5, color: "#8d9aab", margin: 0 }}>
          AccessTrail — built by Urmila.
        </p>
      </aside>

      <main className="auth-right">
        <StarField variant="workspace" density={0.72} showLines={false} showMeteors={true} />
        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 440 }}>
          <div className="surface" style={{ padding: "28px 28px 24px", borderRadius: 6 }}>
            <h1 className="page-title" style={{ margin: "0 0 6px" }}>Get an account</h1>
            <p style={{ fontSize: 13.5, color: "var(--color-text-secondary)", lineHeight: 1.6, margin: "0 0 18px" }}>
              Self-registration is turned off so an admin creates every account and assigns its role explicitly.
            </p>

            <div
              style={{
                borderTop: "1px solid var(--color-border-soft)",
                borderBottom: "1px solid var(--color-border-soft)",
                padding: "14px 0",
                marginBottom: 18,
                fontSize: 13.5,
                color: "var(--color-text-secondary)",
                lineHeight: 1.6,
              }}
            >
              <p style={{ margin: "0 0 8px" }}>Ask your administrator to add your email on the People page.</p>
              <p style={{ margin: 0 }}>
                Testing locally? Use the quick demo login buttons on the sign-in screen to try Admin, Owner (Urmila or Meera), or Employee accounts.
              </p>
            </div>

            <Link
              to="/login"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                padding: "10px 14px",
                background: "var(--color-accent)",
                border: "1px solid var(--color-accent-hover)",
                borderRadius: 4,
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Go to sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
