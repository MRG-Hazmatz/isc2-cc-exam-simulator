import { DOMAIN_COLORS, DOMAIN_SHORT } from "../data/domains.js";
import { aggregateDomainStats, weakestDomain } from "../lib/storage.js";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function Progress({ history, onHome, onStartPractice, onClear, theme, onToggleTheme }) {
  const attempts = history.length;
  const domainAgg = aggregateDomainStats(history);
  const weakest = weakestDomain(history);

  const best = attempts ? Math.max(...history.map((h) => h.pct)) : 0;
  const latest = attempts ? history[history.length - 1].pct : 0;
  const avg = attempts ? Math.round(history.reduce((s, h) => s + h.pct, 0) / attempts) : 0;
  const trend = history.slice(-20); // last 20 attempts

  const clear = () => {
    if (window.confirm("Clear all saved progress? This cannot be undone.")) onClear();
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: "2rem 1rem 3rem" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <button onClick={onHome} style={ghostBtn}>← HOME</button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>

        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <div style={{ fontSize: "0.7rem", letterSpacing: "0.25em", color: "var(--accent)", marginBottom: "0.4rem" }}>PROGRESS</div>
          <h1 style={{ fontSize: "clamp(1.4rem,3.5vw,2rem)", margin: 0, color: "var(--text-bright)" }}>Your exam history</h1>
        </div>

        {attempts === 0 ? (
          <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "2.5rem 1.5rem", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📈</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text)", marginBottom: "0.4rem" }}>No attempts yet</div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.6, maxWidth: 380, margin: "0 auto" }}>
              Complete a timed mock exam and your score, timing, and per-domain breakdown will be saved here so you can track improvement over time.
            </div>
          </div>
        ) : (
          <>
            {/* Summary tiles */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px,1fr))", gap: "0.6rem", marginBottom: "1.5rem" }}>
              {[["ATTEMPTS", attempts], ["BEST", `${best}%`], ["LATEST", `${latest}%`], ["AVERAGE", `${avg}%`]].map(([label, val]) => (
                <div key={label} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "0.9rem", textAlign: "center" }}>
                  <div style={{ fontSize: "0.58rem", color: "var(--text-dimmer)", letterSpacing: "0.1em" }}>{label}</div>
                  <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--text-bright)", marginTop: "0.2rem" }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Score trend */}
            <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "1.25rem", marginBottom: "1.5rem" }}>
              <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "var(--text-dimmer)", marginBottom: "1rem" }}>SCORE TREND (LAST {trend.length})</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: 120 }}>
                {trend.map((h, i) => (
                  <div key={i} title={`${h.pct}% · ${new Date(h.date).toLocaleDateString()}`} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%" }}>
                    <div style={{ height: `${h.pct}%`, background: h.pct >= 70 ? "var(--good)" : "var(--bad)", borderRadius: "3px 3px 0 0", minHeight: 2, transition: "height 0.5s" }} />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.4rem", fontSize: "0.55rem", color: "var(--text-dimmer)" }}>
                <span>oldest</span>
                <span style={{ color: "var(--good)" }}>— 70% pass line —</span>
                <span>latest</span>
              </div>
            </div>

            {/* Per-domain mastery */}
            <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "1.25rem", marginBottom: "1.5rem" }}>
              <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "var(--text-dimmer)", marginBottom: "1rem" }}>DOMAIN MASTERY (ALL ATTEMPTS)</div>
              {Object.entries(domainAgg).map(([domain, { correct, total }]) => {
                const p = Math.round((correct / total) * 100);
                const color = DOMAIN_COLORS[domain] || "var(--accent)";
                return (
                  <div key={domain} style={{ marginBottom: "0.9rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{domain}</div>
                      <div style={{ fontSize: "0.7rem", color: p >= 70 ? color : "var(--bad)", fontWeight: 700 }}>{correct}/{total} ({p}%)</div>
                    </div>
                    <div style={{ height: 6, background: "var(--border)", borderRadius: 3 }}>
                      <div style={{ height: "100%", width: `${p}%`, background: p >= 70 ? color : "var(--bad)", borderRadius: 3, transition: "width 1s" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Weakest-domain nudge */}
            {weakest && (
              <div style={{ background: "var(--panel)", border: `1px solid ${DOMAIN_COLORS[weakest]}55`, borderRadius: 8, padding: "1.1rem 1.25rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: "0.6rem", color: "var(--text-dimmer)", letterSpacing: "0.1em" }}>WEAKEST DOMAIN</div>
                  <div style={{ fontSize: "0.9rem", color: DOMAIN_COLORS[weakest], fontWeight: 700, marginTop: "0.2rem" }}>{weakest}</div>
                </div>
                <button onClick={() => onStartPractice(weakest)} style={{ background: "var(--accent)", color: "var(--accent-ink)", border: "none", borderRadius: 6, padding: "0.65rem 1rem", fontSize: "0.72rem", fontWeight: 700, fontFamily: "inherit", letterSpacing: "0.06em", cursor: "pointer", whiteSpace: "nowrap" }}>
                  DRILL THIS DOMAIN →
                </button>
              </div>
            )}

            <div style={{ textAlign: "center" }}>
              <button onClick={clear} style={{ background: "none", border: "1px solid var(--border)", borderRadius: 6, padding: "0.5rem 1rem", color: "var(--text-dim)", fontSize: "0.65rem", fontFamily: "inherit", letterSpacing: "0.08em", cursor: "pointer" }}>CLEAR HISTORY</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const ghostBtn = { background: "var(--panel-2)", border: "1px solid var(--border-2)", borderRadius: 6, padding: "0.5rem 0.9rem", color: "var(--text-muted)", fontSize: "0.7rem", fontFamily: "inherit", letterSpacing: "0.08em", cursor: "pointer" };
