export type Difficulty = "easy" | "medium" | "hard";
export type Bank = "top20" | "top50" | "top150";
export type Compare = "exact" | "unordered" | "unordered-nested";
export type Language = "javascript" | "python" | "java";

export type Param = { name: string; type: string; harnessOnly: boolean };
export type Example = { input: unknown[]; output: unknown; explanation: string };
export type TestCase = { input: unknown[]; expected: unknown; note: string; hidden: boolean };

export type Question = {
  number: number;
  slug: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  pattern: string;
  banks: Bank[];
  edgeCases: string[];
  status: "ready" | "draft";
  statement?: string;
  constraints?: string[];
  functionName?: string;
  params?: Param[];
  returnType?: string;
  compare?: Compare;
  examples?: Example[];
  testCases?: TestCase[];
  starterCode?: Record<Language, string>;
};

export type ReadyQuestion = Required<Question>;

/** Raw entries from the content files (top20.mjs and more.mjs). */
export const CONTENT: {
  slug: string;
  fn: string;
  params: [string, string, string?][];
  returns: string;
  compare?: Compare;
  tests: [unknown[], unknown, string][];
  solve: (...args: never[]) => unknown;
}[];
export const TYPES: Record<string, [string, string, string]>;
export function slugify(title: string): string;
export function readCatalog(markdown: string): Omit<Question, "status">[];
export function normalise(value: unknown, compare: Compare): unknown;
export function sameAnswer(got: unknown, expected: unknown, compare?: Compare): boolean;
export function starterCode(details: { functionName: string; params: Param[]; returnType: string }): Record<Language, string>;
export function buildQuestions(markdown: string): Question[];
