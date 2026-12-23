// The only door to AI providers. Everything above this file is provider independent.
import "server-only";
import { decrypt } from "../crypto";
import { store } from "../store";
import { PROVIDERS, type ProviderId, type User } from "../types";
import { anthropic } from "./providers/anthropic";
import { gemini } from "./providers/gemini";
import { groq } from "./providers/groq";
import { mockProvider } from "./providers/mock";
import { openai } from "./providers/openai";
import { AiError, type AiRequest, type Provider } from "./types";

export { AiError };
export type { AiRequest };

const REAL: Record<ProviderId, Provider> = { gemini, groq, openai, anthropic };

export function provider(id: ProviderId): Provider {
  return process.env.AI_MOCK === "1" ? mockProvider(id, REAL[id].label) : REAL[id];
}

export const providerList = () => PROVIDERS.map((id) => ({ id, label: REAL[id].label }));

export function savedKey(user: User, id: ProviderId): string | null {
  const sealed = user.ai.keys[id]?.enc;
  if (!sealed) return null;
  try {
    return decrypt(sealed);
  } catch {
    return null; // APP_SECRET changed; the user has to add the key again
  }
}

/** True when the user has picked a provider, a model and saved a key for it. */
export function aiReady(user: User): boolean {
  return user.ai.provider !== "off" && Boolean(user.ai.model) && savedKey(user, user.ai.provider) !== null;
}

export const dailyLimit = () => Number(process.env.AI_DAILY_LIMIT || 300);
const today = () => new Date().toISOString().slice(0, 10);

export async function usedToday(userId: string): Promise<number> {
  const entry = await store.findOne<{ count: number }>("cache", { key: `usage:${userId}:${today()}` });
  return entry?.count ?? 0;
}

async function countCall(userId: string) {
  const key = `usage:${userId}:${today()}`;
  await store.update<{ key: string; count: number }>("cache", { key }, (current) => {
    const count = (current?.count ?? 0) + 1;
    if (count > dailyLimit()) throw new AiError("limit");
    return { key, count };
  });
}

/** Sends one request with the user's own key. Throws AiError. */
export async function ask(user: User, request: AiRequest): Promise<string> {
  if (user.ai.provider === "off") throw new AiError("bad");
  const key = savedKey(user, user.ai.provider);
  if (!key) throw new AiError("auth");
  await countCall(user.id);
  const reply = await provider(user.ai.provider).complete(key, user.ai.model, request);
  if (!reply.trim()) throw new AiError("bad");
  return reply.trim();
}
