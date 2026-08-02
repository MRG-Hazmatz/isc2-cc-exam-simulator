// Small light/dark switch used in every screen's header.
export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title="Toggle theme"
      style={{
        background: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        color: "var(--text-muted)",
        padding: "0.4rem 0.6rem",
        fontSize: "0.65rem",
        letterSpacing: "0.1em",
        cursor: "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {theme === "dark" ? "☀ LIGHT" : "☾ DARK"}
    </button>
  );
}
