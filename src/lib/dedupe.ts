// Finds "the same question again" without AI. With AI, the import also compares meaning.

/** "1. Two Sum", "two-sum" and "Two Sum!" all become "two sum". "Two Sum II" stays different. */
export function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/^\s*(leetcode\s*)?#?\d+\s*[.):-]\s*/, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(a|an|the)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const words = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

function shingles(list: string[]): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i + 3 <= list.length; i++) out.add(list.slice(i, i + 3).join(" "));
  return out;
}

export function sameText(a: string, b: string): boolean {
  const left = words(a);
  const right = words(b);
  if (!left.length || !right.length) return false;
  if (left.join(" ") === right.join(" ")) return true;
  if (left.length < 12 || right.length < 12) return false;
  const x = shingles(left);
  const y = shingles(right);
  let shared = 0;
  for (const item of x) if (y.has(item)) shared++;
  return shared / (x.size + y.size - shared) >= 0.6;
}

/** A pasted problem often starts with its title on a line of its own. */
export function firstLineTitle(text: string): string {
  const line = text.trim().split(/\r?\n/)[0].trim();
  return line.length <= 80 && !/[.?:]$/.test(line) ? line : "";
}

export type Known = { slug: string; title: string; texts: string[] };

export function findDuplicate(candidate: { title: string; text: string }, known: Known[]): Known | null {
  const titles = [candidate.title, firstLineTitle(candidate.text)].map(titleKey).filter(Boolean);
  return (
    known.find((item) => titles.includes(titleKey(item.title))) ??
    known.find((item) => item.texts.some((other) => sameText(candidate.text, other))) ??
    null
  );
}
