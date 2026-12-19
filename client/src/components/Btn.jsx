/**
 * Btn — flat button with one teal accent and restrained semantic variants.
 */
const VARIANTS = {
  primary: {
    background: "#0f766e",
    color: "#ffffff",
    border: "1px solid #0d635c",
  },
  secondary: {
    background: "#ffffff",
    color: "#17212b",
    border: "1px solid #bec8d3",
  },
  danger: {
    background: "#ffffff",
    color: "#b42318",
    border: "1px solid #e3a7a1",
  },
  ghost: {
    background: "#ffffff",
    color: "#43505e",
    border: "1px solid #d0d7df",
  },
  amber: {
    background: "#fef6e7",
    color: "#9a5b00",
    border: "1px solid #e8c78a",
  },
  green: {
    background: "#0f766e",
    color: "#ffffff",
    border: "1px solid #0d635c",
  },
};

export default function Btn({
  children,
  variant = "primary",
  disabled,
  onClick,
  type = "button",
  style = {},
}) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: "7px 14px",
        borderRadius: 4,
        fontSize: 13,
        fontWeight: 500,
        lineHeight: 1.25,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "inherit",
        opacity: disabled ? 0.52 : 1,
        transition: "opacity 0.12s ease, background-color 0.12s ease",
        ...v,
        ...style,
      }}
      onMouseOver={(e) => {
        if (!disabled) e.currentTarget.style.opacity = "0.88";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.opacity = disabled ? "0.52" : "1";
      }}
    >
      {children}
    </button>
  );
}
