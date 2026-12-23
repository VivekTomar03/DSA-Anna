// A stand-in provider for automated tests. Active only when AI_MOCK=1.
import "server-only";
import type { ProviderId } from "../../types";
import { AiError, type AiRequest, type Provider } from "../types";

const work = (prompt: string) => /<student_work>([\s\S]*?)<\/student_work>/.exec(prompt)?.[1] ?? "";

const SOLUTION = "```js\nfunction solve(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    seen.set(nums[i], i);\n  }\n}\n```";

/** A "Sum of the list" question with one deliberately wrong test, so verification has something to drop. */
function imported(prompt: string): string {
  const pasted = work(prompt);
  if (/two questions/i.test(pasted)) return JSON.stringify({ isSingleProblem: false });
  const title = /^title:[ \t]*(\S.*)$/im.exec(pasted)?.[1]?.trim() || "Total of a List";
  return JSON.stringify({
    isSingleProblem: true,
    duplicateOf: null,
    title,
    statement: "Given a list of integers `nums`, return the total of all its values.",
    constraints: ["1 <= nums.length <= 1000"],
    topic: "Array",
    difficulty: "easy",
    pattern: "Single pass",
    functionName: "totalOfList",
    params: [{ name: "nums", type: "int[]" }],
    returnType: "int",
    compare: "exact",
    edgeCases: ["single value", "negative values", "zeros"],
    tests: [
      { input: [[1, 2, 3]], expected: 6, note: "basic" },
      { input: [[5]], expected: 5, note: "single value" },
      { input: [[-2, -3]], expected: -5, note: "negative values" },
      { input: [[0, 0]], expected: 0, note: "zeros" },
      { input: [[10, 20]], expected: 999, note: "wrong on purpose" },
      { input: [[7, -7, 4]], expected: 4, note: "mixed" },
    ],
    exampleExplanations: ["1 + 2 + 3 = 6.", "There is only one value."],
    explain: { hinglish: "Mock: saare numbers ka jod batana hai.", english: "Mock: add all the numbers." },
    hints: {
      hinglish: ["Mock hint ek.", "Mock hint do.", "Mock hint teen.", "Mock hint chaar."],
      english: ["Mock hint one.", "Mock hint two.", "Mock hint three.", "Mock hint four."],
    },
    keyLine: { javascript: "total += value;", python: "total += value", java: "total += value;" },
    complexity: "Time O(n), space O(1)",
    reference: "function totalOfList(nums) {\n  let total = 0;\n  for (const value of nums) total += value;\n  return total;\n}",
  });
}

function reply(request: AiRequest): string {
  const student = work(request.prompt);
  switch (request.task) {
    case "understanding":
      return JSON.stringify(
        /wrong/i.test(student)
          ? { verdict: "wrong", feedback: "Mock: check the input again. What exactly must be returned?" }
          : { verdict: "correct", feedback: "Mock: you have understood the question." },
      );
    case "dryrun":
      return JSON.stringify(
        /wrong/i.test(student) || request.prompt.includes("MOCK_WRONG")
          ? { verdict: "mistake", feedback: "Mock: look at your second step again." }
          : { verdict: "correct", feedback: "Mock: your dry run reaches the right answer." },
      );
    case "hint":
      // "solution" makes the mock misbehave so the server-side guard can be tested.
      return /solution/i.test(student.split("Doubt:")[1] ?? "") ? SOLUTION : `Mock AI hint for level ${/Level (\d)/.exec(request.prompt)?.[1]}.`;
    case "explain":
      return "Mock AI explanation of this question.";
    case "review":
      return "Mock review: one pass over the input, so time grows with its length.";
    case "profile":
      return JSON.stringify({ summary: "Mock summary of the candidate background.", level: "intermediate" });
    case "import":
      return imported(request.prompt);
  }
}

export const mockProvider = (id: ProviderId, label: string): Provider => ({
  id,
  label,
  async listModels(key) {
    if (key.includes("bad")) throw new AiError("auth");
    return [{ id: "mock-1", label: "Mock model" }];
  },
  defaultModel: () => "mock-1",
  async complete(_key, _model, request) {
    return reply(request);
  },
});
