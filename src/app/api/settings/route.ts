import { savedKey } from "@/lib/ai";
import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { settingsView } from "@/lib/settings";
import { store } from "@/lib/store";
import { PROVIDERS, type User } from "@/lib/types";

export const PUT = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 5_000);
  const provider = pick(data.provider, ["off", ...PROVIDERS] as const, "Provider");
  const lang = pick(data.lang, ["hinglish", "english"] as const, "Language");
  const model = text(data.model, "Model", 120);
  if (provider !== "off") {
    if (!savedKey(user, provider)) throw new ApiError(400, "Save an API key for this provider first.");
    if (!model) throw new ApiError(400, "Choose a model.");
  }
  const updated = await store.update<User>("users", { id: user.id }, (current) => {
    const next = current!;
    next.ai = { ...next.ai, provider, model: provider === "off" ? "" : model, lang };
    return next;
  });
  return { settings: await settingsView(updated) };
});
