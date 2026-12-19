export default function StatCard({ label, value, tone = "default" }) {
  const colors = {
    default: "var(--color-text-primary)",
    teal: "var(--color-accent)",
    amber: "var(--color-amber)",
    red: "var(--color-red)",
  };
  return (
    <div className="surface" style={{ padding: "16px 20px" }}>
      <p style={{ fontSize: 12.5, fontWeight: 500, color: "var(--color-text-muted)", margin: "0 0 4px" }}>
        {label}
      </p>
      <p className="tabular" style={{ fontSize: 26, fontWeight: 600, color: colors[tone] || colors.default, margin: 0 }}>
        {value ?? "—"}
      </p>
    </div>
  );
}
