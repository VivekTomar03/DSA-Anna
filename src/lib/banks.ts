// Folders, and the questions a student adds themselves.
import "server-only";
import { sameAnswer, starterCode } from "../../data/content.mjs";
import { AiError, aiReady } from "./ai";
import { codeLines, isSafeReply } from "./ai/guard";
import { draftQuestion } from "./ai/tutor";
import { builtInQuestions, customQuestions, GENERIC_HELP } from "./content";
import { newId } from "./crypto";
import { findDuplicate, firstLineTitle, titleKey, type Known } from "./dedupe";
import { ApiError } from "./errors";
import { runCode } from "./runner";
import { isName, matchesType, VALUE_TYPES } from "./signature";
import { store } from "./store";
import type { Compare } from "../../data/content.mjs";
import type { CustomQuestion, Difficulty, Folder, Help, User } from "./types";

const MAX_FOLDERS = 50;
const MAX_CUSTOM = 300;

export const listFolders = async (userId: string) =>
  (await store.find<Folder>("folders", { userId })).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export async function getFolder(userId: string, id: string): Promise<Folder> {
  const folder = await store.findOne<Folder>("folders", { userId, id });
  if (!folder) throw new ApiError(404, "That folder does not exist.");
  return folder;
}

async function checkFolderName(userId: string, name: string, ownId?: string) {
  const taken = (await listFolders(userId)).some(
    (folder) => folder.id !== ownId && folder.name.toLowerCase() === name.toLowerCase(),
  );
  if (taken) throw new ApiError(409, "You already have a folder with this name.");
}

export async function createFolder(userId: string, name: string): Promise<Folder> {
  if ((await listFolders(userId)).length >= MAX_FOLDERS) throw new ApiError(400, "That is the most folders you can have.");
  await checkFolderName(userId, name);
  const folder: Folder = { id: newId(), userId, name, slugs: [], createdAt: new Date().toISOString() };
  return store.update<Folder>("folders", { id: folder.id }, () => folder);
}

async function changeFolder(userId: string, id: string, change: (folder: Folder) => void) {
  await getFolder(userId, id);
  return store.update<Folder>("folders", { userId, id }, (folder) => {
    if (!folder) throw new ApiError(404, "That folder does not exist.");
    change(folder);
    return folder;
  });
}

export async function renameFolder(userId: string, id: string, name: string) {
  await checkFolderName(userId, name, id);
  return changeFolder(userId, id, (folder) => {
    folder.name = name;
  });
}

export async function deleteFolder(userId: string, id: string) {
  await getFolder(userId, id);
  await store.remove("folders", { userId, id });
}

/** Puts an existing question (built-in or your own) in a folder, once. */
export async function addToFolder(userId: string, folderId: string, slug: string) {
  const exists =
    (await builtInQuestions()).some((question) => question.slug === slug) ||
    (await store.findOne("customQuestions", { slug, ownerId: userId })) !== null;
  if (!exists) throw new ApiError(404, "That question does not exist.");
  return changeFolder(userId, folderId, (folder) => {
    if (folder.slugs.includes(slug)) throw new ApiError(409, "This question is already in the folder.");
    folder.slugs.push(slug);
  });
}

export const removeFromFolder = (userId: string, folderId: string, slug: string) =>
  changeFolder(userId, folderId, (folder) => {
    folder.slugs = folder.slugs.filter((item) => item !== slug);
  });

export async function deleteCustomQuestion(userId: string, slug: string) {
  const question = await store.findOne("customQuestions", { slug, ownerId: userId });
  if (!question) throw new ApiError(404, "That question does not exist.");
  for (const folder of await listFolders(userId)) {
    if (folder.slugs.includes(slug)) await removeFromFolder(userId, folder.id, slug);
  }
  await store.remove("attempts", { userId, slug });
  await store.remove("customQuestions", { slug, ownerId: userId });
}

/** Everything a new question could duplicate: the built-in 150 and this student's own. */
async function knownQuestions(userId: string): Promise<Known[]> {
  const builtIn = (await builtInQuestions()).map((question) => ({
    slug: question.slug,
    title: question.title,
    texts: question.statement ? [question.statement] : [],
  }));
  const own = (await customQuestions(userId)).map((question) => ({
    slug: question.slug,
    title: question.title,
    texts: [question.sourceText, question.statement ?? ""],
  }));
  return [...own, ...builtIn];
}

export type AddResult =
  | { duplicate: { slug: string; title: string; inFolder: boolean } }
  | { added: { slug: string; title: string }; note: string };

function duplicateResult(folder: Folder, match: Known): AddResult {
  return { duplicate: { slug: match.slug, title: match.title, inFolder: folder.slugs.includes(match.slug) } };
}

