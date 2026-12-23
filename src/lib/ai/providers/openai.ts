import "server-only";
import { AiError, type AiRequest, type Provider } from "../types";
import { call } from "./http";

const BASE = "https://api.openai.com/v1";
const auth = (key: string) => ({ authorization: `Bearer ${key}` });

type ResponsesReply = {
  output?: { type: string; content?: { type: string; text?: string; refusal?: string }[] }[];
};

function body(model: string, request: AiRequest, json: boolean) {
  const content: Record<string, string>[] = [{ type: "input_text", text: request.prompt }];
  if (request.image) {
    content.push({ type: "input_image", image_url: `data:${request.image.mediaType};base64,${request.image.data}` });
  }
  return {
    model,
    instructions: request.system,
    input: [{ type: "message", role: "user", content }],
    max_output_tokens: request.maxTokens,
    ...(json ? { text: { format: { type: "json_object" } } } : {}),
  };
}

export const openai: Provider = {
  id: "openai",
  label: "OpenAI",

  async listModels(key) {
    const reply = await call<{ data: { id: string }[] }>(`${BASE}/models`, auth(key));
    return reply.data
      .map((model) => model.id)
      .filter((id) => /^(gpt-|o\d)/.test(id))
      .filter((id) => !/audio|realtime|transcribe|tts|embedding|image|search|instruct|moderation|codex|computer/.test(id))
      .sort()
      .reverse()
      .map((id) => ({ id, label: id }));
  },

  defaultModel: (models) =>
    (models.find((m) => m.id === "gpt-6.2-sol") ?? models.find((m) => m.id.startsWith("gpt-6")) ?? models[0])?.id ?? "",

  async complete(key, model, request) {
    const send = (json: boolean) =>
      call<ResponsesReply>(`${BASE}/responses`, auth(key), body(model, request, json), Boolean(request.image));
    let reply: ResponsesReply;
    try {
      reply = await send(Boolean(request.json));
    } catch (error) {
      // Some models reject the JSON format option; the prompt already asks for JSON.
      if (!(error instanceof AiError && error.kind === "bad" && request.json)) throw error;
      reply = await send(false);
    }
    const parts = (reply.output ?? []).flatMap((item) => (item.type === "message" ? (item.content ?? []) : []));
    if (parts.some((part) => part.type === "refusal")) throw new AiError("refusal");
    return parts.map((part) => (part.type === "output_text" ? (part.text ?? "") : "")).join("");
  },
};
