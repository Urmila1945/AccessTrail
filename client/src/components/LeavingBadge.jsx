/**
 * LeavingBadge — plain red tag on rows belonging to someone being offboarded.
 */
export default function LeavingBadge() {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "1px 6px",
        borderRadius: 3,
        fontSize: 11,
        fontWeight: 600,
        background: "#fef1f0",
        border: "1px solid #e8b4af",
        color: "#b42318",
        whiteSpace: "nowrap",
        marginLeft: 6,
        verticalAlign: "middle",
      }}
    >
      Leaving
    </span>
  );
}
