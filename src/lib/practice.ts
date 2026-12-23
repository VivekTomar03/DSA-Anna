// The four steps of practising a question. Every step works without AI.
import "server-only";
import { AiError, aiReady } from "./ai";
import { isSafeReply } from "./ai/guard";
import { checkDryRun, checkUnderstanding, explainQuestion, giveHint, reviewCode } from "./ai/tutor";
import type { AiImage } from "./ai/types";
import { changeAttempt, readAttempt } from "./attempts";
import { helpFor } from "./content";
import { ApiError } from "./errors";
import { localDay } from "./progress";
import { store } from "./store";
import type { AnyQuestion, Attempt, Language, RunReport, User } from "./types";

export type StepReply = { attempt: Attempt; notice?: string };

/** Runs an AI task, turning a failure into a notice so the step can continue without AI. */
async function tryAi<T>(task: () => Promise<T>): Promise<{ value?: T; notice?: string }> {
  try {
    return { value: await task() };
  } catch (error) {
    if (error instanceof AiError) return { notice: error.message };
    throw error;
  }
}

export async function submitUnderstanding(user: User, question: AnyQuestion, text: string): Promise<StepReply> {
  const before = await readAttempt(user.id, question.slug, user.profile.language);
  const ai = aiReady(user) ? await tryAi(() => checkUnderstanding(user, question, text)) : {};

  const attempt = await changeAttempt(user.id, question.slug, before.language, (current) => {
    const tries = current.understanding.tries + 1;
    const verdict = ai.value?.verdict ?? "saved";
    // Two wrong tries: stop blocking, explain the question and move on.
    const done = !ai.value || verdict === "correct" || tries >= 2 || current.understanding.done;
    current.understanding = {
      done,
      tries,
      text,
      verdict,
      feedback: ai.value?.feedback,
      explanation: done && ai.value && verdict !== "correct" ? helpFor(question).explain[user.ai.lang] : undefined,
    };
  });
  return { attempt, notice: ai.notice };
}

export type DryRunInput = { mode: "text" | "draw" | "photo"; text: string; exampleIndex: number; image?: AiImage };

export async function submitDryRun(user: User, question: AnyQuestion, input: DryRunInput): Promise<StepReply> {
  const example = question.examples?.[input.exampleIndex];
  if (question.examples?.length && !example) throw new ApiError(400, "That example does not exist.");
  const ai =
    aiReady(user) && example ? await tryAi(() => checkDryRun(user, question, example, input.text, input.image)) : {};

  const attempt = await changeAttempt(user.id, question.slug, user.profile.language, (current) => {
    const verdict = ai.value?.verdict ?? "saved";
    current.dryRun = {
      // An unreadable dry run has not happened yet.
      done: verdict !== "unclear" || current.dryRun.done,
      mode: input.mode,
      text: input.text,
      exampleIndex: input.exampleIndex,
      verdict,
      feedback: ai.value?.feedback,
    };
  });
  return { attempt, notice: ai.notice };
}

function staticHint(user: User, question: AnyQuestion, level: number, language: Language): string {
  const help = helpFor(question);
  const hint = help.hints[user.ai.lang][level - 1];
  const keyLine = help.keyLine[language];
  return level === 4 && keyLine ? `${hint}\n\n\`${keyLine}\`` : hint;
}

export async function nextHint(
  user: User,
  question: AnyQuestion,
  input: { language: Language; code: string; doubt: string },
): Promise<StepReply> {
  const before = await readAttempt(user.id, question.slug, input.language);
  const ready = aiReady(user);
  if (input.doubt && !ready) throw new ApiError(400, "Asking your own question needs an AI key. Add one in Settings.");
  if (!input.doubt && before.hintLevel >= 4) throw new ApiError(400, "You have seen all four hints.");
  // A doubt is answered at the level already reached; asking for a hint moves up one.
  const level = input.doubt ? Math.max(before.hintLevel, 1) : before.hintLevel + 1;

  const ai = ready
    ? await tryAi(() =>
        giveHint(user, question, {
          level,
          language: input.language,
          code: input.code,
          lastFailure: before.lastFailure,
          earlier: before.hints.slice(-4).map((hint) => hint.text),
          doubt: input.doubt,
        }),
      )
    : {};

  let notice = ai.notice;
  if (ready && ai.value === null) notice = "The AI reply had too much code in it, so here is the built-in hint.";

  const attempt = await changeAttempt(user.id, question.slug, input.language, (current) => {
    current.hintLevel = Math.max(current.hintLevel, level);
    current.hints.push({
      level,
      text: ai.value || staticHint(user, question, level, input.language),
      source: ai.value ? "ai" : "static",
      doubt: input.doubt || undefined,
    });
    current.hints = current.hints.slice(-30);
  });
  return { attempt, notice };
}

export async function explanation(
  user: User,
  question: AnyQuestion,
): Promise<{ text: string; source: "ai" | "static"; notice?: string }> {
  const fallback = { text: helpFor(question).explain[user.ai.lang], source: "static" as const };
  if (!aiReady(user)) return fallback;
  const key = `explain:${user.id}:${question.slug}:${user.ai.lang}:${user.profile.level}`;
  const saved = await store.findOne<{ text: string }>("cache", { key });
  if (saved) return { text: saved.text, source: "ai" };

  const ai = await tryAi(() => explainQuestion(user, question));
  if (!ai.value || !isSafeReply(ai.value, 0)) return { ...fallback, notice: ai.notice };
  await store.update<{ key: string; text: string }>("cache", { key }, () => ({ key, text: ai.value! }));
  return { text: ai.value, source: "ai" };
}

export async function review(user: User, question: AnyQuestion, language: Language, code: string): Promise<StepReply> {
  const before = await readAttempt(user.id, question.slug, language);
  if (!before.solved) throw new ApiError(400, "A review comes after the tests pass.");
  const complexity = helpFor(question).complexity;
  const ai = aiReady(user) ? await tryAi(() => reviewCode(user, question, language, code)) : {};
  const attempt = await changeAttempt(user.id, question.slug, language, (current) => {
    current.review = ai.value
      ? { text: ai.value, source: "ai", complexity }
      : { text: "", source: "static", complexity };
  });
  return { attempt, notice: ai.notice };
}

const show = (value: unknown) => JSON.stringify(value)?.slice(0, 300) ?? "nothing";

/** Saves the code and, for a submit, the result. */
export function recordRun(
  user: User,
  question: AnyQuestion,
  language: Language,
  code: string,
  mode: "run" | "submit",
  report: RunReport,
  tzOffset: number,
) {
  return changeAttempt(user.id, question.slug, language, (current) => {
    current.language = language;
    current.code[language] = code;
    const failed = report.cases.find((item) => !item.passed);
    current.lastFailure = failed
      ? failed.error
        ? `${failed.error} on input ${show(failed.input)}`
        : `input ${show(failed.input)}, expected ${show(failed.expected)}, got ${show(failed.got)}`
      : report.status === "accepted"
        ? undefined
        : report.message?.slice(0, 500);
    if (mode !== "submit" || report.status === "unavailable" || report.status === "no_tests") return;
    current.submissions++;
    if (report.status !== "accepted") return;
    if (!current.solved) {
      current.solved = true;
      current.solvedAt = new Date().toISOString();
      current.solvedHintLevel = current.hintLevel;
    }
    const day = localDay(new Date(), tzOffset);
    if (!current.activeDays.includes(day)) current.activeDays.push(day);
  });
}
