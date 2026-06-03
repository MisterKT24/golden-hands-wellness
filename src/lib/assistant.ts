export type Trigger = "high-stress" | "tired" | "midday" | "post-booking";

export type Suggestion = {
  id: string;
  trigger: string;
  category: string;
  title: string;
  body: string;
  actionLabel: string | null;
  actionHref: string | null;
};

const KEYWORDS: { trigger: Trigger; words: string[] }[] = [
  { trigger: "high-stress", words: ["stress", "stressed", "overwhelm", "overwhelmed", "anxious", "anxiety", "panic", "crushing", "burnt", "burnout", "pressure"] },
  { trigger: "tired", words: ["tired", "exhausted", "sleepy", "drained", "fatigue", "fatigued", "no energy", "worn out"] },
  { trigger: "post-booking", words: ["book", "booking", "massage", "session", "appointment", "schedule"] },
];

/**
 * Choose which suggestion trigger best fits the user's message.
 * Keyword match wins; otherwise fall back to the stress band.
 */
export function pickTrigger(message: string, stressLevel: number): Trigger {
  const lower = message.toLowerCase();
  for (const { trigger, words } of KEYWORDS) {
    if (words.some(w => lower.includes(w))) return trigger;
  }
  if (stressLevel >= 5) return "high-stress";
  if (stressLevel >= 4) return "tired";
  return "midday";
}

/**
 * A short empathetic lead-in that references the chosen suggestion.
 */
export function empatheticReply(message: string, suggestion: Suggestion | null): string {
  if (!suggestion) {
    return "I hear you. Take one slow breath — you're already doing the right thing by checking in.";
  }
  const openers: Record<string, string> = {
    "high-stress": "That sounds heavy. Let's bring it down a notch.",
    "tired": "Running low is a signal, not a failure. Try this.",
    "midday": "Nice — a small reset keeps the good days good.",
    "post-booking": "Great instinct. Here's a way to make the most of it.",
  };
  const opener = openers[suggestion.trigger] ?? "Here's something that might help.";
  return `${opener} ${suggestion.title}: ${suggestion.body}`;
}
