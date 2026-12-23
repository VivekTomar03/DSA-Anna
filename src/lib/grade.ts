import "server-only";
import { sameAnswer } from "../../data/content.mjs";
import { runCode } from "./runner";
import type { AnyQuestion, CaseReport, Language, RunReport } from "./types";

/** `run` uses the example cases and shows each; `submit` uses all and shows only the first failure. */
export async function grade(
  question: AnyQuestion,
  language: Language,
  code: string,
  mode: "run" | "submit",
): Promise<RunReport> {
  const all = question.testCases ?? [];
  const tests = mode === "run" ? all.filter((test) => !test.hidden) : all;
  if (!tests.length || !question.functionName || !question.params || !question.returnType) {
    return { status: "no_tests", message: "This question has no test cases yet.", passed: 0, total: 0, cases: [] };
  }

  const signature = { functionName: question.functionName, params: question.params, returnType: question.returnType };
  const raw = await runCode(language, code, signature, tests.map((test) => test.input));
  if (raw.status === "unavailable" || raw.status === "compile_error") {
    return { status: raw.status, message: raw.message, passed: 0, total: tests.length, cases: [] };
  }

  const reports: CaseReport[] = tests.map((test, index) => {
    const result = raw.cases[index];
    const passed = result.done && !result.error && sameAnswer(result.got, test.expected, question.compare);
    const stopped = !result.done ? (raw.message ?? "Did not finish.") : undefined;
    return {
      index,
      hidden: test.hidden,
      passed,
      input: test.input,
      expected: test.expected,
      got: result.got,
      error: result.error ?? stopped,
      stdout: result.stdout,
    };
  });

  const passed = reports.filter((report) => report.passed).length;
  const failed = reports.find((report) => !report.passed);
  let status: RunReport["status"] = "accepted";
  if (raw.status === "timeout") status = "timeout";
  else if (failed) status = failed.error ? "runtime_error" : "wrong";

  return {
    status,
    message: raw.message,
    passed,
    total: tests.length,
    cases: mode === "run" ? reports : failed ? [failed] : [],
  };
}
