import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiError, type Provider } from "../types";

// Models that accept `output_config.effort`, and those where a refusal can be retried server-side.
const TAKES_EFFORT = /^claude-(opus-5-[56]|sonnet-5-[56]|haiku-5-5)/;
const TAKES_FALLBACKS = /^claude-(opus-5(-[56])?|sonnet-5-[56]|fable-5(-\d)?)$/;

const client = (apiKey: string) => new Anthropic({ apiKey, timeout: 120_000, maxRetries: 1 });

function asAiError(error: unknown, hasImage = false): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AiError("auth");
  }
  if (error instanceof Anthropic.RateLimitError) return new AiError("quota");
  if (error instanceof Anthropic.NotFoundError) return new AiError("model");
  if (error instanceof Anthropic.APIConnectionError) return new AiError("network");
  if (error instanceof Anthropic.APIError) console.warn(`Claude API error ${error.status}: ${error.message}`);
  if (error instanceof Anthropic.BadRequestError && hasImage && /image/i.test(error.message)) {
    return new AiError("vision");
  }
  return new AiError("bad");
}

export const anthropic: Provider = {
  id: "anthropic",
  label: "Anthropic Claude",

  async listModels(key) {
    try {
      const models = [];
      for await (const model of client(key).models.list({ limit: 100 })) {
        models.push({ id: model.id, label: model.display_name });
      }
      return models;
    } catch (error) {
      throw asAiError(error);
    }
  },

  defaultModel: (models) => (models.find((model) => model.id === "claude-opus-5-6") ?? models[0])?.id ?? "",

  async complete(key, model, request) {
    const image = request.image && {
      type: "image" as const,
      source: { type: "base64" as const, media_type: request.image.mediaType, data: request.image.data },
    };
    const params = {
      model,
      max_tokens: request.maxTokens,
      system: request.system,
      messages: [
        {
          role: "user" as const,
          content: [...(image ? [image] : []), { type: "text" as const, text: request.prompt }],
        },
      ],
      ...(TAKES_EFFORT.test(model)
        ? { output_config: { effort: request.task === "import" ? ("medium" as const) : ("low" as const) } }
        : {}),
    };
    try {
      const api = client(key);
      const response = TAKES_FALLBACKS.test(model)
        ? await api.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
        : await api.messages.create(params);
      if (response.stop_reason === "refusal") throw new AiError("refusal");
      let text = "";
      for (const block of response.content) if (block.type === "text") text += block.text;
      return text;
    } catch (error) {
      throw asAiError(error, Boolean(request.image));
    }
  },
};
