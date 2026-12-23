// Solved counts, streak and badges. Badges count built-in questions only.
import type { Attempt, Difficulty, Question } from "./types";

export type Badge = { id: string; title: string; detail: string; earned: boolean; progress: number; goal: number };

export type Progress = {
  solvedSlugs: string[];
  solved: number;
  customSolved: number;
  total: number;
  byDifficulty: Record<Difficulty, { solved: number; total: number }>;
  byTopic: { topic: string; solved: number; total: number }[];
  streak: number;
  activeDays: string[];
  badges: Badge[];
};

/** YYYY-MM-DD in a time zone given as `Date.getTimezoneOffset()` minutes. */
export function localDay(date: Date, tzOffsetMinutes: number): string {
  return new Date(date.getTime() - tzOffsetMinutes * 60_000).toISOString().slice(0, 10);
}

function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/** Consecutive active days ending today, or yesterday if today has nothing yet. */
export function streakLength(days: Iterable<string>, today: string): number {
  const active = new Set(days);
  let day = active.has(today) ? today : previousDay(today);
  let length = 0;
  for (; active.has(day); day = previousDay(day)) length++;
  return length;
}

export function computeProgress(attempts: Attempt[], questions: Question[], today: string): Progress {
  const builtIn = new Map(questions.map((question) => [question.slug, question]));
  const solvedAttempts = attempts.filter((attempt) => attempt.solved);
  const solved = solvedAttempts.filter((attempt) => builtIn.has(attempt.slug));
  const solvedSet = new Set(solved.map((attempt) => attempt.slug));

  const byDifficulty: Progress["byDifficulty"] = {
    easy: { solved: 0, total: 0 },
    medium: { solved: 0, total: 0 },
    hard: { solved: 0, total: 0 },
  };
  const topics = new Map<string, { topic: string; solved: number; total: number }>();
  for (const question of questions) {
    const done = solvedSet.has(question.slug) ? 1 : 0;
    byDifficulty[question.difficulty].total++;
    byDifficulty[question.difficulty].solved += done;
    const topic = topics.get(question.topic) ?? { topic: question.topic, solved: 0, total: 0 };
    topic.total++;
    topic.solved += done;
    topics.set(question.topic, topic);
  }

  const activeDays = [...new Set(attempts.flatMap((attempt) => attempt.activeDays))].sort();
  const streak = streakLength(activeDays, today);
  const top20 = questions.filter((question) => question.banks.includes("top20"));
  const top20Solved = top20.filter((question) => solvedSet.has(question.slug)).length;
  const unaided = solved.filter((attempt) => attempt.solvedHintLevel === 0).length;

  const badge = (id: string, title: string, detail: string, value: number, goal: number): Badge => ({
    id,
    title,
    detail,
    goal,
    progress: Math.min(value, goal),
    earned: value >= goal,
  });

  return {
    solvedSlugs: [...solvedSet],
    solved: solvedSet.size,
    customSolved: solvedAttempts.length - solved.length,
    total: questions.length,
    byDifficulty,
    byTopic: [...topics.values()],
    streak,
    activeDays,
    badges: [
      badge("first", "First solve", "Solve one question", solvedSet.size, 1),
      badge("five", "Five down", "Solve 5 questions", solvedSet.size, 5),
      badge("ten", "Ten down", "Solve 10 questions", solvedSet.size, 10),
      badge("top20", "Top 20 complete", "Solve every must-solve", top20Solved, top20.length),
      badge("unaided", "No hints", "Solve 3 without a hint", unaided, 3),
      badge("streak3", "Three days", "3-day streak", streak, 3),
      badge("streak7", "Seven days", "7-day streak", streak, 7),
    ],
  };
}
