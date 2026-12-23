import "server-only";
import { AiError } from "../types";

/** JSON request to a provider, with their failures mapped to our error kinds. */
export async function call<T>(url: string, headers: Record<string, string>, payload?: unknown, hasImage = false): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: payload === undefined ? "GET" : "POST",
      headers: payload === undefined ? headers : { "content-type": "application/json", ...headers },
      body: payload === undefined ? undefined : JSON.stringify(payload),
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    throw new AiError("network");
  }
  if (response.ok) return (await response.json()) as T;

  const detail = (await response.text().catch(() => "")).slice(0, 500);
  console.warn(`AI provider replied ${response.status}: ${detail}`);
  if (response.status === 401 || response.status === 403 || /api[ _-]?key[ _-]?(not valid|invalid)/i.test(detail)) {
    throw new AiError("auth");
  }
  if (response.status === 429) throw new AiError("quota");
  if (response.status === 404) throw new AiError("model");
  if (response.status === 400 && hasImage && /image|vision|multimodal|modalit/i.test(detail)) throw new AiError("vision");
  throw new AiError("bad");
}
