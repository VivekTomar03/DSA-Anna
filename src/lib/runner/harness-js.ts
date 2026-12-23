import { base64, type Signature } from "./types";

/** A single Node script that loads the student's code and calls it once per input. */
export function javascriptProgram(code: string, signature: Signature, inputs: unknown[][], mark: string): string {
  const { functionName: fn, params, returnType } = signature;
  return `const vm = require("node:vm");
const fs = require("node:fs");
const util = require("node:util");
const read = (data) => Buffer.from(data, "base64").toString("utf8");
const USER_CODE = read("${base64(code)}");
const INPUTS = JSON.parse(read("${base64(JSON.stringify(inputs))}"));
const PARAMS = ${JSON.stringify(params)};
const RETURNS = ${JSON.stringify(returnType)};

let printed = 0;
const write = (text) => fs.writeSync(1, text);
const jsonSafe = (key, value) => {
  if (typeof value === "number" && !Number.isFinite(value)) return String(value);
  if (ArrayBuffer.isView(value) || value instanceof Set || value instanceof Map) return Array.from(value);
  return value;
};
const emit = (payload) => write("\\n" + ${JSON.stringify(mark)} + JSON.stringify(payload, jsonSafe) + "\\n");
console.log = console.info = console.warn = console.error = console.debug = (...args) => {
  if (printed > 8000) return;
  const line = util.format(...args) + "\\n";
  printed += line.length;
  write(line);
};

class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
class TreeNode {
  constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
globalThis.ListNode = ListNode;
globalThis.TreeNode = TreeNode;

function buildList(values, cyclePos) {
  const nodes = values.map((value) => new ListNode(value));
  nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? null; });
  if (cyclePos >= 0 && nodes.length) nodes[nodes.length - 1].next = nodes[cyclePos];
  return nodes[0] ?? null;
}
function buildTree(values) {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue = [root];
  for (let head = 0, i = 1; head < queue.length && i < values.length; head++) {
    for (const side of ["left", "right"]) {
      if (i < values.length && values[i] !== null) {
        queue[head][side] = new TreeNode(values[i]);
        queue.push(queue[head][side]);
      }
      i++;
    }
  }
  return root;
}
function listValues(node) {
  const out = [];
  const seen = new Set();
  for (; node; node = node.next) {
    if (seen.has(node) || out.length > 10000) throw new Error("The returned list has a cycle.");
    seen.add(node);
    out.push(node.val);
  }
  return out;
}
function treeValues(root) {
  const out = [];
  const queue = [root];
  for (let head = 0; head < queue.length; head++) {
    if (queue.length > 20000) throw new Error("The returned tree has a cycle.");
    const node = queue[head];
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && (out[out.length - 1] === null || out[out.length - 1] === undefined)) out.pop();
  return out;
}
function buildArgs(input) {
  const posIndex = PARAMS.findIndex((param) => param.harnessOnly);
  const cyclePos = posIndex === -1 ? -1 : input[posIndex];
  return PARAMS.flatMap((param, i) => {
    if (param.harnessOnly) return [];
    if (param.type === "ListNode") return [buildList(input[i], cyclePos)];
    if (param.type === "TreeNode") return [buildTree(input[i])];
    return [input[i]];
  });
}
function plain(value) {
  if (value === undefined) return null;
  if (RETURNS === "ListNode") return listValues(value);
  if (RETURNS === "TreeNode") return treeValues(value);
  return value;
}
function describe(error) {
  if (!error || !error.name) return "Threw: " + util.inspect(error);
  const at = /solution\\.js:(\\d+)/.exec(error.stack || "");
  return (at ? "Line " + at[1] + ": " : "") + error.name + ": " + error.message;
}

let solve;
try {
  vm.runInThisContext(
    USER_CODE + "\\n;globalThis.__solve__ = typeof ${fn} === 'function' ? ${fn}" +
      " : typeof Solution === 'function' ? (...args) => new Solution().${fn}(...args) : null;",
    { filename: "solution.js" },
  );
  solve = globalThis.__solve__;
} catch (error) {
  emit({ compile: describe(error) });
  process.exit(0);
}
if (!solve) {
  emit({ compile: "No function named ${fn} was found. Keep the starter function name." });
  process.exit(0);
}

(async () => {
  for (let i = 0; i < INPUTS.length; i++) {
    printed = 0;
    try {
      emit({ i, got: plain(await solve(...buildArgs(INPUTS[i]))) });
    } catch (error) {
      emit({ i, error: describe(error) });
    }
  }
})();
`;
}
