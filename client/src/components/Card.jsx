/**
 * Card — flat white surface with thin border rule.
 */
export default function Card({ children, style = {}, className = "" }) {
  return (
    <div
      className={`surface ${className}`}
      style={{
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
