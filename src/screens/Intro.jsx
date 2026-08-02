import { DOMAIN_COLORS, DOMAIN_SHORT } from "../data/domains.js";
import ThemeToggle from "../components/ThemeToggle.jsx";
import Disclaimer from "../components/Disclaimer.jsx";

const RULES = [
  ["CAT FORMAT", "The real exam uses Computer Adaptive Testing. This simulator adapts question difficulty based on your performance."],
  ["NO GOING BACK", "Once you confirm an answer in a timed exam, you CANNOT return to it. Exactly like the real exam."],
  ["100 QUESTIONS", "Each mock draws a fresh blueprint-weighted set across all 5 domains. The real exam ends at 100 questions."],
  ["120 MINUTES", "Timer starts when you begin. Pace yourself: ~72 seconds per question."],
  ["PASS THRESHOLD", "≥70% correct in this mock ≈ 700/1000 scaled score. Aim for 75%+ to give yourself a buffer."],
];

const MODES = [
  { key: "exam", icon: "⏱", title: "TIMED MOCK EXAM", desc: "100 questions · 120 min · adaptive · scored" },
  { key: "practice", icon: "📚", title: "PRACTICE MODE", desc: "Untimed · pick a domain · instant feedback" },
  { key: "progress", icon: "📈", title: "PROGRESS", desc: "Track scores & target weak domains" },
];

export default function Intro({ config, bankSize, history, instantFeedback, onToggleFeedback, onStartExam, onStartPractice, onOpenProgress, theme, onToggleTheme }) {
  const cand = config.candidate;
  const attempts = history.length;
  const best = attempts ? Math.max(...history.map((h) => h.pct)) : null;

  const handleMode = (key) => {
    if (key === "exam") onStartExam();
    else if (key === "practice") onStartPractice(null);
    else onOpenProgress();
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem 1rem 3rem" }}>
      <div style={{ maxWidth: 680, width: "100%" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.5rem" }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "0.7rem", letterSpacing: "0.3em", color: "var(--accent)", marginBottom: "0.5rem" }}>
            ISC2 CERTIFICATION EXAM SIMULATOR
          </div>
          <h1 style={{ fontSize: "clamp(1.6rem,4vw,2.4rem)", fontWeight: 700, margin: 0, color: "var(--text-bright)", letterSpacing: "-0.02em" }}>
            Certified in Cybersecurity
          </h1>
          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "0.25rem" }}>
            CC · PRACTICE SIMULATOR · {bankSize} QUESTIONS · ALL 5 DOMAINS
          </div>
        </div>

        {/* Mode selector */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem", marginBottom: "1.75rem" }}>
          {MODES.map((m) => (
            <button
              key={m.key}
              onClick={() => handleMode(m.key)}
              style={{
                background: "var(--panel)",
                border: `1px solid ${m.key === "exam" ? "var(--accent)" : "var(--border)"}`,
                borderRadius: 10,
                padding: "1.1rem 1rem",
                textAlign: "left",
                cursor: "pointer",
                color: "var(--text)",
                transition: "transform 0.12s, border-color 0.12s",
              }}
              onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "var(--accent)"; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = m.key === "exam" ? "var(--accent)" : "var(--border)"; }}
            >
              <div style={{ fontSize: "1.4rem", marginBottom: "0.4rem" }}>{m.icon}</div>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-bright)", letterSpacing: "0.05em" }}>{m.title}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.3rem", lineHeight: 1.4 }}>{m.desc}</div>
              {m.key === "progress" && attempts > 0 && (
                <div style={{ fontSize: "0.6rem", color: "var(--accent)", marginTop: "0.4rem" }}>
                  {attempts} attempt{attempts > 1 ? "s" : ""} · best {best}%
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Exam rules */}
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "1.5rem", marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "var(--warn)", marginBottom: "1rem" }}>⚠ EXAM RULES — READ CAREFULLY</div>
          {RULES.map(([title, text]) => (
            <div key={title} style={{ display: "flex", gap: "1rem", marginBottom: "0.75rem", alignItems: "flex-start" }}>
              <div style={{ fontSize: "0.6rem", color: "var(--accent)", letterSpacing: "0.1em", minWidth: 100, paddingTop: "0.15rem" }}>{title}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>{text}</div>
            </div>
          ))}
        </div>

        {/* Domain legend */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: "0.5rem", marginBottom: "1.5rem" }}>
          {Object.entries(DOMAIN_COLORS).map(([domain, color]) => (
            <div key={domain} style={{ background: "var(--panel)", border: `1px solid ${color}30`, borderRadius: 6, padding: "0.6rem 0.4rem", textAlign: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, margin: "0 auto 0.3rem" }} />
              <div style={{ fontSize: "0.55rem", color, letterSpacing: "0.05em", lineHeight: 1.3 }}>{DOMAIN_SHORT[domain]}</div>
            </div>
          ))}
        </div>

        {/* Optional personalized candidate card */}
        {cand.name && (
          <div style={{ background: "var(--panel-2)", border: "1px solid color-mix(in srgb, var(--accent) 30%, transparent)", borderRadius: 8, padding: "1rem", marginBottom: "1.5rem", textAlign: "center" }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
              Candidate: <span style={{ color: "var(--text)" }}>{cand.name}</span>
              {cand.examDate && <> &nbsp;·&nbsp; Exam: <span style={{ color: "var(--text)" }}>{cand.examDate}</span></>}
            </div>
            {cand.testCenter && (
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                Test Center: <span style={{ color: "var(--text)" }}>{cand.testCenter}</span>
              </div>
            )}
          </div>
        )}

        {/* Exam setting: study mode vs strict simulation */}
        <button
          onClick={onToggleFeedback}
          role="switch"
          aria-checked={instantFeedback}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "0.85rem 1rem",
            marginBottom: "0.75rem",
            cursor: "pointer",
            textAlign: "left",
            color: "var(--text)",
          }}
        >
          <span>
            <span style={{ fontSize: "0.72rem", color: "var(--text-bright)", letterSpacing: "0.05em", display: "block" }}>
              FEEDBACK DURING EXAM
            </span>
            <span style={{ fontSize: "0.63rem", color: "var(--text-muted)", lineHeight: 1.5, display: "block", marginTop: "0.2rem" }}>
              {instantFeedback
                ? "Study mode — see the answer and explanation after each question."
                : "Strict mode — no feedback until you finish, like the real exam."}
            </span>
          </span>
          <span
            aria-hidden="true"
            style={{
              flexShrink: 0,
              width: 44,
              height: 24,
              borderRadius: 999,
              background: instantFeedback ? "var(--accent)" : "var(--border-2)",
              position: "relative",
              transition: "background 0.2s ease",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 3,
                left: instantFeedback ? 23 : 3,
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: instantFeedback ? "var(--accent-ink)" : "var(--text-dim)",
                transition: "left 0.2s ease",
              }}
            />
          </span>
        </button>

        <button
          onClick={onStartExam}
          style={{ width: "100%", background: "var(--accent)", color: "var(--accent-ink)", border: "none", borderRadius: 6, padding: "0.9rem", fontSize: "0.9rem", fontWeight: 700, fontFamily: "inherit", letterSpacing: "0.1em", cursor: "pointer" }}
          onMouseOver={(e) => (e.currentTarget.style.opacity = "0.85")}
          onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
        >
          BEGIN TIMED MOCK EXAM →
        </button>

        <div style={{ marginTop: "2rem" }}>
          <Disclaimer />
        </div>
      </div>
    </div>
  );
}
