import "server-only";
import { AiError, type AiRequest, type Provider } from "../types";
import { call } from "./http";

const BASE = "https://api.groq.com/openai/v1";
const auth = (key: string) => ({ authorization: `Bearer ${key}` });

type ChatReply = { choices?: { message?: { content?: string | null } }[] };

function body(model: string, request: AiRequest, json: boolean) {
  const content = request.image
    ? [
        { type: "text", text: request.prompt },
        { type: "image_url", image_url: { url: `data:${request.image.mediaType};base64,${request.image.data}` } },
      ]
    : request.prompt;
  return {
    model,
    messages: [
      { role: "system", content: request.system },
      { role: "user", content },
    ],
    max_completion_tokens: Math.min(request.maxTokens, 8000),
    ...(json ? { response_format: { type: "json_object" } } : {}),
  };
}

export const groq: Provider = {
  id: "groq",
  label: "Groq",

  async listModels(key) {
    const reply = await call<{ data: { id: string; active?: boolean }[] }>(`${BASE}/models`, auth(key));
    return reply.data
      .filter((model) => model.active !== false && !/whisper|tts|guard|distil|orpheus/i.test(model.id))
      .map((model) => ({ id: model.id, label: model.id }))
      .sort((a, b) => a.id.localeCompare(b.id));
  },

  // A model that reads images, so notebook photos work out of the box.
  defaultModel: (models) => (models.find((m) => m.id === "qwen/qwen3.8-27b") ?? models[0])?.id ?? "",

  async complete(key, model, request) {
    const send = (json: boolean) =>
      call<ChatReply>(`${BASE}/chat/completions`, auth(key), body(model, request, json), Boolean(request.image));
    let reply: ChatReply;
    try {
      reply = await send(Boolean(request.json));
    } catch (error) {
      if (!(error instanceof AiError && error.kind === "bad" && request.json)) throw error;
      reply = await send(false);
    }
    // Some reasoning models put their working inside <think> tags.
    return (reply.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  },
};
