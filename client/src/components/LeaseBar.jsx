/**
 * LeaseBar — the signature element of AccessTrail.
 * Thin timeline from grantedAt to endDate, with today marked.
 * Teal for active, amber within 7 days, red when overdue.
 */
export default function LeaseBar({ grantedAt, endDate }) {
  const now = Date.now();
  const start = new Date(grantedAt).getTime();
  const end = new Date(endDate).getTime();
  const total = end - start;

  const todayPct = total <= 0 ? 100 : Math.min(100, Math.max(0, ((now - start) / total) * 100));
  const daysLeft = Math.ceil((end - now) / 86_400_000);
  const overdue = daysLeft < 0;
  const soon = !overdue && daysLeft <= 7;

  const trackColor = overdue ? "#f3d4d1" : soon ? "#f2dfb8" : "#dce4ea";
  const fillColor = overdue ? "#b42318" : soon ? "#b46a00" : "#0f766e";
  const labelColor = overdue ? "#b42318" : soon ? "#9a5b00" : "#43505e";

  const label = overdue
    ? `${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? "s" : ""} overdue`
    : daysLeft === 0
      ? "Expires today"
      : `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left`;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 190 }}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(todayPct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Lease status: ${label}`}
        style={{
          flex: 1,
          height: 4,
          borderRadius: 2,
          background: trackColor,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${todayPct}%`,
            borderRadius: 2,
            background: fillColor,
          }}
        />
        {/* Vertical tick marking today */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${todayPct}%`,
            transform: "translate(-50%, -50%)",
            width: 2,
            height: 10,
            background: "#17212b",
            borderRadius: 1,
          }}
        />
      </div>
      <span
        className="tabular"
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: labelColor,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
}
