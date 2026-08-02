// The five ISC2 CC exam domains, their display colors, short labels, and the
// official exam-blueprint weighting (percent of the real exam per domain).

export const DOMAINS = [
  "Security Principles",
  "BC/DR & Incident Response",
  "Access Controls",
  "Network Security",
  "Security Operations",
];

export const DOMAIN_COLORS = {
  "Security Principles": "#3b82f6",
  "BC/DR & Incident Response": "#f59e0b",
  "Access Controls": "#10b981",
  "Network Security": "#8b5cf6",
  "Security Operations": "#ef4444",
};

export const DOMAIN_SHORT = {
  "Security Principles": "SEC PRINCIPLES",
  "BC/DR & Incident Response": "BC/DR & IR",
  "Access Controls": "ACCESS CTRL",
  "Network Security": "NETWORK SEC",
  "Security Operations": "SEC OPS",
};

// Official ISC2 CC exam blueprint weights (percentages, sum to 100).
export const BLUEPRINT_WEIGHTS = {
  "Security Principles": 26,
  "BC/DR & Incident Response": 10,
  "Access Controls": 22,
  "Network Security": 24,
  "Security Operations": 18,
};
