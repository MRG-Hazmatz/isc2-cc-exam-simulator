import { useState, useEffect, useRef, useCallback } from "react";
import { DOMAIN_COLORS, DOMAIN_SHORT } from "../data/domains.js";
import { buildExam, selectNextQuestion } from "../lib/cat.js";
import { formatTime } from "../lib/time.js";
import QuestionView from "../components/QuestionView.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const KEY_MAP = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };

export default function Exam({ bank, config, instantFeedback, onComplete, onQuit, theme, onToggleTheme }) {
  const totalSeconds = config.minutes * 60;
  const [pool] = useState(() => buildExam(bank, config.questionCount));
  const [currentQ, setCurrentQ] = useState(null);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [answeredIds, setAnsweredIds] = useState([]);
  const [answerHistory, setAnswerHistory] = useState([]);
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [timerActive, setTimerActive] = useState(false);

  const finishedRef = useRef(false);
  const timeLeftRef = useRef(totalSeconds);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  // Pick the first (easy) question and start the clock, once.
  useEffect(() => {
    if (!pool.length) return;
    const easy = pool.filter((q) => q.diff === 1);
    const src = easy.length ? easy : pool;
    setCurrentQ(src[Math.floor(Math.random() * src.length)]);
    setTimerActive(true);
  }, [pool]);

  const finish = useCallback(
    (qh, ah) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setTimerActive(false);
      onComplete({ questionHistory: qh, answerHistory: ah, elapsed: totalSeconds - timeLeftRef.current });
    },
    [onComplete, totalSeconds],
  );

  // Countdown.
  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  // Time's up.
  useEffect(() => {
    if (timerActive && timeLeft === 0) finish(questionHistory, answerHistory);
  }, [timeLeft, timerActive, finish, questionHistory, answerHistory]);

  // Move to the next question, or end the exam if this was the last one.
  const advance = useCallback(
    (ids, qh, ah) => {
      if (ids.length >= pool.length) {
        finish(qh, ah);
        return;
      }
      setCurrentQ(selectNextQuestion(pool, ids, ah));
      setSelected(null);
      setConfirmed(false);
    },
    [pool, finish],
  );

  const confirmAnswer = useCallback(() => {
    if (selected === null || confirmed || !currentQ) return;
    const isCorrect = selected === currentQ.ans;
    const newAH = [...answerHistory, isCorrect];
    const newIds = [...answeredIds, currentQ.id];
    const newQH = [...questionHistory, { q: currentQ, selected, correct: isCorrect }];
    setAnswerHistory(newAH);
    setAnsweredIds(newIds);
    setQuestionHistory(newQH);

    if (instantFeedback) {
      // Reveal the answer and let the candidate read the explanation at their pace.
      setConfirmed(true);
    } else {
      // Strict exam simulation: no feedback, straight to the next question.
      advance(newIds, newQH, newAH);
    }
  }, [selected, confirmed, currentQ, answerHistory, answeredIds, questionHistory, instantFeedback, advance]);

  const nextQuestion = useCallback(() => {
    advance(answeredIds, questionHistory, answerHistory);
  }, [advance, answeredIds, questionHistory, answerHistory]);

  // Keyboard: A/B/C/D (or 1-4) to select, Enter to confirm / continue.
  useEffect(() => {
    const onKey = (e) => {
      if (!currentQ) return;
      const k = e.key.toLowerCase();
      if (!confirmed && k in KEY_MAP) {
        if (KEY_MAP[k] < currentQ.opts.length) setSelected(KEY_MAP[k]);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (confirmed) nextQuestion();
        else if (selected !== null) confirmAnswer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmed, selected, currentQ, confirmAnswer, nextQuestion]);

  // Defensive: an empty bank would otherwise leave a permanently blank screen.
  if (!pool.length) {
    return (
      <div style={emptyWrap}>
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📭</div>
          <h1 style={{ fontSize: "1rem", color: "var(--text-bright)", margin: "0 0 0.5rem" }}>
            No questions available
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
            The question bank appears to be empty, so an exam can’t be assembled.
          </p>
          <button onClick={onQuit} style={{ ...ghostBtn, marginTop: "1.25rem" }}>
            ← BACK TO START
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const qNum = questionHistory.length + (confirmed ? 0 : 1);
  const answeredCount = questionHistory.length;
  const prog = (answeredCount / pool.length) * 100;
  const domColor = DOMAIN_COLORS[currentQ.domain] || "var(--accent)";
  const timerColor = timeLeft < 600 ? "var(--bad)" : timeLeft < 1800 ? "var(--warn)" : "var(--accent)";
  const correctCount = answerHistory.filter(Boolean).length;
  const isLast = answeredCount >= pool.length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ background: "var(--panel-2)", borderBottom: "1px solid var(--border)", padding: "0.75rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "var(--text-dimmer)" }}>ISC2 CC MOCK</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text)" }}>
            Q {Math.min(qNum || 1, pool.length)} of {pool.length}
          </div>
          <div style={{ fontSize: "0.65rem", padding: "0.2rem 0.5rem", borderRadius: 4, background: `${domColor}20`, color: domColor, border: `1px solid ${domColor}40` }}>
            {DOMAIN_SHORT[currentQ.domain]}
          </div>
          <div style={{ fontSize: "0.65rem", color: "var(--text-dimmer)" }} title={`Difficulty ${currentQ.diff} of 3`}>
            {"●".repeat(currentQ.diff)}
            {"○".repeat(3 - currentQ.diff)}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <div
            aria-label={`Time remaining ${formatTime(timeLeft)}`}
            style={{ fontSize: "1rem", fontWeight: 700, color: timerColor, letterSpacing: "0.1em", fontVariantNumeric: "tabular-nums" }}
          >
            {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: "var(--border)" }}>
        <div style={{ height: "100%", width: `${prog}%`, background: "var(--accent)", transition: "width 0.35s ease" }} />
      </div>

      {/* Question */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
        <div key={currentQ.id} className="fade-in" style={{ maxWidth: 680, width: "100%" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-dimmer)", marginBottom: "1rem", letterSpacing: "0.1em" }}>
            QUESTION {Math.min(qNum || 1, pool.length)}
          </div>

          <QuestionView question={currentQ} selected={selected} revealed={confirmed} onSelect={setSelected} />

          {!confirmed ? (
            <button
              onClick={confirmAnswer}
              disabled={selected === null}
              style={{
                width: "100%",
                background: selected !== null ? "var(--accent)" : "var(--border)",
                color: selected !== null ? "var(--accent-ink)" : "var(--text-dimmer)",
                border: "none",
                borderRadius: 6,
                padding: "0.85rem",
                fontSize: "0.85rem",
                fontWeight: 700,
                fontFamily: "inherit",
                letterSpacing: "0.1em",
                cursor: selected !== null ? "pointer" : "default",
                transition: "all 0.2s",
              }}
            >
              {selected === null ? "SELECT AN ANSWER  ( A · B · C · D )" : "CONFIRM ANSWER  ( ↵ )"}
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              autoFocus
              style={{
                width: "100%",
                background: "var(--accent)",
                color: "var(--accent-ink)",
                border: "none",
                borderRadius: 6,
                padding: "0.85rem",
                fontSize: "0.85rem",
                fontWeight: 700,
                fontFamily: "inherit",
                letterSpacing: "0.1em",
                cursor: "pointer",
              }}
            >
              {isLast ? "FINISH EXAM  ( ↵ )" : "NEXT QUESTION  ( ↵ )"}
            </button>
          )}
        </div>
      </div>

      {/* Footer stats */}
      <div style={{ background: "var(--panel-2)", borderTop: "1px solid var(--border)", padding: "0.6rem 1.5rem", display: "flex", gap: "1.5rem", justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
        {[
          ["ANSWERED", answeredCount],
          ["CORRECT", correctCount],
          ["ACCURACY", answeredCount ? `${Math.round((correctCount / answeredCount) * 100)}%` : "—"],
        ].map(([label, val]) => (
          <div key={label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: "0.6rem", color: "var(--text-dimmer)", letterSpacing: "0.1em" }}>{label}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text)", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{val}</div>
          </div>
        ))}
        <button
          onClick={() => {
            if (window.confirm("End the exam now? Your answers so far will be scored.")) {
              finish(questionHistory, answerHistory);
            }
          }}
          style={{ fontSize: "0.6rem", color: "var(--text-dimmer)", background: "none", border: "1px solid var(--border)", borderRadius: 4, padding: "0.25rem 0.6rem", cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em" }}
        >
          END EXAM
        </button>
      </div>
    </div>
  );
}

const emptyWrap = {
  minHeight: "100vh",
  background: "var(--bg)",
  color: "var(--text)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "2rem 1rem",
};

const ghostBtn = {
  background: "var(--panel-2)",
  border: "1px solid var(--border-2)",
  borderRadius: 6,
  padding: "0.6rem 1.1rem",
  color: "var(--text-muted)",
  fontSize: "0.72rem",
  fontFamily: "inherit",
  letterSpacing: "0.08em",
  cursor: "pointer",
};
