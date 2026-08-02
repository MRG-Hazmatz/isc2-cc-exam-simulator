// Shared question renderer used by both the timed Exam and untimed Practice.
// `revealed` shows the correct/incorrect coloring and the explanation.
const LETTERS = ["A", "B", "C", "D"];

export default function QuestionView({ question, selected, revealed, onSelect }) {
  return (
    <>
      <div
        style={{
          fontSize: "clamp(0.9rem,2.2vw,1.05rem)",
          lineHeight: 1.7,
          color: "var(--text-bright)",
          marginBottom: "1.5rem",
          background: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "1.25rem 1.5rem",
        }}
      >
        {question.q}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.5rem" }}>
        {question.opts.map((opt, i) => {
          let bg = "var(--panel)";
          let border = "1px solid var(--border)";
          let color = "var(--text-soft)";
          let badge = "var(--text-dimmer)";
          if (revealed) {
            if (i === question.ans) {
              bg = "var(--good-bg)";
              border = "1px solid var(--good)";
              color = "var(--good-text)";
              badge = "var(--good)";
            } else if (i === selected) {
              bg = "var(--bad-bg)";
              border = "1px solid var(--bad)";
              color = "var(--bad-text)";
              badge = "var(--bad)";
            }
          } else if (selected === i) {
            bg = "var(--select-bg)";
            border = "1px solid var(--select-border)";
            color = "var(--select-text)";
            badge = "var(--select-border)";
          }

          return (
            <button
              key={i}
              onClick={() => !revealed && onSelect(i)}
              disabled={revealed}
              aria-pressed={selected === i}
              style={{
                background: bg,
                border,
                borderRadius: 6,
                padding: "0.8rem 1rem",
                textAlign: "left",
                cursor: revealed ? "default" : "pointer",
                color,
                fontSize: "0.85rem",
                lineHeight: 1.5,
                transition: "all 0.15s",
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
              }}
              onMouseOver={(e) => {
                if (!revealed && selected !== i) {
                  e.currentTarget.style.borderColor = "var(--border-2)";
                  e.currentTarget.style.background = "var(--hover-bg)";
                }
              }}
              onMouseOut={(e) => {
                if (!revealed && selected !== i) {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.background = "var(--panel)";
                }
              }}
            >
              <span style={{ color: badge, minWidth: 20, fontWeight: 700, fontSize: "0.7rem", paddingTop: "0.1rem" }}>
                {LETTERS[i]}.
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {revealed && (
        <div
          style={{
            background: "var(--good-bg)",
            border: "1px solid var(--good)",
            borderRadius: 6,
            padding: "0.9rem 1.1rem",
            marginBottom: "1.25rem",
            fontSize: "0.8rem",
            color: "var(--good-text)",
            lineHeight: 1.6,
          }}
        >
          <span style={{ color: "var(--good)", fontWeight: 700 }}>EXPLANATION: </span>
          {question.exp}
        </div>
      )}
    </>
  );
}
