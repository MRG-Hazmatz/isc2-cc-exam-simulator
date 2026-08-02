import { Component } from "react";

// Catches render-time errors anywhere below it so a bug shows a readable
// recovery screen instead of a blank white page.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ISC2 CC Simulator] Unhandled error:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1rem",
          background: "var(--bg)",
          color: "var(--text)",
        }}
      >
        <div
          style={{
            maxWidth: 520,
            width: "100%",
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>⚠</div>
          <h1 style={{ fontSize: "1.1rem", margin: "0 0 0.5rem", color: "var(--text-bright)" }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
            The simulator hit an unexpected error. Reloading usually fixes it — your saved progress is
            kept. If it keeps happening, use “Reset & reload” to clear local data.
          </p>
          <div style={{ display: "flex", gap: "0.6rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => window.location.reload()} style={primaryBtn}>
              RELOAD
            </button>
            <button
              onClick={() => {
                try {
                  localStorage.removeItem("cc_sim_progress_v1");
                } catch {
                  /* ignore */
                }
                window.location.reload();
              }}
              style={ghostBtn}
            >
              RESET &amp; RELOAD
            </button>
          </div>
        </div>
      </div>
    );
  }
}

const primaryBtn = {
  background: "var(--accent)",
  color: "var(--accent-ink)",
  border: "none",
  borderRadius: 6,
  padding: "0.7rem 1.2rem",
  fontSize: "0.75rem",
  fontWeight: 700,
  fontFamily: "inherit",
  letterSpacing: "0.1em",
  cursor: "pointer",
};

const ghostBtn = {
  background: "var(--panel-2)",
  border: "1px solid var(--border-2)",
  borderRadius: 6,
  padding: "0.7rem 1.2rem",
  color: "var(--text-muted)",
  fontSize: "0.75rem",
  fontFamily: "inherit",
  letterSpacing: "0.1em",
  cursor: "pointer",
};
