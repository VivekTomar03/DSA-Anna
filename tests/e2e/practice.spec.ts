// The whole flow without any AI key.
import { expect, test } from "@playwright/test";
import { setCode, signUp, solutions, unlockEditor } from "./helpers";

test("explain, dry run, code, hints and badges without AI", async ({ page }) => {
  await signUp(page);
  await page.goto("/problems/two-sum");
  await expect(page.getByRole("heading", { name: "Two Sum" })).toBeVisible();

  // The editor is locked until both steps are done.
  await page.getByRole("tab", { name: /Code/ }).click();
  await expect(page.getByRole("heading", { name: "Think first, then code" })).toBeVisible();

  await page.getByRole("tab", { name: /Understand/ }).click();
  await page.getByLabel("Your explanation of the question").fill("Mujhe do numbers ke index dene hain jinka sum target ho.");
  await page.getByRole("button", { name: "Save my explanation" }).click();
  await expect(page.getByText("Check yourself: did you think about these?")).toBeVisible();
  await page.getByRole("button", { name: "Next: dry run" }).click();

  await page.getByLabel("Your dry run").fill("5 dekha, 6 chahiye. 12, 3, 8. answer [2,3]");
  await page.getByRole("button", { name: "Submit dry run" }).click();
  await expect(page.getByText("Expected output:")).toBeVisible();
  await page.getByRole("button", { name: "Next: write code" }).click();

  // A wrong answer shows the failing example.
  await setCode(page, "function twoSum(nums, target) {\n  console.log('checking', target);\n  return [0, 1];\n}");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByRole("status", { name: "Results" })).toContainText("Wrong answer");
  await expect(page.getByRole("status", { name: "Results" })).toContainText("checking 11");

  // Hints arrive one level at a time, from the built-in set.
  const anna = page.getByRole("complementary", { name: "AI Anna" });
  await anna.getByRole("button", { name: "Give me a hint" }).click();
  await expect(anna.locator(".hint")).toHaveCount(1);
  for (const level of [2, 3, 4]) {
    await anna.getByRole("button", { name: `Next hint (${level} of 4)` }).click();
    await expect(anna.locator(".hint")).toHaveCount(level);
  }
  await expect(anna.locator(".hint").nth(3).locator("code")).toContainText("seen");
  await expect(anna.getByText("That is every hint.")).toBeVisible();

  // Correct code, submitted with the keyboard.
  await setCode(page, solutions.twoSum.javascript);
  await page.keyboard.press("Control+Shift+Enter");
  await expect(page.getByRole("status", { name: "Results" })).toContainText("Accepted");
  await expect(page.getByRole("status", { name: "Results" })).toContainText("8 / 8 tests passed");
  await anna.getByRole("button", { name: "Show the review" }).click();
  await expect(anna.getByText("Time O(n), space O(n)")).toBeVisible();

  // Progress is remembered.
  await page.reload();
  await expect(page.getByRole("tab", { name: /Code/ })).toHaveAttribute("aria-selected", "true");
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: "Two Sum, solved" })).toBeVisible();
  await expect(page.locator(".badge", { hasText: "First solve" })).toHaveAttribute("data-earned", "true");
});

test("hidden tests and reference answers never reach the browser", async ({ page }) => {
  await signUp(page);
  await unlockEditor(page.request, "two-sum");
  const html = await (await page.request.get("/problems/two-sum")).text();
  expect(html).not.toContain("testCases");
  expect(html).not.toContain("duplicates apart"); // the note of a hidden test
  expect(html).not.toContain("1000000000,-1000000000"); // a hidden input
  expect(html).not.toContain("seen.set"); // reference solution / level 4 hint

  const run = await page.request.post("/api/run", {
    data: { slug: "two-sum", language: "javascript", code: "function twoSum() { return []; }", mode: "submit" },
  });
  const { report } = await run.json();
  expect(report.status).toBe("wrong");
  expect(report.cases).toHaveLength(1); // only the first failing case
});

test("infinite loops time out and errors point at the line", async ({ page }) => {
  await signUp(page);
  const run = async (code: string) =>
    (await (await page.request.post("/api/run", { data: { slug: "two-sum", language: "javascript", code, mode: "run" } })).json()).report;

  expect((await run("function twoSum() {\n  while (true) {}\n}")).status).toBe("timeout");
  const crash = await run("function twoSum(nums) {\n  return nums.a.b;\n}");
  expect(crash.status).toBe("runtime_error");
  expect(crash.cases[0].error).toContain("Line 2");
  expect((await run("function twoSum( {")).status).toBe("compile_error");
  const sandboxed = await run("function twoSum() { return process.mainModule.require('child_process').execSync('whoami'); }");
  expect(sandboxed.cases[0].error).toMatch(/restricted|permission/i);
});

test("start over clears the steps but keeps the code", async ({ page }) => {
  await signUp(page);
  await unlockEditor(page.request, "valid-anagram");
  await page.request.post("/api/attempts/valid-anagram/code", { data: { language: "javascript", code: "// my work" } });
  await page.goto("/problems/valid-anagram");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByLabel("Your explanation of the question")).toHaveValue("");
  await page.getByRole("tab", { name: /Code/ }).click();
  await expect(page.getByRole("heading", { name: "Think first, then code" })).toBeVisible();
});