async function save(userId: string, folderId: string, question: CustomQuestion) {
  if ((await customQuestions(userId)).length >= MAX_CUSTOM) throw new ApiError(400, "That is the most questions you can add.");
  await store.update<CustomQuestion>("customQuestions", { slug: question.slug }, () => question);
  await addToFolder(userId, folderId, question.slug);
}

// One question at a time per student.
const busy = ((globalThis as { techDsaImports?: Set<string> }).techDsaImports ??= new Set());

async function oneAtATime<T>(userId: string, task: () => Promise<T>): Promise<T> {
  if (busy.has(userId)) throw new ApiError(409, "Your last question is still being added. Wait for it to finish.");
  busy.add(userId);
  try {
    return await task();
  } finally {
    busy.delete(userId);
  }
}

const strings = (value: unknown, max: number) =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "").slice(0, max).map((s) => s.slice(0, 300))
    : [];

// The help the AI writes for a pasted question is later shown as it is, so the code guard runs on it here.
const noCode = (value: string, fallback: string) => (value && isSafeReply(value, 0) ? value : fallback);
const oneLine = (value: string) => (!value.includes("\n") && codeLines(value) <= 1 ? value : "");

const isDifficulty = (value: unknown): value is Difficulty => ["easy", "medium", "hard"].includes(value as string);
const COMPARE: Compare[] = ["exact", "unordered", "unordered-nested"];

type Test = { input: unknown[]; expected: unknown; note: string };
type Param = { name: string; type: string; harnessOnly: boolean };

const fits = (params: Param[], returnType: string, test: Test) =>
  Array.isArray(test.input) &&
  test.input.length === params.length &&
  params.every((param, i) => matchesType(param.type, test.input[i])) &&
  matchesType(returnType, test.expected) &&
  JSON.stringify(test).length <= 4000;

function assemble(
  userId: string,
  base: Omit<CustomQuestion, "number" | "slug" | "banks" | "status" | "ownerId" | "custom" | "createdAt" | "starterCode" | "examples" | "testCases">,
  tests: Test[],
  explanations: string[],
): CustomQuestion {
  const signature = base.functionName && base.params?.length && base.returnType;
  return {
    ...base,
    number: 0,
    slug: `own-${newId()}`,
    banks: [],
    status: "ready",
    ownerId: userId,
    custom: true,
    createdAt: new Date().toISOString(),
    examples: tests.slice(0, 2).map((test, i) => ({ input: test.input, output: test.expected, explanation: explanations[i] ?? "" })),
    testCases: tests.map((test, i) => ({ ...test, hidden: i >= 2 })),
    starterCode: signature
      ? starterCode({ functionName: base.functionName!, params: base.params!, returnType: base.returnType! })
      : undefined,
  } as CustomQuestion;
}

export type ManualInput = {
  title: string;
  statement: string;
  difficulty: Difficulty;
  topic: string;
  constraints: string[];
  functionName: string;
  /** "nums:int[], target:int" */
  params: string;
  returnType: string;
  /** One test per line: `[2,7,11], 9 => [0,1]` */
  tests: string;
};

function parseSignature(input: ManualInput) {
  if (!input.functionName && !input.params.trim() && !input.returnType) return null;
  if (!isName(input.functionName)) throw new ApiError(400, "Use a plain function name such as findPair.");
  const params = input.params
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [name, type] = part.split(":").map((piece) => piece?.trim());
      if (!isName(name) || !VALUE_TYPES.includes(type)) {
        throw new ApiError(400, `Write parameters like "nums:int[], target:int". Types: ${VALUE_TYPES.join(", ")}.`);
      }
      return { name, type, harnessOnly: false };
    });
  if (!params.length || params.length > 5) throw new ApiError(400, "Give between 1 and 5 parameters.");
  if (!VALUE_TYPES.includes(input.returnType)) throw new ApiError(400, "Choose a return type.");
  return { functionName: input.functionName, params, returnType: input.returnType };
}

function parseTests(lines: string, params: Param[], returnType: string): Test[] {
  return lines
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 30)
    .map((line, i) => {
      const [left, right] = line.split("=>");
      let test: Test;
      try {
        test = { input: JSON.parse(`[${left}]`), expected: JSON.parse(right), note: "yours" };
      } catch {
        throw new ApiError(400, `Test line ${i + 1} should look like: [2,7,11], 9 => [0,1]`);
      }
      if (!fits(params, returnType, test)) {
        throw new ApiError(400, `Test line ${i + 1} does not match the parameter and return types.`);
      }
      return test;
    });
}

