// Runs code on a Judge0 server (set JUDGE0_URL). Use this for a public deployment.
import "server-only";
import type { Language } from "../types";
import { javaSingleFile } from "./harness-java";
import { javascriptProgram } from "./harness-js";
import { pythonProgram } from "./harness-py";
import { base64, parseOutput, type RawRun, type Signature } from "./types";

// Judge0 CE language ids. Override if your instance numbers them differently.
const LANGUAGE_ID: Record<Language, number> = {
  javascript: Number(process.env.JUDGE0_LANG_JS || 93),
  python: Number(process.env.JUDGE0_LANG_PYTHON || 92),
  java: Number(process.env.JUDGE0_LANG_JAVA || 91),
};

type Submission = {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  status?: { id: number; description: string };
};

const decode = (value: string | null | undefined) => (value ? Buffer.from(value, "base64").toString("utf8") : "");

export async function runJudge0(
  language: Language,
  code: string,
  signature: Signature,
  inputs: unknown[][],
  mark: string,
): Promise<RawRun> {
  const source =
    language === "javascript"
      ? javascriptProgram(code, signature, inputs, mark)
      : language === "python"
        ? pythonProgram(code, signature, inputs, mark)
        : javaSingleFile(code, signature, inputs, mark);

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (process.env.JUDGE0_KEY) headers[process.env.JUDGE0_KEY_HEADER || "X-Auth-Token"] = process.env.JUDGE0_KEY;
  if (process.env.JUDGE0_HOST) headers["X-RapidAPI-Host"] = process.env.JUDGE0_HOST;

  let result: Submission;
  try {
    const url = `${process.env.JUDGE0_URL!.replace(/\/$/, "")}/submissions?base64_encoded=true&wait=true`;
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ language_id: LANGUAGE_ID[language], source_code: base64(source), cpu_time_limit: 8 }),
      signal: AbortSignal.timeout(40_000),
    });
    if (!response.ok) throw new Error(`Judge0 replied ${response.status}`);
    result = (await response.json()) as Submission;
  } catch (error) {
    console.error(error);
    return { status: "unavailable", message: "The code judge could not be reached. Try again in a moment.", cases: [] };
  }

  const { compile, cases } = parseOutput(decode(result.stdout), mark, inputs.length);
  const status = result.status?.id ?? 0;
  if (compile !== undefined) return { status: "compile_error", message: compile, cases };
  if (status === 6) return { status: "compile_error", message: decode(result.compile_output).slice(0, 2000), cases };
  if (status === 5) return { status: "timeout", message: "Time limit exceeded.", cases };
  if (!cases.every((item) => item.done)) {
    const detail = decode(result.stderr).trim().slice(-800) || result.status?.description || "The program stopped early.";
    return { status: "runtime_error", message: detail, cases };
  }
  return { status: "ok", cases };
}
