export const PREP_PROMPTS = [
  {
    key: "why",
    label: "Why this role",
    hint: "What in the posting and company notes makes this worth pursuing?",
  },
  {
    key: "star-problem",
    label: "STAR: a hard problem",
    hint: "Situation, task, action, result. Keep it to two minutes.",
  },
  {
    key: "star-conflict",
    label: "STAR: a disagreement",
    hint: "How you handled conflict without losing the outcome.",
  },
  {
    key: "star-impact",
    label: "STAR: impact you owned",
    hint: "A result you can defend with numbers or a clear before/after.",
  },
  {
    key: "questions",
    label: "Questions to ask",
    hint: "Team, stack, success in the first 90 days, next steps.",
  },
] as const;

export type PrepPromptKey = (typeof PREP_PROMPTS)[number]["key"];