export function addManualQuestion(user: User, folderId: string, input: ManualInput): Promise<AddResult> {
  return oneAtATime(user.id, async () => {
    const folder = await getFolder(user.id, folderId);
    const match = findDuplicate({ title: input.title, text: input.statement }, await knownQuestions(user.id));
    if (match) return duplicateResult(folder, match);

    const signature = parseSignature(input);
    if (!signature && input.tests.trim()) throw new ApiError(400, "Add the function signature before test cases.");
    const tests = signature ? parseTests(input.tests, signature.params, signature.returnType) : [];
    const question = assemble(
      user.id,
      {
        title: input.title,
        topic: input.topic || "My questions",
        difficulty: input.difficulty,
        pattern: "",
        edgeCases: [],
        statement: input.statement,
        constraints: input.constraints,
        functionName: signature?.functionName,
        params: signature?.params,
        returnType: signature?.returnType,
        compare: "exact",
        sourceText: input.statement,
        aiWritten: false,
      },
      tests,
      [],
    );
    await save(user.id, folder.id, question);
    const note = tests.length ? `Added with ${tests.length} test cases.` : "Added. It has no test cases, so there is no automatic check.";
    return { added: { slug: question.slug, title: question.title }, note };
  });
}

/** Names the student's code must not need; an AI solution that uses one is not run. */
const UNSAFE = /\b(require|import|process|globalThis|global|eval|Function|fetch|XMLHttpRequest|WebSocket|module|exports|Buffer|Deno|Bun)\b|\.constructor\b|__proto__/;

type Draft = {
  title: string;
  statement: string;
  constraints: string[];
  topic: string;
  difficulty: Difficulty;
  pattern: string;
  functionName: string;
  params: Param[];
  returnType: string;
  compare: Compare;
  edgeCases: string[];
  tests: (Test & { explanation: string })[];
  help: Help;
  reference: string;
};

/** Checks the shape of the AI's draft. Returns the problems to send back when it is not usable. */
function readDraft(raw: Record<string, unknown>): { draft?: Draft; problems: string[] } {
  const problems: string[] = [];
  const need = (ok: boolean, problem: string) => {
    if (!ok) problems.push(problem);
  };
  const str = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

  const title = str(raw.title, 120);
  const statement = str(raw.statement, 4000);
  const functionName = str(raw.functionName, 60);
  const returnType = str(raw.returnType, 30);
  const params: Param[] = (Array.isArray(raw.params) ? raw.params : []).map((param: { name?: unknown; type?: unknown }) => ({
    name: str(param?.name, 60),
    type: str(param?.type, 30),
    harnessOnly: false,
  }));
  need(title.length >= 3, "title is missing");
  need(statement.length >= 20, "statement is missing");
  need(isName(functionName), "functionName must be a plain identifier that is not a keyword");
  need(params.length >= 1 && params.length <= 5, "give 1 to 5 params");
  need(params.every((p) => isName(p.name) && VALUE_TYPES.includes(p.type)), "params use a bad name or an unsupported type");
  need(VALUE_TYPES.includes(returnType), "returnType is not one of the allowed types");

  const explanations = strings(raw.exampleExplanations, 2);
  const tests = (Array.isArray(raw.tests) ? raw.tests : [])
    .slice(0, 20)
    .map((test: { input?: unknown; expected?: unknown; note?: unknown }, i) => ({
      input: test?.input as unknown[],
      expected: test?.expected,
      note: str(test?.note, 100),
      explanation: noCode(explanations[i] ?? "", ""),
    }))
    .filter((test) => !problems.length && fits(params, returnType, test));
  need(tests.length >= 3, "give at least 3 tests whose values match the types");

  const reference = str(raw.reference, 6000);
  need(reference.includes(functionName), "reference must define the function");

  const explain = raw.explain as Partial<Help["explain"]> | undefined;
  const hints = raw.hints as Partial<Help["hints"]> | undefined;
  const four = (value: unknown) => {
    const list = strings(value, 4);
    return list.length === 4 ? (list as [string, string, string, string]) : null;
  };
  const hinglish = four(hints?.hinglish);
  const english = four(hints?.english);
  need(Boolean(hinglish && english), "give exactly 4 hints in both languages");
  const keyLine = raw.keyLine as Partial<Help["keyLine"]> | undefined;

  if (problems.length) return { problems };
  return {
    problems,
    draft: {
      title,
      statement,
      functionName,
      params,
      returnType,
      reference,
      tests,
      constraints: strings(raw.constraints, 10),
      topic: str(raw.topic, 40) || "My questions",
      difficulty: isDifficulty(raw.difficulty) ? raw.difficulty : "medium",
      pattern: str(raw.pattern, 80),
      compare: COMPARE.includes(raw.compare as Compare) ? (raw.compare as Compare) : "exact",
      edgeCases: strings(raw.edgeCases, 10),
      help: {
        explain: {
          hinglish: noCode(str(explain?.hinglish, 1200), GENERIC_HELP.explain.hinglish),
          english: noCode(str(explain?.english, 1200), GENERIC_HELP.explain.english),
        },
        hints: {
          hinglish: hinglish!.map((hint, i) => noCode(hint, GENERIC_HELP.hints.hinglish[i])) as Help["hints"]["hinglish"],
          english: english!.map((hint, i) => noCode(hint, GENERIC_HELP.hints.english[i])) as Help["hints"]["english"],
        },
        keyLine: {
          javascript: oneLine(str(keyLine?.javascript, 200)),
          python: oneLine(str(keyLine?.python, 200)),
          java: oneLine(str(keyLine?.java, 200)),
        },
        complexity: str(raw.complexity, 120),
      },
    },
  };
}

