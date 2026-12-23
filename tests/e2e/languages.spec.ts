import { expect, test, type Page } from "@playwright/test";
import { signUp, solutions } from "./helpers";

async function submit(page: Page, language: string, slug: string, code: string) {
  const response = await page.request.post("/api/run", { data: { slug, language, code, mode: "submit" } });
  expect(response.ok()).toBeTruthy();
  return (await response.json()).report;
}

const LINKED_LIST = {
  python: `def reverseList(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev`,
  java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        while (head != null) { ListNode next = head.next; head.next = prev; prev = head; head = next; }
        return prev;
    }
}`,
};

for (const language of ["python", "java"] as const) {
  test(`${language}: solutions pass and errors point at the line`, async ({ page }) => {
    await signUp(page);
    const report = await submit(page, language, "two-sum", solutions.twoSum[language]);
    test.skip(report.status === "unavailable", `${language} is not installed: ${report.message}`);
    expect(report).toMatchObject({ status: "accepted", passed: 8, total: 8 });

    expect(await submit(page, language, "reverse-linked-list", LINKED_LIST[language])).toMatchObject({ status: "accepted" });

    const broken =
      language === "python"
        ? "def twoSum(nums, target):\n    return nums[99]"
        : "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        return new int[]{nums[99]};\n    }\n}";
    const crash = await submit(page, language, "two-sum", broken);
    expect(crash.status).toBe("runtime_error");
    expect(crash.cases[0].error).toContain(language === "python" ? "Line 2" : "Line 3");
  });
}

test("the editor offers each language's starter code", async ({ page }) => {
  await signUp(page);
  await page.request.post("/api/attempts/climbing-stairs/understanding", { data: { text: "count the ways to climb n steps" } });
  await page.request.post("/api/attempts/climbing-stairs/dryrun", { data: { mode: "text", exampleIndex: 0, text: "n = 2 gives 2" } });
  await page.goto("/problems/climbing-stairs");
  const editor = page.locator(".monaco-editor").first();
  await expect(editor).toContainText("function climbStairs(n)");
  await page.getByLabel("Language").selectOption("python");
  await expect(editor).toContainText("def climbStairs(n: int) -> int");
  await page.getByLabel("Language").selectOption("java");
  await expect(editor).toContainText("public int climbStairs(int n)");
});
