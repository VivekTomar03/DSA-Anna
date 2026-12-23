import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { findQuestion } from "@/lib/content";
import { ApiError } from "@/lib/errors";
import { grade } from "@/lib/grade";
import { recordRun } from "@/lib/practice";
import { LANGUAGES } from "@/lib/types";

export const POST = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 100_000);
  const slug = text(data.slug, "Question", 200, 1);
  const language = pick(data.language, LANGUAGES, "Language");
  const mode = pick(data.mode, ["run", "submit"] as const, "Mode");
  const code = typeof data.code === "string" ? data.code : "";
  if (!code.trim()) throw new ApiError(400, "Write some code first.");
  if (code.length > 20_000) throw new ApiError(400, "The code is too long (max 20000 characters).");

  const question = await findQuestion(slug, user.id);
  if (!question) throw new ApiError(404, "That question does not exist.");

  // Mock tests submit through their own route; a mock "run" leaves practice history alone.
  if (data.mock) {
    if (mode !== "run") throw new ApiError(400, "Submit mock answers from the mock test.");
    return { report: await grade(question, language, code, "run") };
  }

  const report = await grade(question, language, code, mode);
  const tzOffset = Number.isFinite(data.tzOffset) ? Math.max(-840, Math.min(840, data.tzOffset as number)) : 0;
  const attempt = await recordRun(user, question, language, code, mode, report, tzOffset);
  return { report, attempt };
});
