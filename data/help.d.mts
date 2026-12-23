import type { Language } from "./content.mjs";

export type TutorLang = "hinglish" | "english";

export type Help = {
  explain: Record<TutorLang, string>;
  hints: Record<TutorLang, [string, string, string, string]>;
  keyLine: Record<Language, string>;
  complexity: string;
};

export const HELP: Record<string, Help>;
