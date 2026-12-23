---
name: add-question
description: Add or fix a DSA question in Tech-DSA (statement, edge-case tests, reference solution, explanation and four-level hints). Use when asked to write content for a question, turn a "soon" question into a ready one, or correct a test case.
---

# Add a question

## 1. Catalogue row

Find the question in `QUESTION-LIST.md`. If it is new, add a row under its topic:

`| number | Title | E/M/H | Pattern | 20/50/150 | edge case; edge case |`

The slug is the title in lowercase with hyphens. Keep the topic count in the heading right.

## 2. Content entry

Bank 20 goes in `data/top20.mjs`, anything else in `data/more.mjs`:

```js
{
  slug: "contains-duplicate",
  fn: "containsDuplicate",                  // same name in all three languages
  params: [["nums", "int[]"]],              // types: see TYPES in data/content.mjs
  returns: "bool",
  compare: "exact",                         // or "unordered", "unordered-nested"
  statement: "…",                           // your own wording, never copied
  constraints: ["1 <= nums.length <= 10^5"],
  explain: ["why example 1 is right", "why example 2 is right"],
  tests: [                                  // [arguments, expected, note]
    [[[4, 7, 4]], true, "basic"],
    [[[1]], false, "single value"],
  ],
  solve: (nums) => new Set(nums).size !== nums.length,
}
```

- `input` is the list of arguments in order. A linked list is a plain array (`[1,2,3]`); a tree is a level-order array with `null` for a missing child.
- A third item `"harness"` on a parameter, such as `["pos", "int", "harness"]` for a cycle, is used to build the input and is not passed to the student's function.
- `compare`: `"unordered"` ignores the order of the answer; `"unordered-nested"` also ignores the order inside each item.
- The first tests (one per `explain` line) are shown to students; the rest stay hidden.
- 7 or more tests. Cover empty or smallest input, duplicates, negatives, the largest sensible values, and the edge cases in the catalogue row.
- `solve` only checks the expected values. It is never stored or shown.

## 3. Help without AI

Add an entry to `data/help.mjs` under the same slug: `explain` (hinglish, english), `hints` (four per language: nudge, idea, walkthrough with its own numbers, last pointer with no code), `keyLine` (one line per language, shown with hint 4) and `complexity`.

## 4. Check

```bash
npm run seed       # every expected value must match `solve`
npm run build && npm test
```

Then open the question in the app and submit a correct solution in each language you touched.
