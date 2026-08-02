import { useState, useEffect, useCallback } from "react";
import { QUESTIONS_BANK } from "./data/questions.js";
import {
  loadHistory,
  saveResult,
  loadTheme,
  saveTheme,
  clearHistory,
  loadFeedbackMode,
  saveFeedbackMode,
} from "./lib/storage.js";
import Intro from "./screens/Intro.jsx";
import Exam from "./screens/Exam.jsx";
import Results from "./screens/Results.jsx";
import Practice from "./screens/Practice.jsx";
import Progress from "./screens/Progress.jsx";

// Exam parameters, and optional personalization for the intro card.
// Personalize `candidate` if you like — leave `name` empty to hide the card.
export const SITE_CONFIG = {
  questionCount: 100,
  minutes: 120,
  passPercent: 70,
  candidate: { name: "", examDate: "", testCenter: "" },
};

export default function App() {
  const [view, setView] = useState("hub"); // hub | exam | results | practice | progress
  const [lastResult, setLastResult] = useState(null);
  const [practiceDomain, setPracticeDomain] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [theme, setTheme] = useState(loadTheme);
  const [instantFeedback, setInstantFeedback] = useState(loadFeedbackMode);
  // Bumping these keys forces a fresh Exam/Practice instance (new question set).
  const [examKey, setExamKey] = useState(0);
  const [practiceKey, setPracticeKey] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const toggleFeedback = () =>
    setInstantFeedback((on) => {
      saveFeedbackMode(!on);
      return !on;
    });

  const startExam = () => {
    setExamKey((k) => k + 1);
    setView("exam");
  };

  const startPractice = (domain = null) => {
    setPracticeDomain(domain);
    setPracticeKey((k) => k + 1);
    setView("practice");
  };

  const handleExamComplete = useCallback((result) => {
    const perDomain = {};
    for (const { q, correct } of result.questionHistory) {
      if (!perDomain[q.domain]) perDomain[q.domain] = { correct: 0, total: 0 };
      perDomain[q.domain].total++;
      if (correct) perDomain[q.domain].correct++;
    }
    const total = result.questionHistory.length;
    const correct = result.answerHistory.filter(Boolean).length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const entry = {
      date: new Date().toISOString(),
      mode: "exam",
      pct,
      correct,
      total,
      elapsed: result.elapsed,
      perDomain,
    };
    // Only record attempts where at least one question was answered.
    if (total > 0) setHistory(saveResult(entry));
    setLastResult({ ...result, perDomain, pct, correct, total });
    setView("results");
  }, []);

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const shared = { theme, onToggleTheme: toggleTheme };

  if (view === "exam") {
    return (
      <Exam
        key={examKey}
        bank={QUESTIONS_BANK}
        config={SITE_CONFIG}
        instantFeedback={instantFeedback}
        onComplete={handleExamComplete}
        onQuit={() => setView("hub")}
        {...shared}
      />
    );
  }

  if (view === "results" && lastResult) {
    return (
      <Results
        result={lastResult}
        config={SITE_CONFIG}
        onRetake={startExam}
        onHome={() => setView("hub")}
        onOpenProgress={() => setView("progress")}
        {...shared}
      />
    );
  }

  if (view === "practice") {
    return (
      <Practice
        key={practiceKey}
        bank={QUESTIONS_BANK}
        initialDomain={practiceDomain}
        onHome={() => setView("hub")}
        {...shared}
      />
    );
  }

  if (view === "progress") {
    return (
      <Progress
        history={history}
        onHome={() => setView("hub")}
        onStartPractice={startPractice}
        onClear={handleClearHistory}
        {...shared}
      />
    );
  }

  return (
    <Intro
      config={SITE_CONFIG}
      bankSize={QUESTIONS_BANK.length}
      history={history}
      instantFeedback={instantFeedback}
      onToggleFeedback={toggleFeedback}
      onStartExam={startExam}
      onStartPractice={startPractice}
      onOpenProgress={() => setView("progress")}
      {...shared}
    />
  );
}
