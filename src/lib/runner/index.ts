import "server-only";
import { randomBytes } from "node:crypto";
import type { Language } from "../types";
import { runJudge0 } from "./judge0";
import { runLocal } from "./local";
import type { RawRun, Signature } from "./types";

export type { RawRun, Signature };

/** Judge0 when configured; otherwise this computer, but never silently on a production server. */
export function runCode(language: Language, code: string, signature: Signature, inputs: unknown[][]): Promise<RawRun> {
  if (!/^[A-Za-z_]\w*$/.test(signature.functionName)) throw new Error("Invalid function name");
  const mark = `@@${randomBytes(8).toString("hex")}@@`;
  if (process.env.JUDGE0_URL) return runJudge0(language, code, signature, inputs, mark);
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_LOCAL_RUNNER === "1") {
    return runLocal(language, code, signature, inputs, mark);
  }
  return Promise.resolve({
    status: "unavailable",
    message: "Code running is not set up on this server. Set JUDGE0_URL (see the README).",
    cases: [],
  });
}
