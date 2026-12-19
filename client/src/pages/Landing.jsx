import { useNavigate } from "react-router-dom";
import LeaseBar from "../components/LeaseBar.jsx";
import StarField from "../components/StarField.jsx";

const dayIso = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString();

const SAMPLE_ROWS = [
  { tool: "PostgreSQL Production", person: "Dev Kumar",  owner: "Urmila Sharma", grantedAt: dayIso(-18), endDate: dayIso(42) },
  { tool: "Figma Workspace",       person: "Riya Patel", owner: "Meera Nair",    grantedAt: dayIso(-10), endDate: dayIso(4) },
  { tool: "GitHub Organisation",   person: "Riya Patel", owner: "Meera Nair",    grantedAt: dayIso(-32), endDate: dayIso(-3) },
];

const RULES = [
  {
    title: "Time-boxed access",
    desc: "Every request includes a reason and an end date up to 365 days ahead, stored as a UTC calendar date.",
  },
  {
    title: "Per-tool ownership",
    desc: "Only a tool's owner can approve, reject, grant, or renew requests for it, and never their own.",
  },
  {
    title: "Blocked offboarding close",
    desc: "An offboarding cannot close while any granted access remains active in live database records.",
  },
  {
    title: "Append-only audit log",
    desc: "Every action copies the actor, subject, and tool names so history stays readable after changes.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", position: "relative", background: "var(--color-page)", color: "var(--color-text-primary)" }}>
      <div className="app-backdrop" aria-hidden="true">
        <StarField variant="workspace" density={0.82} fixed={true} showLines={false} showMeteors={true} />
      </div>
      {/* Top bar */}
      <header style={{ position: "relative", zIndex: 2, background: "rgba(255,255,255,0.92)", borderBottom: "1px solid var(--color-border)" }}>
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 32px",
            maxWidth: 1120,
            margin: "0 auto",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span
              aria-hidden="true"
              style={{
                width: 24,
                height: 24,
                borderRadius: 3,
                background: "var(--color-sidebar-bg)",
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
            <span
              style={{
                fontFamily: "var(--font-condensed)",
                fontWeight: 600,
                fontSize: 19,
                color: "var(--color-text-primary)",
              }}
            >
              AccessTrail
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={() => navigate("/signup")}
              style={{
                padding: "7px 14px",
                background: "#ffffff",
                border: "1px solid var(--color-border-strong)",
                borderRadius: 4,
                color: "var(--color-text-secondary)",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              How accounts work
            </button>
            <button
              type="button"
              onClick={() => navigate("/login")}
              style={{
                padding: "7px 15px",
                background: "var(--color-accent)",
                border: "1px solid var(--color-accent-hover)",
                borderRadius: 4,
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Sign in
            </button>
          </div>
        </nav>
      </header>

      {/* Main */}
      <main style={{ position: "relative", zIndex: 1, maxWidth: 1120, margin: "0 auto", padding: "56px 32px 64px" }}>
        <div
          className="landing-hero-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.05fr)",
            gap: 44,
            alignItems: "start",
            marginBottom: 56,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-condensed)",
                fontSize: "clamp(2rem, 3.6vw, 2.75rem)",
                fontWeight: 600,
                lineHeight: 1.12,
                color: "var(--color-text-primary)",
                margin: "0 0 16px",
              }}
            >
              Track who has access to each company tool, why, and until when.
            </h1>

            <p
              style={{
                fontSize: 15,
                color: "var(--color-text-secondary)",
                lineHeight: 1.6,
                maxWidth: "56ch",
                margin: "0 0 24px",
              }}
            >
              AccessTrail records every request from approval to revocation. Tool owners see expiring
              and overdue leases, and admins cannot close an offboarding while any access is still granted.
            </p>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 22 }}>
              <button
                type="button"
                onClick={() => navigate("/login")}
                style={{
                  padding: "10px 20px",
                  background: "var(--color-accent)",
                  border: "1px solid var(--color-accent-hover)",
                  borderRadius: 4,
                  color: "#ffffff",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Sign in to workspace
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                style={{
                  padding: "10px 18px",
                  background: "#ffffff",
                  border: "1px solid var(--color-border-strong)",
                  borderRadius: 4,
                  color: "var(--color-text-primary)",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Account access info
              </button>
            </div>

            <p style={{ fontSize: 12.5, color: "var(--color-text-muted)", margin: 0 }}>
              Demo accounts on sign-in include Admin, Owner (Urmila Sharma, Meera Nair), and Employees.
            </p>
          </div>

          {/* Flat sample table showing the signature lease bar */}
          <div className="surface" style={{ overflow: "hidden" }}>
            <div
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid var(--color-border)",
                background: "var(--color-surface-2)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>
                Granted access (sample)
              </span>
              <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                Today marked on each lease
              </span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tool</th>
                    <th>Person</th>
                    <th>Lease</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={`${row.tool}-${row.person}`}>
                      <td>
                        <p style={{ fontSize: 13.5, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 }}>
                          {row.tool}
                        </p>
                        <p style={{ fontSize: 12, color: "var(--color-text-muted)", margin: "1px 0 0" }}>
                          Owner: {row.owner}
                        </p>
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {row.person}
                      </td>
                      <td>
                        <LeaseBar grantedAt={row.grantedAt} endDate={row.endDate} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Rules table */}
        <section style={{ marginBottom: 40 }}>
          <h2
            style={{
              fontFamily: "var(--font-condensed)",
              fontSize: "1.3rem",
              fontWeight: 600,
              color: "var(--color-text-primary)",
              margin: "0 0 12px",
            }}
          >
            How AccessTrail works
          </h2>
          <div className="surface table-scroll">
            <table>
              <tbody>
                {RULES.map((r) => (
                  <tr key={r.title}>
                    <td style={{ fontWeight: 600, fontSize: 13.5, color: "var(--color-text-primary)", width: 240 }}>
                      {r.title}
                    </td>
                    <td style={{ fontSize: 13.5, color: "var(--color-text-secondary)" }}>
                      {r.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer
        style={{
          borderTop: "1px solid var(--color-border)",
          padding: "18px 32px",
          background: "#ffffff",
          fontSize: 12.5,
          color: "var(--color-text-muted)",
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          AccessTrail — built by Urmila.
        </div>
      </footer>
    </div>
  );
}