type Check = { kept: Draft["tests"]; dropped: number; verified: boolean; problem: string };

/** Runs the AI's own solution and keeps the tests where its answer matches the expected value. */
async function verify(draft: Draft): Promise<Check> {
  if (UNSAFE.test(draft.reference)) {
    return { kept: [], dropped: draft.tests.length, verified: false, problem: "the reference used something that is not allowed" };
  }
  const run = await runCode("javascript", draft.reference, draft, draft.tests.map((test) => test.input));
  if (run.status === "unavailable") return { kept: draft.tests, dropped: 0, verified: false, problem: "" };
  if (run.status === "compile_error") {
    return { kept: [], dropped: draft.tests.length, verified: false, problem: `the reference does not run: ${run.message}` };
  }
  const kept = draft.tests.filter((test, i) => {
    const result = run.cases[i];
    return result.done && !result.error && sameAnswer(result.got, test.expected, draft.compare);
  });
  const wrong = draft.tests.filter((test) => !kept.includes(test)).map((test) => JSON.stringify(test.input));
  return {
    kept,
    dropped: wrong.length,
    verified: true,
    problem: wrong.length ? `expected values disagree with the reference for inputs ${wrong.slice(0, 3).join(" and ")}` : "",
  };
}

export function importWithAi(user: User, folderId: string, input: { title: string; text: string }): Promise<AddResult> {
  return oneAtATime(user.id, async () => {
    const folder = await getFolder(user.id, folderId);
    const known = await knownQuestions(user.id);
    const match = findDuplicate(input, known);
    if (match) return duplicateResult(folder, match);
    if (!aiReady(user)) throw new ApiError(400, "Add an AI key in Settings, or add the question by hand.");

    let problems = "";
    let best: { draft: Draft; check: Check } | undefined;
    try {
      // Two tries: the second one is told what was wrong with the first.
      for (let attempt = 0; attempt < 2 && !(best && best.check.kept.length >= 3); attempt++) {
        const raw = await draftQuestion(user, input.text, input.title, known, VALUE_TYPES, problems);
        if (raw.isSingleProblem === false) {
          throw new ApiError(400, "Paste exactly one problem at a time. This text did not look like a single problem.");
        }
        const same = known.find((item) => item.slug === raw.duplicateOf);
        if (same) return duplicateResult(folder, same);

        const { draft, problems: invalid } = readDraft(raw);
        if (!draft) {
          problems = invalid.join("; ");
          continue;
        }
        // The AI may give a clearer title that reveals a duplicate.
        const byTitle = known.find((item) => titleKey(item.title) === titleKey(draft.title));
        if (byTitle) return duplicateResult(folder, byTitle);
        const check = await verify(draft);
        problems = check.problem;
        if (!best || check.kept.length > best.check.kept.length) best = { draft, check };
      }
    } catch (error) {
      if (error instanceof AiError) throw new ApiError(502, error.message);
      throw error;
    }
    if (!best) throw new ApiError(502, "The AI could not turn this into a practice question. Try again, or add it by hand.");

    const { draft, check } = best;
    const usable = check.kept.length >= 3 ? check.kept : [];
    const { tests: _tests, ...details } = draft;
    const question = assemble(
      user.id,
      { ...details, title: input.title || draft.title || firstLineTitle(input.text), sourceText: input.text, aiWritten: true },
      usable.map(({ input: args, expected, note }) => ({ input: args, expected, note })),
      usable.map((test) => test.explanation),
    );
    await save(user.id, folder.id, question);

    let note: string;
    if (!usable.length) note = "Added without automatic checking: the test cases could not be verified.";
    else if (!check.verified) note = `Added with ${usable.length} test cases. They are not verified because code running is not set up.`;
    else {
      const removed = check.dropped ? ` ${check.dropped} that did not match ${check.dropped === 1 ? "was" : "were"} removed.` : "";
      note = `Added with ${usable.length} verified test cases.${removed}`;
    }
    return { added: { slug: question.slug, title: question.title }, note };
  });
}
