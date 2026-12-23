import { expect, test } from "@playwright/test";
import { enableAi, makePdf, setCode, signUp } from "./helpers";

test("a mock test: five questions, a timer, no hints, then a report", async ({ page }) => {
  await signUp(page);
  await page.goto("/mock");
  await page.getByRole("button", { name: "Start the test" }).click();
  await expect(page.getByRole("timer")).toHaveText(/^(59|60):\d\d$/);
  await expect(page.getByRole("tablist", { name: "Questions" }).getByRole("tab")).toHaveCount(5);
  await expect(page.getByRole("button", { name: /hint/i })).toHaveCount(0);

  await setCode(page, "// not a solution\nfunction nothing() {}");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByRole("status", { name: "Results" })).toContainText("Compile error");

  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Finish test" }).click();
  await expect(page.getByRole("heading", { name: "Test report" })).toBeVisible();
  await expect(page.getByText("You solved 0 of 5")).toBeVisible();
});

test("resume upload writes a summary without contact details", async ({ page }) => {
  await signUp(page);
  await page.goto("/profile");
  await page.locator('input[type="file"]').setInputFiles({
    name: "resume.pdf",
    mimeType: "application/pdf",
    buffer: makePdf("Jane Dev jane.dev@mail.example +91 98765 43210 React, Python and SQL developer"),
  });
  await expect(page.getByRole("status")).toContainText("Summary updated");
  const summary = page.getByLabel("Summary");
  await expect(summary).toHaveValue(/Resume mentions: Python, React, SQL\./);
  expect(await summary.inputValue()).not.toContain("@");

  const bad = await page.request.post("/api/profile/resume", {
    multipart: { resume: { name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") } },
  });
  expect(bad.status()).toBe(400);
});

test("with AI on, the resume summary comes from the model", async ({ page }) => {
  await signUp(page);
  await enableAi(page);
  await page.goto("/profile");
  await page.locator('input[type="file"]').setInputFiles({
    name: "resume.pdf",
    mimeType: "application/pdf",
    buffer: makePdf("Java developer"),
  });
  await expect(page.getByLabel("Summary")).toHaveValue("Mock summary of the candidate background.");
  await expect(page.getByText("Written by AI")).toBeVisible();
});
