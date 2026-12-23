import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { finishMock, submitMockAnswer } from "@/lib/mock";
import { LANGUAGES } from "@/lib/types";

export const POST = route(async (request, { id, action }) => {
  const user = await apiUser();
  if (action === "finish") return { mock: await finishMock(user.id, id) };
  if (action !== "submit") throw new ApiError(404, "Unknown action.");

  const data = await body(request, 100_000);
  const code = typeof data.code === "string" ? data.code : "";
  if (!code.trim() || code.length > 20_000) throw new ApiError(400, "Write some code first (max 20000 characters).");
  return submitMockAnswer(user, id, {
    slug: text(data.slug, "Question", 200, 1),
    language: pick(data.language, LANGUAGES, "Language"),
    code,
    tzOffset: Number.isFinite(data.tzOffset) ? Math.max(-840, Math.min(840, data.tzOffset as number)) : 0,
  });
});
