// node scripts/seed.mjs
//   Checks every test case against its reference answer and writes data/questions.seed.json.
//   If MONGODB_URI is set, it also inserts/updates the `questions` collection (safe to re-run).
import { readFileSync, writeFileSync } from "node:fs";
import { buildQuestions, CONTENT, sameAnswer } from "../data/content.mjs";

const root = new URL("../", import.meta.url);

// The app reads .env.local; so should this, or MONGODB_URI set there would be missed.
// Variables already set in the shell win.
try {
  process.loadEnvFile(new URL(".env.local", root));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

class ListNode {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function buildList(values, cyclePos) {
  const nodes = values.map((value) => new ListNode(value));
  nodes.forEach((node, i) => (node.next = nodes[i + 1] ?? null));
  if (cyclePos >= 0) nodes[nodes.length - 1].next = nodes[cyclePos];
  return nodes[0] ?? null;
}

function listToArray(head) {
  const out = [];
  for (; head; head = head.next) out.push(head.val);
  return out;
}

function buildTree(values) {
  if (!values.length || values[0] === null) return null;
  const rootNode = new TreeNode(values[0]);
  const queue = [rootNode];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift();
    for (const side of ["left", "right"]) {
      if (i < values.length && values[i] !== null) {
        node[side] = new TreeNode(values[i]);
        queue.push(node[side]);
      }
      i++;
    }
  }
  return rootNode;
}

function treeToArray(rootNode) {
  const out = [];
  const queue = [rootNode];
  while (queue.length) {
    const node = queue.shift();
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

function runReference(question, input) {
  const values = JSON.parse(JSON.stringify(input)); // answers may modify their input
  const posIndex = question.params.findIndex((param) => param[2] === "harness");
  const cyclePos = posIndex === -1 ? -1 : values[posIndex];
  const args = [];
  question.params.forEach(([, type, role], i) => {
    if (role === "harness") return;
    if (type === "ListNode") args.push(buildList(values[i], cyclePos));
    else if (type === "TreeNode") args.push(buildTree(values[i]));
    else args.push(values[i]);
  });
  const result = question.solve(...args);
  if (question.returns === "ListNode") return listToArray(result);
  if (question.returns === "TreeNode") return treeToArray(result);
  return result;
}

const docs = buildQuestions(readFileSync(new URL("QUESTION-LIST.md", root), "utf8"));

const failures = [];
let passed = 0;
for (const question of CONTENT) {
  question.tests.forEach(([input, expected, note], i) => {
    const got = runReference(question, input);
    if (sameAnswer(got, expected, question.compare)) passed++;
    else {
      failures.push(
        `${question.slug} test ${i + 1} (${note}): expected ${JSON.stringify(expected)}, got ${JSON.stringify(got)}`
      );
    }
  });
}

if (failures.length) {
  console.error(`${failures.length} test case(s) do not match:\n${failures.join("\n")}`);
  process.exit(1);
}

writeFileSync(new URL("data/questions.seed.json", root), JSON.stringify(docs, null, 2));

const count = (bank) => docs.filter((doc) => doc.banks.includes(bank)).length;
console.log(`Questions: ${docs.length} (top20 ${count("top20")}, top50 ${count("top50")}, top150 ${count("top150")})`);
console.log(`Ready: ${docs.filter((doc) => doc.status === "ready").length}, test cases passed: ${passed}`);
console.log("Wrote data/questions.seed.json");

if (!process.env.MONGODB_URI) {
  console.log("MONGODB_URI is not set, so nothing was inserted into MongoDB.");
} else {
  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    const questions = client.db(process.env.MONGODB_DB || "tech_dsa").collection("questions");
    await questions.createIndex({ slug: 1 }, { unique: true });
    const result = await questions.bulkWrite(
      docs.map((doc) => ({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } }))
    );
    console.log(`MongoDB: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`);
  } finally {
    await client.close();
  }
}
