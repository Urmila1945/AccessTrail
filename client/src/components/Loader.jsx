export default function Loader() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        minHeight: "40vh",
        color: "var(--color-text-muted)",
        fontSize: 13.5,
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          border: "2px solid var(--color-border)",
          borderTopColor: "var(--color-accent)",
          animation: "spin 0.7s linear infinite",
        }}
      />
      <span>Loading</span>
    </div>
  );
}
