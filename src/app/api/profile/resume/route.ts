import { AiError, aiReady } from "@/lib/ai";
import { summariseProfile } from "@/lib/ai/tutor";
import { route } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { MAX_RESUME_BYTES, plainSummary, readResume } from "@/lib/resume";
import { store } from "@/lib/store";
import type { User } from "@/lib/types";

/** The PDF is read in memory and thrown away; only the summary is saved. */
export const POST = route(async (request) => {
  const user = await apiUser();
  const tooBig = new ApiError(413, "Keep the resume under 2 MB.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_RESUME_BYTES + 10_000) throw tooBig;
  const file = (await request.formData().catch(() => null))?.get("resume");
  if (!(file instanceof File)) throw new ApiError(400, "Choose a PDF file.");
  if (file.size > MAX_RESUME_BYTES) throw tooBig;

  const resumeText = await readResume(new Uint8Array(await file.arrayBuffer()));
  let result = plainSummary(user, resumeText);
  let source: "ai" | "form" = "form";
  let notice: string | undefined;
  if (aiReady(user)) {
    try {
      result = await summariseProfile(user, { resumeText, ...user.profile });
      source = "ai";
    } catch (error) {
      if (!(error instanceof AiError)) throw error;
      notice = error.message;
    }
  }

  await store.update<User>("users", { id: user.id }, (current) => {
    const next = current!;
    next.profile = { ...next.profile, summary: result.summary, summarySource: source };
    return next;
  });
  return { summary: result.summary, suggestedLevel: result.level, source, notice };
});
