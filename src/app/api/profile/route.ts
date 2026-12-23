import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { store } from "@/lib/store";
import { EXPERIENCE, LANGUAGES, LEVELS, type User } from "@/lib/types";

export const PUT = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 10_000);
  const name = text(data.name, "Name", 60, 2);
  const experience = pick(data.experience, EXPERIENCE, "Experience");
  const language = pick(data.language, LANGUAGES, "Language");
  const level = pick(data.level, LEVELS, "Level");
  const summary = text(data.summary, "Summary", 1000);

  await store.update<User>("users", { id: user.id }, (current) => {
    const next = current!;
    const source = summary === next.profile.summary ? next.profile.summarySource : summary ? "edited" : "";
    next.name = name;
    next.profile = { experience, language, level, summary, summarySource: source };
    return next;
  });
  return { ok: true };
});
