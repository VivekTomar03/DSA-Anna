import "server-only";
import { AiError, type ModelOption, type Provider } from "../types";
import { call } from "./http";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const auth = (key: string) => ({ "x-goog-api-key": key });

type GenerateReply = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

type ModelList = {
  models?: { name: string; displayName?: string; supportedGenerationMethods?: string[] }[];
};

/** Prefer the newest plain "flash": quick, cheap and reads images. */
function preferred(models: ModelOption[]): string {
  const flash = models
    .map((model) => ({ id: model.id, version: /^gemini-(\d+(?:\.\d+)?)-flash$/.exec(model.id)?.[1] }))
    .filter((model) => model.version)
    .sort((a, b) => Number(b.version) - Number(a.version));
  return flash[0]?.id ?? models.find((model) => model.id.includes("flash"))?.id ?? models[0]?.id ?? "";
}

export const gemini: Provider = {
  id: "gemini",
  label: "Google Gemini",

  async listModels(key) {
    const reply = await call<ModelList>(`${BASE}/models?pageSize=200`, auth(key));
    return (reply.models ?? [])
      .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
      .map((model) => ({ id: model.name.replace(/^models\//, ""), label: model.displayName ?? model.name }))
      .filter((model) => model.id.includes("gemini") && !/embedding|tts|image|audio|live|aqa/.test(model.id))
      .sort((a, b) => b.id.localeCompare(a.id));
  },

  defaultModel: preferred,

  async complete(key, model, request) {
    const parts: Record<string, unknown>[] = [{ text: request.prompt }];
    if (request.image) parts.push({ inlineData: { mimeType: request.image.mediaType, data: request.image.data } });
    const reply = await call<GenerateReply>(
      `${BASE}/models/${encodeURIComponent(model)}:generateContent`,
      auth(key),
      {
        systemInstruction: { parts: [{ text: request.system }] },
        contents: [{ role: "user", parts }],
        generationConfig: {
          maxOutputTokens: request.maxTokens,
          ...(request.json ? { responseMimeType: "application/json" } : {}),
        },
      },
      Boolean(request.image),
    );
    const candidate = reply.candidates?.[0];
    if (reply.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST/.test(candidate?.finishReason ?? "")) {
      throw new AiError("refusal");
    }
    return (candidate?.content?.parts ?? []).map((part) => (part.thought ? "" : (part.text ?? ""))).join("");
  },
};
