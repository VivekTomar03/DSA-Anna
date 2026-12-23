// The AI path, with the mock provider standing in for Gemini, Groq, OpenAI and Claude.
import { expect, test } from "@playwright/test";
import { enableAi, signUp } from "./helpers";

test("add a key in Settings and AI Anna takes over", async ({ page }) => {
  await signUp(page);
  await page.goto("/settings");

  await page.getByLabel("Anthropic Claude API key").fill("bad-key-12345678");
  await page.getByRole("button", { name: "Save key" }).nth(3).click();
  await expect(page.getByRole("status")).toContainText("rejected");

  await page.getByLabel("Groq API key").fill("gsk_secret_value_9876");
  await page.getByRole("button", { name: "Save key" }).nth(1).click();
  await expect(page.getByRole("status")).toContainText("AI is on");
  await expect(page.getByText("key ••••9876")).toBeVisible();

  // The key itself never comes back.
  const html = await (await page.request.get("/settings")).text();
  expect(html).not.toContain("secret_value");

  await page.goto("/problems/two-sum");
  await expect(page.getByText("Reading your code")).toBeVisible();

  // A wrong explanation is corrected; after two tries the question is explained.
  await page.getByLabel("Your explanation of the question").fill("this is the wrong idea about it");
  await page.getByRole("button", { name: "Check my understanding" }).click();
  await expect(page.getByText("Not quite")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next: dry run" })).toHaveCount(0);
  await page.getByRole("button", { name: "Check my understanding" }).click();
  await expect(page.getByText("Here is the question, explained")).toBeVisible();
  await page.getByRole("button", { name: "Next: dry run" }).click();

  // Draw the dry run on the whiteboard.
  await page.getByRole("tab", { name: "Draw" }).click();
  const canvas = page.locator(".board canvas.interactive").first();
  await expect(canvas).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Submit dry run" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Draw your dry run" })).toBeVisible();
  const box = (await canvas.boundingBox())!;
  await page.locator(".board").getByTitle(/^Rectangle/).click();
  await page.mouse.move(box.x + 120, box.y + 140);
  await page.mouse.down();
  await page.mouse.move(box.x + 280, box.y + 240, { steps: 5 });
  await page.mouse.up();
  await page.getByRole("button", { name: "Submit dry run" }).click();
  await expect(page.getByText("Mock: your dry run reaches the right answer.")).toBeVisible();

  const anna = page.getByRole("complementary", { name: "AI Anna" });
  await anna.getByRole("button", { name: "Give me a hint" }).click();
  await expect(anna.getByText("Mock AI hint for level 1.")).toBeVisible();

  // Asking for the solution: the mock misbehaves and returns code, the server blocks it.
  await anna.getByLabel("Ask AI Anna about your doubt").fill("just give me the full solution");
  await anna.getByRole("button", { name: "Ask" }).click();
  await expect(anna.getByText("too much code")).toBeVisible();
  await expect(anna).not.toContainText("const seen = new Map()");
});

test("explain uses AI and a photo dry run is accepted", async ({ page }) => {
  await signUp(page);
  await enableAi(page);
  await page.goto("/problems/valid-palindrome");
  await page.getByRole("tab", { name: "Explain it to me" }).click();
  await expect(page.getByText("Mock AI explanation of this question.")).toBeVisible();

  await page.getByRole("tab", { name: /Dry run/ }).click();
  await page.getByRole("tab", { name: "Photo of notebook" }).click();
  const photo = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1800;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, 2400, 1800);
    context.fillStyle = "#000";
    context.font = "80px sans-serif";
    context.fillText("l = 0, r = 6", 100, 200);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator('input[type="file"]').setInputFiles({ name: "note.png", mimeType: "image/png", buffer: Buffer.from(photo, "base64") });
  await expect(page.getByRole("img", { name: "Your notebook page" })).toBeVisible();
  await page.getByRole("button", { name: "Submit dry run" }).click();
  await expect(page.getByText("Mock: your dry run reaches the right answer.")).toBeVisible();
});

test("removing the key turns AI off and the flow still works", async ({ page }) => {
  await signUp(page);
  await enableAi(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Remove key" }).click();
  await expect(page.getByText("AI is off", { exact: true })).toBeVisible();
  await page.goto("/problems/two-sum");
  await expect(page.getByText("Built-in hints")).toBeVisible();
});
