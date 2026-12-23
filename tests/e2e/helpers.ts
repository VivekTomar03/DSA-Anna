import { expect, type APIRequestContext, type Page } from "@playwright/test";

let counter = 0;

/** A fresh account, signed in on this page's context. */
export async function signUp(page: Page, name = "Test Student") {
  const email = `student${Date.now()}${counter++}@example.com`;
  const response = await page.request.post("/api/auth/signup", { data: { name, email, password: "correct-horse" } });
  expect(response.ok()).toBeTruthy();
  return { email, password: "correct-horse" };
}

/** Replaces the text of the code editor. */
export async function setCode(page: Page, code: string) {
  await page.waitForFunction(() => (window as never as { monaco?: { editor: { getEditors(): unknown[] } } }).monaco?.editor.getEditors().length);
  await page.evaluate((value) => {
    const monaco = (window as never as { monaco: { editor: { getEditors(): { setValue(v: string): void }[] } } }).monaco;
    monaco.editor.getEditors()[0].setValue(value);
  }, code);
}

/** Does the two steps before the editor opens, through the API. */
export async function unlockEditor(request: APIRequestContext, slug: string) {
  const understood = await request.post(`/api/attempts/${slug}/understanding`, {
    data: { text: "I am given the input and must return the right answer for it." },
  });
  expect(understood.ok()).toBeTruthy();
  const dryRun = await request.post(`/api/attempts/${slug}/dryrun`, {
    data: { mode: "text", exampleIndex: 0, text: "step 1, step 2, then the answer" },
  });
  expect(dryRun.ok()).toBeTruthy();
}

export async function enableAi(page: Page) {
  const response = await page.request.post("/api/settings/key", {
    data: { provider: "anthropic", key: "sk-ant-test-key-1234" },
  });
  expect(response.ok()).toBeTruthy();
}

export const solutions = {
  twoSum: {
    javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
    seen.set(nums[i], i);
  }
}`,
    python: `def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, value in enumerate(nums):
        if target - value in seen:
            return [seen[target - value], i]
        seen[value] = i`,
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            if (seen.containsKey(target - nums[i])) return new int[]{seen.get(target - nums[i]), i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
  },
};

/** A one-page PDF containing the given line of text. */
export function makePdf(line: string): Buffer {
  const stream = `BT /F1 12 Tf 72 720 Td (${line.replace(/[()\\]/g, "\\$&")}) Tj ET`;
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>",
    `<</Length ${stream.length}>>\nstream\n${stream}\nendstream`,
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
  ];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const at = body.length;
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return at;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("");
  body += `trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(body, "latin1");
}
