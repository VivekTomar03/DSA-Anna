// A timed test of five questions, with no hints and no steps.
import "server-only";
import { listAttempts } from "./attempts";
import { builtInQuestions } from "./content";
import { newId } from "./crypto";
import { ApiError } from "./errors";
import { grade } from "./grade";
import { recordRun } from "./practice";
import { store } from "./store";
import type { Difficulty, Language, Level, Mock, Question, User } from "./types";

const MIX: Record<Level, Record<Difficulty, number>> = {
  beginner: { easy: 3, medium: 2, hard: 0 },
  intermediate: { easy: 2, medium: 3, hard: 0 },
  advanced: { easy: 1, medium: 3, hard: 1 },
};

const shuffle = <T>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** Unsolved questions first; if a level runs short, fill from the others. */
export function pickQuestions(questions: Question[], solved: Set<string>, level: Level, count = 5): string[] {
  const pool = shuffle(questions.filter((q) => q.testCases?.length)).sort(
    (a, b) => Number(solved.has(a.slug)) - Number(solved.has(b.slug)),
  );
  const picked: Question[] = [];
  for (const difficulty of ["easy", "medium", "hard"] as const) {
    picked.push(...pool.filter((q) => q.difficulty === difficulty).slice(0, MIX[level][difficulty]));
  }
  for (const question of pool) {
    if (picked.length >= count) break;
    if (!picked.includes(question)) picked.push(question);
  }
  return picked.slice(0, count).map((q) => q.slug);
}

export const listMocks = async (userId: string) =>
  (await store.find<Mock>("mocks", { userId })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export async function getMock(userId: string, id: string): Promise<Mock> {
  const mock = await store.findOne<Mock>("mocks", { userId, id });
  if (!mock) throw new ApiError(404, "That mock test does not exist.");
  return mock;
}

export const isOver = (mock: Mock) => Boolean(mock.finishedAt) || Date.parse(mock.endsAt) < Date.now();

export async function createMock(user: User, durationMin: 60 | 90): Promise<Mock> {
  const running = (await listMocks(user.id)).find((mock) => !isOver(mock));
  if (running) return running;
  const solved = new Set((await listAttempts(user.id)).filter((a) => a.solved).map((a) => a.slug));
  const slugs = pickQuestions(await builtInQuestions(), solved, user.profile.level);
  if (!slugs.length) throw new ApiError(400, "There are no questions with test cases yet.");
  const now = Date.now();
  const mock: Mock = {
    id: newId(),
    userId: user.id,
    slugs,
    createdAt: new Date(now).toISOString(),
    durationMin,
    endsAt: new Date(now + durationMin * 60_000).toISOString(),
    results: {},
    code: {},
  };
  return store.update<Mock>("mocks", { id: mock.id }, () => mock);
}

export async function submitMockAnswer(
  user: User,
  id: string,
  input: { slug: string; language: Language; code: string; tzOffset: number },
) {
  const mock = await getMock(user.id, id);
  // A small grace period covers the time the request takes to arrive.
  if (mock.finishedAt || Date.parse(mock.endsAt) + 15_000 < Date.now()) throw new ApiError(400, "This mock test is over.");
  if (!mock.slugs.includes(input.slug)) throw new ApiError(400, "That question is not part of this test.");
  const question = (await builtInQuestions()).find((item) => item.slug === input.slug)!;

  const report = await grade(question, input.language, input.code, "submit");
  if (report.status === "unavailable") return { report, mock };

  const updated = await store.update<Mock>("mocks", { userId: user.id, id }, (current) => {
    const next = current!;
    next.code[input.slug] = { ...next.code[input.slug], [input.language]: input.code };
    const best = next.results[input.slug];
    if (!best || report.passed >= best.passed) {
      next.results[input.slug] = {
        passed: report.passed,
        total: report.total,
        solved: report.status === "accepted",
        submittedAt: new Date().toISOString(),
      };
    }
    return next;
  });
  if (report.status === "accepted") {
    await recordRun(user, question, input.language, input.code, "submit", report, input.tzOffset);
  }
  return { report, mock: updated };
}

export async function finishMock(userId: string, id: string): Promise<Mock> {
  const mock = await getMock(userId, id);
  if (mock.finishedAt) return mock;
  return store.update<Mock>("mocks", { userId, id }, (current) => {
    const next = current!;
    next.finishedAt = new Date(Math.min(Date.now(), Date.parse(next.endsAt))).toISOString();
    return next;
  });
}
