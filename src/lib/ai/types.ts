import type { ProviderId } from "../types";

export type AiImage = { mediaType: "image/png" | "image/jpeg" | "image/webp"; data: string };

export type AiTask = "understanding" | "dryrun" | "hint" | "explain" | "review" | "profile" | "import";

/** Every tutor call is a single turn: instructions, one prompt, and sometimes a picture. */
export type AiRequest = {
  task: AiTask;
  system: string;
  prompt: string;
  image?: AiImage;
  maxTokens: number;
  json?: boolean;
};

export type ModelOption = { id: string; label: string };

export interface Provider {
  id: ProviderId;
  label: string;
  listModels(key: string): Promise<ModelOption[]>;
  defaultModel(models: ModelOption[]): string;
  complete(key: string, model: string, request: AiRequest): Promise<string>;
}

export type AiErrorKind = "auth" | "quota" | "model" | "vision" | "refusal" | "network" | "limit" | "bad";

const MESSAGES: Record<AiErrorKind, string> = {
  auth: "The API key was rejected. Check it in Settings.",
  quota: "Your AI provider says you are out of quota or sending requests too fast.",
  model: "This model is not available for your key. Pick another one in Settings.",
  vision: "This model could not read the image. Type your dry run, or pick another model in Settings.",
  refusal: "The AI declined to answer this one.",
  network: "The AI provider could not be reached.",
  limit: "You have used today's AI calls.",
  bad: "The AI request failed.",
};

/** Carries only our own wording, never the provider's response, so keys cannot leak into the UI. */
export class AiError extends Error {
  constructor(public kind: AiErrorKind) {
    super(MESSAGES[kind]);
  }
}
