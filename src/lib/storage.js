// Progress persistence via localStorage. Stores a rolling history of completed
// timed exams so the Progress screen can show trends and target weak domains.

const KEY = "cc_sim_progress_v1";
const THEME_KEY = "cc_sim_theme";
const FEEDBACK_KEY = "cc_sim_feedback";

// Reads saved attempts. Tolerates missing, unparseable, or malformed data —
// anything that isn't a well-formed array of attempts is discarded rather than
// allowed to crash the app on load.
export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a) => a && typeof a === "object" && typeof a.pct === "number" && a.perDomain,
    );
  } catch {
    return [];
  }
}

export function saveResult(entry) {
  const hist = loadHistory();
  hist.push(entry);
  try {
    localStorage.setItem(KEY, JSON.stringify(hist));
  } catch {
    /* storage full or blocked — fail silently */
  }
  return hist;
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

// Aggregate per-domain correct/total across every stored attempt.
export function aggregateDomainStats(history) {
  const agg = {};
  for (const attempt of history) {
    for (const [domain, s] of Object.entries(attempt.perDomain || {})) {
      if (!agg[domain]) agg[domain] = { correct: 0, total: 0 };
      agg[domain].correct += s.correct;
      agg[domain].total += s.total;
    }
  }
  return agg;
}

// The domain with the lowest lifetime accuracy (>= 1 answered). Null if none.
export function weakestDomain(history) {
  const agg = aggregateDomainStats(history);
  let worst = null;
  let worstPct = Infinity;
  for (const [domain, { correct, total }] of Object.entries(agg)) {
    if (total === 0) continue;
    const pct = correct / total;
    if (pct < worstPct) {
      worstPct = pct;
      worst = domain;
    }
  }
  return worst;
}

export function loadTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}

// Whether the timed exam reveals the answer + explanation after each question.
// On = study mode (default). Off = strict exam simulation, no feedback until the end.
export function loadFeedbackMode() {
  try {
    return localStorage.getItem(FEEDBACK_KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveFeedbackMode(on) {
  try {
    localStorage.setItem(FEEDBACK_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}
