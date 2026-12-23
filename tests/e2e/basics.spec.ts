import { expect, test } from "@playwright/test";
import { signUp, unlockEditor } from "./helpers";

test("editor, whiteboard and fonts load without calling other sites", async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.context().on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !/^(data|blob):/.test(url)) outside.push(url);
  });
  await signUp(page);
  await unlockEditor(page.request, "two-sum");
  await page.goto("/problems/two-sum");
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.getByRole("tab", { name: /Dry run/ }).click();
  await page.getByRole("tab", { name: "Draw" }).click();
  await expect(page.locator(".board canvas.interactive").first()).toBeVisible({ timeout: 60_000 });
  await page.waitForLoadState("networkidle");
  expect(outside).toEqual([]);
});

test("landing page renders and the theme choice survives a reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Think first.");
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const before = await theme();
  await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).click();
  const after = await theme();
  expect(after).not.toBe(before);
  await page.reload();
  expect(await theme()).toBe(after);
});

test("a signed-out visitor is sent to sign in, and APIs refuse them", async ({ page, request }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  const run = await request.post("/api/run", { data: { slug: "two-sum", language: "javascript", code: "x", mode: "run" } });
  expect(run.status()).toBe(401);
  const hint = await request.post("/api/attempts/two-sum/hint", { data: {} });
  expect(hint.status()).toBe(401);
});

test("create an account, sign out, sign in again", async ({ page }) => {
  await page.goto("/login?new=1");
  const email = `new${Date.now()}@example.com`;
  await page.getByLabel("Name").fill("Asha Verma");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Hi Asha" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "not right" })).toBeVisible();
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test("a second account with the same email is refused", async ({ page }) => {
  const account = await signUp(page);
  const again = await page.request.post("/api/auth/signup", {
    data: { name: "Someone", email: account.email, password: "another-password" },
  });
  expect(again.status()).toBe(409);
});

test("requests from another site are refused", async ({ page }) => {
  await signUp(page);
  const response = await page.request.post("/api/folders", {
    data: { name: "x" },
    headers: { origin: "https://evil.example" },
  });
  expect(response.status()).toBe(403);
});

test("the question list has 150 questions and filters them", async ({ page }) => {
  await signUp(page);
  await page.goto("/problems");
  const rows = page.locator("table.ledger tbody tr");
  await expect(rows).toHaveCount(20);
  await page.getByRole("tab", { name: "Top 50" }).click();
  await expect(rows).toHaveCount(50);
  await page.getByRole("tab", { name: "All 150" }).click();
  await expect(rows).toHaveCount(150);
  await page.getByLabel("Search questions").fill("two sum");
  await expect(rows.first()).toContainText("Two Sum");
});
