import "server-only";
import { store } from "./store";
import type { Attempt, Language } from "./types";

export function emptyAttempt(userId: string, slug: string, language: Language): Attempt {
  return {
    userId,
    slug,
    language,
    code: {},
    understanding: { done: false, tries: 0, text: "" },
    dryRun: { done: false },
    hintLevel: 0,
    hints: [],
    solved: false,
    activeDays: [],
    submissions: 0,
    updatedAt: new Date().toISOString(),
  };
}

export const listAttempts = (userId: string) => store.find<Attempt>("attempts", { userId });

export const readAttempt = async (userId: string, slug: string, language: Language) =>
  (await store.findOne<Attempt>("attempts", { userId, slug })) ?? emptyAttempt(userId, slug, language);

/**
 * Changes one attempt. The change is applied to the latest saved copy, so a slow AI call
 * cannot overwrite code the student typed in the meantime.
 */
export function changeAttempt(userId: string, slug: string, language: Language, change: (attempt: Attempt) => void) {
  return store.update<Attempt>("attempts", { userId, slug }, (current) => {
    const attempt = current ?? emptyAttempt(userId, slug, language);
    change(attempt);
    attempt.updatedAt = new Date().toISOString();
    return attempt;
  });
}
