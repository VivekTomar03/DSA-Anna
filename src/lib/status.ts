import type { Attempt } from "./types";

/** "solved", "tried", or nothing, per question slug. */
export function statusBySlug(attempts: Attempt[]): Record<string, "solved" | "tried" | undefined> {
  return Object.fromEntries(
    attempts.map((attempt) => [
      attempt.slug,
      attempt.solved ? "solved" : attempt.submissions || attempt.understanding.tries ? "tried" : undefined,
    ]),
  );
}
