import { AiError, provider, savedKey } from "@/lib/ai";
import { pick, route } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { PROVIDERS } from "@/lib/types";

export const GET = route(async (request) => {
  const user = await apiUser();
  const id = pick(new URL(request.url).searchParams.get("provider"), PROVIDERS, "Provider");
  const key = savedKey(user, id);
  if (!key) throw new ApiError(400, "No key is saved for this provider.");
  try {
    return { models: await provider(id).listModels(key) };
  } catch (error) {
    if (error instanceof AiError) throw new ApiError(502, error.message);
    throw error;
  }
});
