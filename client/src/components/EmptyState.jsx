/**
 * EmptyState — clean bordered message saying what to do next (no rounded icon box).
 */
export default function EmptyState({ message = "Nothing here yet." }) {
  return (
    <div
      className="surface"
      style={{
        padding: "32px 24px",
        textAlign: "left",
        color: "var(--color-text-muted)",
        fontSize: 14,
      }}
    >
      <p style={{ margin: 0, maxWidth: "60ch" }}>{message}</p>
    </div>
  );
}
