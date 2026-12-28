/** Every tunable for "Ask about Dan" in one place. Server-only. */
export const ASSISTANT_CONFIG = {
  /** Claude Haiku 5.5: fast and low-cost; checked against Anthropic's model list, December 2026 */
  model: 'claude-haiku-5-5',
  /** Short grounded answers need no extended thinking; low effort keeps latency down */
  effort: 'low',
  maxOutputTokens: 700,
  /** Aidan's answers are spoken: 45 words, plus source ids and follow-ups */
  aidanMaxOutputTokens: 300,
  /** Longest free-text question, in characters */
  maxQuestionChars: 300,
  /** Visitor questions per conversation */
  maxTurns: 12,
  /** Each earlier turn sent back as history is capped at this many characters */
  maxHistoryChars: 4000,
  maxFollowups: 3,
  /** Per visitor (hashed IP), sliding window. Only enforced when Upstash Redis is configured. */
  rateLimit: { requests: 20, window: '10 m' },
} as const;
