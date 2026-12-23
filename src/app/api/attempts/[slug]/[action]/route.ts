import type { AiImage } from "@/lib/ai/types";
import { body, pick, route, text } from "@/lib/api";
import { changeAttempt } from "@/lib/attempts";
import { apiUser } from "@/lib/auth";
import { findQuestion } from "@/lib/content";
import { ApiError } from "@/lib/errors";
import { explanation, nextHint, review, submitDryRun, submitUnderstanding } from "@/lib/practice";
import { LANGUAGES } from "@/lib/types";

const MODES = ["text", "draw", "photo"] as const;
const MAX_IMAGE = 3_000_000;

function readImage(value: unknown): AiImage {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/.exec(String(value ?? ""));
  if (!match) throw new ApiError(400, "Attach a PNG or JPEG picture.");
  if (match[2].length > MAX_IMAGE) throw new ApiError(413, "That picture is too large.");
  return { mediaType: match[1] as AiImage["mediaType"], data: match[2] };
}

const source = (value: unknown) => {
  const code = typeof value === "string" ? value : "";
  if (code.length > 20_000) throw new ApiError(400, "The code is too long (max 20000 characters).");
  return code;
};

export const POST = route(async (request, { slug, action }) => {
  const user = await apiUser();
  const question = await findQuestion(slug, user.id);
  if (!question) throw new ApiError(404, "That question does not exist.");
  const data = await body(request, action === "dryrun" ? 4_000_000 : 100_000);

  switch (action) {
    case "code": {
      const language = pick(data.language, LANGUAGES, "Language");
      const code = source(data.code);
      await changeAttempt(user.id, slug, language, (attempt) => {
        attempt.language = language;
        attempt.code[language] = code;
      });
      return { ok: true };
    }
    case "understanding":
      return submitUnderstanding(user, question, text(data.text, "Your explanation", 3000, 15));
    case "dryrun": {
      const mode = pick(data.mode, MODES, "Mode");
      const notes = text(data.text, "Your dry run", 4000, mode === "text" ? 10 : 0);
      const exampleIndex = data.exampleIndex === 1 ? 1 : 0;
      const image = mode === "text" ? undefined : readImage(data.image);
      return submitDryRun(user, question, { mode, text: notes, exampleIndex, image });
    }
    case "hint":
      return nextHint(user, question, {
        language: pick(data.language, LANGUAGES, "Language"),
        code: source(data.code),
        doubt: text(data.doubt, "Your question", 600),
      });
    case "explain":
      return explanation(user, question);
    case "review":
      return review(user, question, pick(data.language, LANGUAGES, "Language"), source(data.code));
    case "reset": {
      // Practise again from the start. Code and solved status stay.
      const attempt = await changeAttempt(user.id, slug, user.profile.language, (current) => {
        current.understanding = { done: false, tries: 0, text: "" };
        current.dryRun = { done: false };
        current.hintLevel = 0;
        current.hints = [];
      });
      return { attempt };
    }
    default:
      throw new ApiError(404, "Unknown action.");
  }
});
