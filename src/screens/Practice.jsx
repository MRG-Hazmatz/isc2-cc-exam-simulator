import { useState, useEffect, useCallback } from "react";
import { DOMAINS, DOMAIN_COLORS, DOMAIN_SHORT } from "../data/domains.js";
import { shuffle, questionsForDomain } from "../lib/cat.js";
import QuestionView from "../components/QuestionView.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const KEY_MAP = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
const SIZES = [10, 20, "All"];

export default function Practice({ bank, initialDomain, onHome, theme, onToggleTheme }) {
  const [size, setSize] = useState(20);
  const [domain, setDomain] = useState(null);
  const [questions, setQuestions] = useState(null); // null = still on picker
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // idx -> selected option

  const start = useCallback((d, s) => {
    const pool = questionsForDomain(bank, d);
    if (!pool.length) return; // nothing to drill — stay on the picker
    const count = s === "All" ? pool.length : Math.min(s, pool.length);
    setDomain(d);
    setQuestions(shuffle(pool).slice(0, count));
    setIdx(0);
    setAnswers({});
  }, [bank]);

  // If launched targeting a domain (e.g. "practice weakest"), skip the picker.
  useEffect(() => {
    if (initialDomain) start(initialDomain, 20);
  }, [initialDomain, start]);

  const selectAnswer = useCallback((opt) => {
    setAnswers((a) => (a[idx] !== undefined ? a : { ...a, [idx]: opt }));
  }, [idx]);

  const go = useCallback((delta) => {
    setIdx((i) => Math.max(0, Math.min((questions?.length || 1) - 1, i + delta)));
  }, [questions]);

  // Keyboard: A/B/C/D select, arrows navigate.
  useEffect(() => {
    if (!questions) return;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k in KEY_MAP) {
        const q = questions[idx];
        if (answers[idx] === undefined && KEY_MAP[k] < q.opts.length) selectAnswer(KEY_MAP[k]);
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [questions, idx, answers, selectAnswer, go]);

  // ── Picker ────────────────────────────────────────────────────────────────
  if (!questions) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: "2rem 1rem" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <button onClick={onHome} style={ghostBtn}>← HOME</button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>

          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <div style={{ fontSize: "0.7rem", letterSpacing: "0.25em", color: "var(--accent)", marginBottom: "0.4rem" }}>PRACTICE MODE</div>
            <h1 style={{ fontSize: "clamp(1.4rem,3.5vw,2rem)", margin: 0, color: "var(--text-bright)" }}>Drill by domain</h1>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "0.35rem" }}>Untimed · instant feedback · move freely between questions</div>
          </div>

          <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
            <div style={{ fontSize: "0.6rem", color: "var(--text-dimmer)", letterSpacing: "0.15em", marginBottom: "0.5rem" }}>SESSION LENGTH</div>
            <div style={{ display: "inline-flex", gap: "0.4rem" }}>
              {SIZES.map((s) => (
                <button key={s} onClick={() => setSize(s)} style={{ ...pill, background: size === s ? "var(--accent)" : "var(--panel)", color: size === s ? "var(--accent-ink)" : "var(--text-muted)", borderColor: size === s ? "var(--accent)" : "var(--border)" }}>{s}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: "0.6rem" }}>
            <button onClick={() => start("Mixed", size)} style={{ ...domainCard, borderColor: "var(--accent)" }}>
              <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-bright)" }}>🎲 Mixed</div>
              <div style={{ fontSize: "0.62rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>All domains · {bank.length} Q pool</div>
            </button>
            {DOMAINS.map((d) => {
              const color = DOMAIN_COLORS[d];
              const n = questionsForDomain(bank, d).length;
              return (
                <button key={d} onClick={() => start(d, size)} style={{ ...domainCard, borderColor: `${color}40` }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color }}>{DOMAIN_SHORT[d]}</div>
                  <div style={{ fontSize: "0.62rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{n} questions</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── Session ───────────────────────────────────────────────────────────────
  const q = questions[idx];
  const revealed = answers[idx] !== undefined;
  const answered = Object.keys(answers).length;
  const score = Object.entries(answers).filter(([i, sel]) => questions[i].ans === sel).length;
  const color = DOMAIN_COLORS[q.domain] || "var(--accent)";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "var(--panel-2)", borderBottom: "1px solid var(--border)", padding: "0.75rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <button onClick={() => setQuestions(null)} style={ghostBtnSm}>← MENU</button>
          <div style={{ fontSize: "0.65rem", padding: "0.2rem 0.5rem", borderRadius: 4, background: `${color}20`, color, border: `1px solid ${color}40` }}>{domain === "Mixed" ? "MIXED" : DOMAIN_SHORT[q.domain]}</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text)" }}>Q {idx + 1} / {questions.length}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Score <span style={{ color: "var(--good)", fontWeight: 700 }}>{score}</span>/<span>{answered}</span></div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
        <div key={idx} className="fade-in" style={{ maxWidth: 680, width: "100%" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-dimmer)", marginBottom: "1rem", letterSpacing: "0.1em" }}>QUESTION {idx + 1}</div>
          <QuestionView question={q} selected={answers[idx] ?? null} revealed={revealed} onSelect={selectAnswer} />

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "space-between" }}>
            <button onClick={() => go(-1)} disabled={idx === 0} style={navBtn}>← PREV</button>
            {idx === questions.length - 1 ? (
              <button onClick={() => setQuestions(null)} style={{ ...navBtn, background: "var(--accent)", color: "var(--accent-ink)", border: "none", fontWeight: 700 }}>FINISH SESSION</button>
            ) : (
              <button onClick={() => go(1)} style={navBtn}>NEXT →</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const ghostBtn = { background: "var(--panel-2)", border: "1px solid var(--border-2)", borderRadius: 6, padding: "0.5rem 0.9rem", color: "var(--text-muted)", fontSize: "0.7rem", fontFamily: "inherit", letterSpacing: "0.08em", cursor: "pointer" };
const ghostBtnSm = { ...ghostBtn, padding: "0.3rem 0.6rem", fontSize: "0.62rem" };
const navBtn = { background: "var(--panel-2)", border: "1px solid var(--border-2)", borderRadius: 6, padding: "0.6rem 1.2rem", color: "var(--text-muted)", fontSize: "0.75rem", fontFamily: "inherit", letterSpacing: "0.05em", cursor: "pointer" };
const pill = { border: "1px solid var(--border)", borderRadius: 20, padding: "0.35rem 0.9rem", fontSize: "0.7rem", fontFamily: "inherit", cursor: "pointer" };
const domainCard = { background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "0.9rem", textAlign: "left", cursor: "pointer", color: "var(--text)" };
