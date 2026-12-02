export const POLICY_KEYS = [
  "open",
  "salary",
  "training",
  "career",
  "stability",
] as const;

export type PolicyKey = (typeof POLICY_KEYS)[number];
