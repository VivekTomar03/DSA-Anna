import { AiError, provider as providerFor } from "@/lib/ai";
import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { ApiError } from "@/lib/errors";
import { settingsView } from "@/lib/settings";
import { store } from "@/lib/store";
import { PROVIDERS, type User } from "@/lib/types";

/** Checks the key by listing models, then saves it encrypted and switches AI on with it. */
export const POST = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 5_000);
  const id = pick(data.provider, PROVIDERS, "Provider");
  const key = text(data.key, "API key", 300, 8);
  if (/\s/.test(key)) throw new ApiError(400, "An API key has no spaces in it.");

  const adapter = providerFor(id);
  let models;
  try {
    models = await adapter.listModels(key);
  } catch (error) {
    if (error instanceof AiError) throw new ApiError(400, error.message);
    throw error;
  }
  if (!models.length) throw new ApiError(400, "This key has no usable models.");

  const updated = await store.update<User>("users", { id: user.id }, (current) => {
    const next = current!;
    const keepModel = next.ai.provider === id && models.some((model) => model.id === next.ai.model);
    next.ai.keys[id] = { enc: encrypt(key), last4: key.slice(-4) };
    next.ai.model = keepModel ? next.ai.model : adapter.defaultModel(models);
    next.ai.provider = id;
    return next;
  });
  return { settings: await settingsView(updated), models };
});

export const DELETE = route(async (request) => {
  const user = await apiUser();
  const id = pick(new URL(request.url).searchParams.get("provider"), PROVIDERS, "Provider");
  const updated = await store.update<User>("users", { id: user.id }, (current) => {
    const next = current!;
    delete next.ai.keys[id];
    if (next.ai.provider === id) {
      next.ai.provider = "off";
      next.ai.model = "";
    }
    return next;
  });
  return { settings: await settingsView(updated) };
});
