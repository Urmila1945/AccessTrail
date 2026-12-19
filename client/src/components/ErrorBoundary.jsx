import { Component } from "react";

/**
 * ErrorBoundary — prevents a blank white screen if an unexpected render error occurs.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Something went wrong." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-container" style={{ maxWidth: 640 }}>
          <div className="surface" style={{ padding: "24px 28px" }}>
            <h1 className="page-title" style={{ margin: "0 0 8px" }}>
              Could not load this view
            </h1>
            <p style={{ fontSize: 13.5, color: "var(--color-text-secondary)", margin: "0 0 18px" }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "8px 16px",
                background: "var(--color-accent)",
                border: "1px solid var(--color-accent-hover)",
                borderRadius: 4,
                color: "#fff",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
