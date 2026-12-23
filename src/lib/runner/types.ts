import type { Param } from "../../../data/content.mjs";

export type Signature = { functionName: string; params: Param[]; returnType: string };

export type RawCase = { done: boolean; got?: unknown; error?: string; stdout: string };

export type RawRun = {
  status: "ok" | "compile_error" | "runtime_error" | "timeout" | "unavailable";
  message?: string;
  cases: RawCase[];
};

export const base64 = (text: string) => Buffer.from(text, "utf8").toString("base64");

const STDOUT_PER_CASE = 4000;

/**
 * Harnesses print one `<mark>{json}` line per test case. Anything else on stdout
 * is the student's own printing and belongs to the case that follows it.
 */
export function parseOutput(stdout: string, mark: string, count: number) {
  const cases: RawCase[] = Array.from({ length: count }, () => ({ done: false, stdout: "" }));
  let compile: string | undefined;
  let next = 0;
  let pending: string[] = [];
  for (const line of stdout.split(/\r?\n/)) {
    if (!line.startsWith(mark)) {
      pending.push(line);
      continue;
    }
    let payload: { i?: number; got?: unknown; error?: string; compile?: string };
    try {
      payload = JSON.parse(line.slice(mark.length));
    } catch {
      continue;
    }
    if (payload.compile !== undefined) compile = payload.compile;
    else if (typeof payload.i === "number" && cases[payload.i]) {
      // The harness writes a blank line before each marker.
      if (pending.at(-1) === "") pending.pop();
      cases[payload.i] = {
        done: true,
        got: payload.got,
        error: payload.error,
        stdout: pending.join("\n").slice(0, STDOUT_PER_CASE),
      };
      next = payload.i + 1;
    }
    pending = [];
  }
  if (cases[next]) cases[next].stdout = pending.join("\n").trimEnd().slice(0, STDOUT_PER_CASE);
  return { compile, cases };
}
