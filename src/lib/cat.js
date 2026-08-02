import { BLUEPRINT_WEIGHTS } from "../data/domains.js";

// Fisher–Yates shuffle (returns a new array).
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Simplified Computer-Adaptive-Testing pick: choose the next unanswered
// question, steering difficulty toward the candidate's running accuracy.
export function selectNextQuestion(pool, answeredIds, answerHistory) {
  const answered = new Set(answeredIds);
  const available = pool.filter((q) => !answered.has(q.id));
  if (!available.length) return null;

  const correct = answerHistory.filter(Boolean).length;
  const total = answerHistory.length;
  const acc = total === 0 ? 0.5 : correct / total;

  let targetDiff;
  if (acc > 0.7) targetDiff = 3;
  else if (acc > 0.45) targetDiff = 2;
  else targetDiff = 1;

  const atDiff = available.filter((q) => q.diff === targetDiff);
  const pool2 = atDiff.length >= 3 ? atDiff : available;
  const candidates = shuffle(pool2).slice(0, 5);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

// Assemble one exam: a blueprint-weighted, non-repeating subset of `count`
// questions drawn from the full bank. With a bank larger than `count`, every
// build yields a fresh mix, so retakes are no longer the same questions.
export function buildExam(bank, count = 100, weights = BLUEPRINT_WEIGHTS) {
  const byDomain = {};
  for (const q of bank) (byDomain[q.domain] ||= []).push(q);

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const picked = [];
  const seen = new Set();

  for (const [domain, w] of Object.entries(weights)) {
    const pool = shuffle(byDomain[domain] || []);
    const target = Math.round((w / totalWeight) * count);
    for (let i = 0; i < Math.min(target, pool.length); i++) {
      picked.push(pool[i]);
      seen.add(pool[i].id);
    }
  }

  // Rounding can leave us a couple short/over — top up from the rest, then trim.
  if (picked.length < count) {
    const rest = shuffle(bank.filter((q) => !seen.has(q.id)));
    for (const q of rest) {
      if (picked.length >= count) break;
      picked.push(q);
      seen.add(q.id);
    }
  }

  return shuffle(picked).slice(0, count);
}

// Filter the bank to a single domain (or return all for "mixed").
export function questionsForDomain(bank, domain) {
  if (!domain || domain === "Mixed") return bank;
  return bank.filter((q) => q.domain === domain);
}
