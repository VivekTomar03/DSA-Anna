// Personal folders and questions the student adds.
import { expect, test } from "@playwright/test";
import { enableAi, setCode, signUp, unlockEditor } from "./helpers";

test("folders, adding from the list, and a hand-written question with its own tests", async ({ page }) => {
  await signUp(page);
  await page.goto("/folders");
  await page.getByLabel("New folder name").fill("Interview prep");
  await page.getByRole("button", { name: "New folder" }).click();
  await expect(page.getByRole("heading", { name: "Interview prep" })).toBeVisible();

  const duplicateFolder = await page.request.post("/api/folders", { data: { name: "interview PREP" } });
  expect(duplicateFolder.status()).toBe(409);

  await page.getByRole("tab", { name: "From the 150" }).click();
  await page.getByLabel("Search the question list").fill("two sum");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Two Sum added." })).toBeVisible();
  await expect(page.getByRole("button", { name: "In folder" }).first()).toBeDisabled();

  // Writing a question that already exists is refused.
  await page.getByRole("tab", { name: "Write it yourself" }).click();
  await page.getByLabel("Title", { exact: true }).fill("1. Two Sum");
  await page.getByLabel("Question", { exact: true }).fill("Find two numbers in the list that add up to the target value.");
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByRole("status").filter({ hasText: "You already have this question" })).toContainText("already in this folder");

  await page.getByLabel("Title", { exact: true }).fill("Count the vowels");
  await page.getByLabel("Question", { exact: true }).fill("Given a word, count how many letters in it are vowels.");
  await page.getByText("Add automatic test checking").click();
  await page.getByLabel("Function name").fill("countVowels");
  await page.getByLabel("Returns").selectOption("int");
  await page.getByLabel("Parameters").fill("word:string");
  await page.getByLabel("Test cases, one per line").fill('"apple" => 2\n"sky" => 0\n"queue" => 4');
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added with 3 test cases." })).toBeVisible();

  // It practises like any other question.
  await page.getByRole("link", { name: "Practise it now" }).click();
  await expect(page.getByRole("heading", { name: "Count the vowels" })).toBeVisible();
  const slug = page.url().split("/").pop()!;
  await unlockEditor(page.request, slug);
  await page.reload();
  await setCode(page, "function countVowels(word) {\n  return [...word].filter((c) => 'aeiou'.includes(c)).length;\n}");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByRole("status", { name: "Results" })).toContainText("3 / 3 tests passed");

  // Another student cannot open it.
  const other = await page.context().browser()!.newContext({ baseURL: page.url().split("/problems")[0] });
  const stranger = await other.newPage();
  await signUp(stranger);
  expect((await stranger.request.get(`/problems/${slug}`)).status()).toBe(404);
  expect((await stranger.request.post(`/api/attempts/${slug}/explain`, { data: {} })).status()).toBe(404);
  await other.close();
});

test("AI import verifies tests, hides its solution and never duplicates", async ({ page }) => {
  await signUp(page);
  await enableAi(page);
  const { folder } = await (await page.request.post("/api/folders", { data: { name: "Asked in interviews" } })).json();
  await page.goto(`/folders/${folder.id}`);

  const paste = "Title: Total of a List\nWe were asked to return the total of all numbers in a list.";
  await page.getByLabel("Paste one question").fill(paste);
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Total of a List" })).toContainText(
    "Added with 5 verified test cases. 1 that did not match was removed.",
  );

  // Same text again, and the same title with different words.
  for (const text of [paste, "Total of a List\nSum every element of the given array and give back the result."]) {
    const reply = await (await page.request.post(`/api/folders/${folder.id}/import`, { data: { title: "", text } })).json();
    expect(reply.duplicate).toMatchObject({ title: "Total of a List", inFolder: true });
  }

  const two = await page.request.post(`/api/folders/${folder.id}/import`, {
    data: { title: "", text: "Here are two questions: reverse a list, and also sort a list please." },
  });
  expect(two.status()).toBe(400);
  expect((await two.json()).error).toContain("one problem at a time");

  await page.reload();
  await expect(page.locator("table.ledger tbody tr")).toHaveCount(1);
  await page.getByRole("link", { name: "Total of a List" }).first().click();
  const html = await page.content();
  expect(html).not.toContain("total += value");
  expect(html).not.toContain("wrong on purpose");

  // Delete it again.
  await page.goto(`/folders/${folder.id}`);
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete Total of a List" }).click();
  await expect(page.locator("table.ledger")).toHaveCount(0);
});

test("without a key the folder page points to the manual way", async ({ page }) => {
  await signUp(page);
  const { folder } = await (await page.request.post("/api/folders", { data: { name: "No AI" } })).json();
  const refused = await page.request.post(`/api/folders/${folder.id}/import`, {
    data: { title: "", text: "Return the largest number of a list of numbers you are given." },
  });
  expect(refused.status()).toBe(400);
  await page.goto(`/folders/${folder.id}`);
  await page.getByRole("tab", { name: "Paste it, AI prepares it" }).click();
  await expect(page.getByText("This needs an AI key.")).toBeVisible();
});
