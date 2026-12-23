import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildQuestions } from "../../data/content.mjs";
import { HELP } from "../../data/help.mjs";
import { store } from "./store";
import type { AnyQuestion, CustomQuestion, Help, PublicQuestion, Question, QuestionRow } from "./types";

let cached: Promise<Question[]> | undefined;

/** The 150 built-in questions: from MongoDB when it has been seeded, otherwise from the repo files. */
export function builtInQuestions(): Promise<Question[]> {
  cached ??= (async () => {
    if (process.env.MONGODB_URI) {
      const seeded = await store.find<Question>("questions");
      if (seeded.length) return seeded.sort((a, b) => a.number - b.number);
    }
    const catalogue = readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "QUESTION-LIST.md"), "utf8");
    return buildQuestions(catalogue);
  })().catch((error) => {
    cached = undefined;
    throw error;
  });
  return cached;
}

export const customQuestions = (userId: string) =>
  store.find<CustomQuestion>("customQuestions", { ownerId: userId });

/** A built-in question, or one of this user's own. */
export async function findQuestion(slug: string, userId: string): Promise<AnyQuestion | null> {
  const builtIn = (await builtInQuestions()).find((question) => question.slug === slug);
  if (builtIn) return builtIn;
  return store.findOne<CustomQuestion>("customQuestions", { slug, ownerId: userId });
}

/** Used when a question has no help of its own. */
export const GENERIC_HELP: Help = {
  explain: {
    hinglish: "Question ko do baar padho. Likho: input kya hai, output kya chahiye, aur kaunse rules hain. Phir sabse chhota example haath se solve karo.",
    english: "Read the question twice. Write down the input, the output you need and the rules. Then solve the smallest example by hand.",
  },
  hints: {
    hinglish: [
      "Sabse chhote example ko haath se solve karo. Aapne asal me kya kiya, wo likho.",
      "Pehle brute force socho. Wo kaunsa kaam baar-baar dohraata hai?",
      "Apne idea ko kisi edge case wale example pe step by step chalao. Kahan tootta hai?",
      "Loop likho aur sirf wo ek step dhoondho jahan answer update hota hai.",
    ],
    english: [
      "Solve the smallest example by hand and write down what you actually did.",
      "Name the brute force first. Which work does it repeat?",
      "Trace your idea on an edge-case input, one step at a time. Where does it break?",
      "Write the loop, then focus on the one step that updates your answer.",
    ],
  },
  keyLine: { javascript: "", python: "", java: "" },
  complexity: "",
};

export function helpFor(question: AnyQuestion): Help {
  return question.help ?? HELP[question.slug] ?? GENERIC_HELP;
}

export function toRow(question: AnyQuestion): QuestionRow {
  const { number, slug, title, topic, difficulty, pattern, banks, status } = question;
  return { number, slug, title, topic, difficulty, pattern, banks, status, custom: Boolean(question.custom) };
}

/** Strips hidden tests, expected answers, hints and the reference solution. */
export function publicQuestion(question: AnyQuestion): PublicQuestion {
  return {
    ...toRow(question),
    aiWritten: Boolean(question.aiWritten),
    statement: question.statement ?? "",
    constraints: question.constraints ?? [],
    edgeCases: question.edgeCases,
    examples: question.examples ?? [],
    params: (question.params ?? []).map(({ name, type }) => ({ name, type })),
    starterCode: question.starterCode ?? {
      javascript: "// Write your solution here\n",
      python: "# Write your solution here\n",
      java: "class Solution {\n    // Write your solution here\n}\n",
    },
    testCount: question.testCases?.length ?? 0,
  };
}
