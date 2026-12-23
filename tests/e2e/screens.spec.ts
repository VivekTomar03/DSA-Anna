// Screenshots of the main pages in both themes, for looking over the design.
// Runs only with SCREENSHOTS=1; files land in test-results/screens/.
import { expect, test, type Page } from "@playwright/test";
import { setCode, signUp, solutions, unlockEditor } from "./helpers";

test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to capture");

async function shoot(page: Page, name: string, fullPage = true) {
  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `test-results/screens/${name}-${theme}.png`, fullPage });
  }
}

test("capture", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await shoot(page, "landing");
  await page.goto("/login?new=1");
  await shoot(page, "login");

  await signUp(page, "Riya Sharma");
  await unlockEditor(page.request, "two-sum");
  await page.request.post("/api/run", {
    data: { slug: "two-sum", language: "javascript", code: solutions.twoSum.javascript, mode: "submit" },
  });
  const { folder } = await (await page.request.post("/api/folders", { data: { name: "Product company prep" } })).json();
  for (const slug of ["two-sum", "3sum", "coin-change"]) await page.request.post(`/api/folders/${folder.id}/add`, { data: { slug } });

  await page.goto("/dashboard");
  await shoot(page, "dashboard");
  await page.goto("/problems");
  await shoot(page, "questions");

  await page.goto("/problems/maximum-subarray");
  await shoot(page, "workspace-understand", false);

  await page.goto("/problems/two-sum");
  await setCode(page, "function twoSum(nums, target) {\n  return [0, 1];\n}\n");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByRole("status", { name: "Results" })).toContainText("Wrong answer");
  await page.getByRole("button", { name: "Give me a hint" }).click();
  await expect(page.locator(".hint")).toHaveCount(1);
  await shoot(page, "workspace-code", false);

  await page.goto("/problems/valid-parentheses");
  await page.getByRole("tab", { name: /Dry run/ }).click();
  await page.getByRole("tab", { name: "Draw" }).click();
  await expect(page.locator(".board canvas.interactive").first()).toBeVisible({ timeout: 60_000 });
  await shoot(page, "workspace-draw", false);

  await page.goto("/folders");
  await shoot(page, "folders");
  await page.goto(`/folders/${folder.id}`);
  await shoot(page, "folder");
  await page.goto("/mock");
  await page.getByRole("button", { name: "Start the test" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  await page.waitForTimeout(2500);
  await shoot(page, "mock", false);
  await page.goto("/settings");
  await shoot(page, "settings");
  await page.goto("/profile");
  await shoot(page, "profile");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await shoot(page, "mobile-landing");
  await page.goto("/problems/two-sum");
  await shoot(page, "mobile-workspace");
});
