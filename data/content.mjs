// Builds the question documents from QUESTION-LIST.md and the content files.
// Used by the app (src/lib/content.ts) and by scripts/seed.mjs, so both see the same shape.
import { MORE } from "./more.mjs";
import { TOP20 } from "./top20.mjs";

/** Every question that has a statement and test cases. */
export const CONTENT = [...TOP20, ...MORE];

// type: [javascript, python, java]
export const TYPES = {
  int: ["number", "int", "int"],
  bool: ["boolean", "bool", "boolean"],
  string: ["string", "str", "String"],
  double: ["number", "float", "double"],
  "int[]": ["number[]", "list[int]", "int[]"],
  "string[]": ["string[]", "list[str]", "String[]"],
  "int[][]": ["number[][]", "list[list[int]]", "int[][]"],
  "list<int>": ["number[]", "list[int]", "List<Integer>"],
  "list<string>": ["string[]", "list[str]", "List<String>"],
  "list<list<int>>": ["number[][]", "list[list[int]]", "List<List<Integer>>"],
  "list<list<string>>": ["string[][]", "list[list[str]]", "List<List<String>>"],
  "char[][]": ["string[][]", "list[list[str]]", "char[][]"],
  ListNode: ["ListNode", "ListNode", "ListNode"],
  TreeNode: ["TreeNode", "TreeNode", "TreeNode"],
};

export function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function readCatalog(markdown) {
  const levels = { E: "easy", M: "medium", H: "hard" };
  const banks = { 20: ["top20", "top50", "top150"], 50: ["top50", "top150"], 150: ["top150"] };
  let topic = "";
  const rows = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("## ")) topic = line.slice(3).replace(/\(\d+\)/, "").trim();
    if (!/^\|\s*\d+\s*\|/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    const [number, title, level, pattern, bank, edges] = cells;
    if (cells.length !== 6 || !levels[level] || !banks[bank]) {
      throw new Error(`Bad row in QUESTION-LIST.md: ${line}`);
    }
    rows.push({
      number: Number(number),
      slug: slugify(title),
      title,
      topic,
      difficulty: levels[level],
      pattern,
      banks: banks[bank],
      edgeCases: edges.split(";").map((edge) => edge.trim()).filter(Boolean),
    });
  }
  return rows;
}

/** Makes two answers comparable when the question ignores ordering. */
export function normalise(value, compare) {
  if (!Array.isArray(value)) return value;
  if (compare === "unordered") return value.map((item) => JSON.stringify(item)).sort();
  if (compare === "unordered-nested") {
    return value
      .map((item) => JSON.stringify(Array.isArray(item) ? [...item].sort((a, b) => a - b) : item))
      .sort();
  }
  return value;
}

export function sameAnswer(got, expected, compare = "exact") {
  return JSON.stringify(normalise(got, compare)) === JSON.stringify(normalise(expected, compare));
}

export function starterCode({ functionName, params, returnType }) {
  const visible = params.filter((param) => !param.harnessOnly);
  const names = visible.map((p) => p.name).join(", ");
  const jsDoc = visible.map((p) => ` * @param {${TYPES[p.type][0]}} ${p.name}`).join("\n");
  const pyArgs = visible.map((p) => `${p.name}: ${TYPES[p.type][1]}`).join(", ");
  const javaArgs = visible.map((p) => `${TYPES[p.type][2]} ${p.name}`).join(", ");
  const [jsReturn, pyReturn, javaReturn] = TYPES[returnType];
  return {
    javascript: `/**\n${jsDoc}\n * @return {${jsReturn}}\n */\nfunction ${functionName}(${names}) {\n  \n}\n`,
    python: `def ${functionName}(${pyArgs}) -> ${pyReturn}:\n    pass\n`,
    java: `class Solution {\n    public ${javaReturn} ${functionName}(${javaArgs}) {\n        \n    }\n}\n`,
  };
}

export function buildQuestions(markdown) {
  const catalog = readCatalog(markdown);
  const bySlug = new Map(catalog.map((row) => [row.slug, row]));
  if (bySlug.size !== catalog.length) throw new Error("Two rows in QUESTION-LIST.md have the same title");

  for (const question of CONTENT) {
    const row = bySlug.get(question.slug);
    if (!row) throw new Error(`${question.slug} has content but no row in QUESTION-LIST.md`);
    const params = question.params.map(([name, type, role]) => ({ name, type, harnessOnly: role === "harness" }));
    const details = {
      statement: question.statement,
      constraints: question.constraints,
      functionName: question.fn,
      params,
      returnType: question.returns,
      compare: question.compare ?? "exact",
      examples: question.explain.map((explanation, i) => ({
        input: question.tests[i][0],
        output: question.tests[i][1],
        explanation,
      })),
      testCases: question.tests.map(([input, expected, note], i) => ({
        input,
        expected,
        note,
        hidden: i >= question.explain.length,
      })),
    };
    Object.assign(row, details, { starterCode: starterCode(details) });
  }

  return catalog.map((row) => ({ ...row, status: row.statement ? "ready" : "draft" }));
}
