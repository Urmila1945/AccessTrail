/**
 * PageHeader — condensed left-aligned title and short plain subtitle.
 */
export default function PageHeader({ title, subtitle, action }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        flexWrap: "wrap",
        marginBottom: 22,
        paddingBottom: 14,
        borderBottom: "1px solid var(--color-border)",
        gap: 16,
      }}
    >
      <div>
        <h1 className="page-title" style={{ margin: "0 0 4px" }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 13.5, color: "var(--color-text-muted)", margin: 0, maxWidth: "68ch" }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}
