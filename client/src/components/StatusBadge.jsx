const STATUS = {
  requested: { label: "Requested", bg: "#f2f4f7", border: "#d0d5dd", color: "#475467" },
  approved:  { label: "Approved",  bg: "#e9f5f4", border: "#b8dfdc", color: "#0b4f4a" },
  granted:   { label: "Granted",   bg: "#edf7f2", border: "#b5dcc8", color: "#1f6f4a" },
  revoked:   { label: "Revoked",   bg: "#f2f4f7", border: "#d0d5dd", color: "#606f7f" },
  rejected:  { label: "Rejected",  bg: "#fef1f0", border: "#e8b4af", color: "#b42318" },
  overdue:   { label: "Overdue",   bg: "#fef1f0", border: "#e8b4af", color: "#b42318" },
};

export default function StatusBadge({ status, isOverdue }) {
  const key = isOverdue && status === "granted" ? "overdue" : status;
  const cfg = STATUS[key] || STATUS.requested;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 3,
        fontSize: 12,
        fontWeight: 500,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        color: cfg.color,
        whiteSpace: "nowrap",
      }}
    >
      {cfg.label}
    </span>
  );
}
