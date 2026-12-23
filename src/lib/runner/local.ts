// Runs student code with the tools installed on this computer.
// This is for development: it is not a security sandbox for a public server.
import "server-only";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Language } from "../types";
import { javaFiles } from "./harness-java";
import { javascriptProgram } from "./harness-js";
import { pythonProgram } from "./harness-py";
import { parseOutput, type RawRun, type Signature } from "./types";

const RUN_MS = 10000; // includes starting the runtime, which is slow on a busy computer
const COMPILE_MS = 30000; // the first javac after installing a JDK can be very slow
const MAX_OUTPUT = 1_000_000;
const PARALLEL = 2;

type Exec = { code: number | null; stdout: string; stderr: string; timedOut: boolean; overflow: boolean; missing: boolean };

/** Only what a runtime needs to start. Secrets in this process's environment are not passed on. */
function cleanEnv(): NodeJS.ProcessEnv {
  const keep = ["PATH", "Path", "SystemRoot", "SYSTEMROOT", "TEMP", "TMP", "HOME", "USERPROFILE", "LANG", "JAVA_HOME"];
  const env: Record<string, string> = { PYTHONIOENCODING: "utf-8", PYTHONDONTWRITEBYTECODE: "1" };
  for (const key of keep) if (process.env[key]) env[key] = process.env[key]!;
  return env as NodeJS.ProcessEnv;
}

function exec(command: string, args: string[], cwd: string, timeoutMs: number): Promise<Exec> {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let overflow = false;
    const child = spawn(command, args, { cwd, env: cleanEnv(), windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    const collect = (chunk: string, into: "out" | "err") => {
      if (stdout.length + stderr.length > MAX_OUTPUT) {
        overflow = true;
        child.kill("SIGKILL");
        return;
      }
      if (into === "out") stdout += chunk;
      else stderr += chunk;
    };
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => collect(chunk, "out"));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => collect(chunk, "err"));
    child.on("error", () => {
      clearTimeout(timer);
      resolve({ code: null, stdout, stderr, timedOut, overflow, missing: true });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut, overflow, missing: false });
    });
  });
}

const found = new Map<string, { at: number; command: Promise<string | null> }>();

/** The first candidate that answers `--version` the way we expect. Rechecked every minute. */
function findTool(configured: string | undefined, candidates: string[], expect: RegExp): Promise<string | null> {
  const names = configured ? [configured] : candidates;
  const key = names.join("|");
  const hit = found.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.command;
  const command = (async () => {
    for (const name of names) {
      const result = await exec(name, ["--version"], os.tmpdir(), 20000);
      if (result.code === 0 && expect.test(result.stdout + result.stderr)) return name;
    }
    return null;
  })();
  found.set(key, { at: Date.now(), command });
  return command;
}

export const findPython = () => findTool(process.env.PYTHON_BIN, ["python3", "python"], /Python 3/);
export const findJavac = () => findTool(process.env.JAVAC_BIN, ["javac"], /javac \d+/);
export const findJava = () => findTool(process.env.JAVA_BIN, ["java"], /\b(openjdk|java) \d+/i);

const slots = globalThis as unknown as { techDsaRunning?: number; techDsaWaiting?: (() => void)[] };

async function withSlot<T>(task: () => Promise<T>): Promise<T> {
  slots.techDsaRunning ??= 0;
  const waiting = (slots.techDsaWaiting ??= []);
  if (slots.techDsaRunning >= PARALLEL) await new Promise<void>((resolve) => waiting.push(resolve));
  else slots.techDsaRunning++;
  try {
    return await task();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else slots.techDsaRunning!--;
  }
}

const unavailable = (message: string): RawRun => ({ status: "unavailable", message, cases: [] });

function summarise(result: Exec, mark: string, count: number): RawRun {
  const { compile, cases } = parseOutput(result.stdout, mark, count);
  if (compile !== undefined) return { status: "compile_error", message: compile, cases };
  const complete = cases.every((item) => item.done);
  // Every answer arrived: a late exit or a busy server is not the student's time limit.
  if (result.timedOut && !complete) return { status: "timeout", message: "Time limit exceeded.", cases };
  if (result.overflow) return { status: "runtime_error", message: "Your code printed too much output.", cases };
  if (!complete) {
    const detail = result.stderr.trim().split(/\r?\n/).slice(-6).join("\n").slice(0, 800);
    return { status: "runtime_error", message: detail || "The program stopped early.", cases };
  }
  return { status: "ok", cases };
}

export function runLocal(
  language: Language,
  code: string,
  signature: Signature,
  inputs: unknown[][],
  mark: string,
): Promise<RawRun> {
  return withSlot(async () => {
    const python = language === "python" ? await findPython() : null;
    const javac = language === "java" ? await findJavac() : null;
    const java = language === "java" ? await findJava() : null;
    if (language === "python" && !python) {
      return unavailable("Python 3 was not found on this computer. Install it, or set PYTHON_BIN in .env.local.");
    }
    if (language === "java" && (!javac || !java)) {
      return unavailable("A Java JDK was not found on this computer. Install JDK 17+, or set JAVAC_BIN and JAVA_BIN.");
    }

    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "techdsa-"));
    try {
      const write = (name: string, content: string) => fs.writeFile(path.join(dir, name), content);
      let result: Exec;
      if (language === "javascript") {
        await write("main.js", javascriptProgram(code, signature, inputs, mark));
        // Node's permission model: no file writes, child processes or workers.
        const args = ["--permission", `--allow-fs-read=${dir}`, "--max-old-space-size=256", path.join(dir, "main.js")];
        result = await exec(process.execPath, args, dir, RUN_MS);
      } else if (language === "python") {
        await write("main.py", pythonProgram(code, signature, inputs, mark));
        result = await exec(python!, ["-I", "main.py"], dir, RUN_MS);
      } else {
        const files = javaFiles(code, signature, inputs, mark);
        for (const [name, content] of Object.entries(files)) await write(name, content);
        const compiled = await exec(javac!, ["-encoding", "utf8", "-d", ".", ...Object.keys(files)], dir, COMPILE_MS);
        if (compiled.timedOut) return { status: "timeout", message: "Compiling took too long.", cases: [] };
        if (compiled.code !== 0) {
          const message = compiled.stderr.replaceAll(dir + path.sep, "").trim().slice(0, 2000);
          return { status: "compile_error", message, cases: [] };
        }
        result = await exec(java!, ["-Xmx256m", "-Xss8m", "-cp", ".", "Main"], dir, RUN_MS);
      }
      return summarise(result, mark, inputs.length);
    } finally {
      await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  });
}
