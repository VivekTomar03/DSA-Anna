// Shapes shared by server and client. Type-only imports keep this file free of server code.
import type { Difficulty, Language, Question } from "../../data/content.mjs";
import type { Help, TutorLang } from "../../data/help.mjs";

export type { Difficulty, Help, Language, Question, TutorLang };

export type Level = "beginner" | "intermediate" | "advanced";
export type ProviderId = "gemini" | "groq" | "openai" | "anthropic";

export const LANGUAGES: Language[] = ["javascript", "python", "java"];
export const LANGUAGE_LABELS: Record<Language, string> = { javascript: "JavaScript", python: "Python", java: "Java" };
export const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
export const PROVIDERS: ProviderId[] = ["gemini", "groq", "openai", "anthropic"];
export const EXPERIENCE = ["student", "0-1", "1-3", "3+"] as const;
export type Experience = (typeof EXPERIENCE)[number];

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
  profile: {
    experience: Experience;
    language: Language;
    level: Level;
    summary: string;
    summarySource: "" | "ai" | "form" | "edited";
  };
  ai: {
    provider: ProviderId | "off";
    model: string;
    lang: TutorLang;
    keys: Partial<Record<ProviderId, { enc: string; last4: string }>>;
  };
};

export type Verdict = "correct" | "partial" | "wrong" | "mistake" | "unclear" | "saved";

export type Attempt = {
  userId: string;
  slug: string;
  language: Language;
  code: Partial<Record<Language, string>>;
  understanding: { done: boolean; tries: number; text: string; verdict?: Verdict; feedback?: string; explanation?: string };
  dryRun: {
    done: boolean;
    mode?: "text" | "draw" | "photo";
    text?: string;
    exampleIndex?: number;
    verdict?: Verdict;
    feedback?: string;
  };
  hintLevel: number;
  hints: { level: number; text: string; source: "ai" | "static"; doubt?: string }[];
  solved: boolean;
  solvedAt?: string;
  solvedHintLevel?: number;
  /** How the last run or submit failed, so a hint can be about that. */
  lastFailure?: string;
  activeDays: string[];
  submissions: number;
  review?: { text: string; source: "ai" | "static"; complexity: string };
  updatedAt: string;
};

/** A question the student added themselves. Lives only in their account. */
export type CustomQuestion = Question & {
  ownerId: string;
  custom: true;
  createdAt: string;
  sourceText: string;
  help?: Help;
  /** AI-written JavaScript used to verify the test cases. Never sent to the browser. */
  reference?: string;
  aiWritten: boolean;
};

export type AnyQuestion = Question & Partial<Omit<CustomQuestion, keyof Question>>;

export type Folder = { id: string; userId: string; name: string; slugs: string[]; createdAt: string };

export type MockResult = { passed: number; total: number; solved: boolean; submittedAt: string };
export type Mock = {
  id: string;
  userId: string;
  slugs: string[];
  createdAt: string;
  durationMin: number;
  endsAt: string;
  finishedAt?: string;
  results: Record<string, MockResult>;
  code: Record<string, Partial<Record<Language, string>>>;
};

/** What the browser is allowed to know about a question. */
export type PublicQuestion = {
  number: number;
  slug: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  pattern: string;
  banks: Question["banks"];
  status: Question["status"];
  custom: boolean;
  aiWritten: boolean;
  statement: string;
  constraints: string[];
  edgeCases: string[];
  examples: { input: unknown[]; output: unknown; explanation: string }[];
  params: { name: string; type: string }[];
  starterCode: Record<Language, string>;
  testCount: number;
};

export type QuestionRow = Pick<
  PublicQuestion,
  "number" | "slug" | "title" | "topic" | "difficulty" | "pattern" | "banks" | "status" | "custom"
>;

export type CaseReport = {
  index: number;
  hidden: boolean;
  passed: boolean;
  input: unknown[];
  expected: unknown;
  got?: unknown;
  error?: string;
  stdout: string;
};

export type RunReport = {
  status: "accepted" | "wrong" | "compile_error" | "runtime_error" | "timeout" | "unavailable" | "no_tests";
  message?: string;
  passed: number;
  total: number;
  /** Run: every example. Submit: only the first failing case. */
  cases: CaseReport[];
};
