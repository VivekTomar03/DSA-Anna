// AI Anna must not hand out code. This counts how much code a reply contains.
const CODE_LINE: RegExp[] = [
  /^(def\s+\w+\s*\(|class\s+\w+\s*[:({])/,
  /^(for|while|if|else if|switch)\s*\(/,
  /^(const|let|var)\s+[\w[{]/,
  /^(public|private|protected|static)\s+[\w<[]/,
  /^(import\s+[\w{*]|from\s+[\w.]+\s+import\s)/,
  /^function\s*\w*\s*\(/,
  /^for\s+[\w, ()]+\s+in\s+.+:\s*(\S.*)?$/,
  /^(while|if|elif)\s+.*(==|!=|<=|>=|<|>|\bin\b|\bnot\b|\(|\[).*:\s*$/,
  /^(if|elif|while)\b.*:\s*(return|continue|break)\b/,
  /^else\s*:/,
  /^return\s+[\w[{("'`-].*[;)\]}]$/,
  /^return\s+[\w.]+(\[.*\])?$/,
  /[;{}]$/,
  /\)\s*=>|=>\s*\{/,
  // An assignment into an index or property, or whose right side calls or indexes something.
  /^[A-Za-z_]\w*(\[[^\]]*\]|\.[A-Za-z_]\w*)+\s*[+\-*/|&]?=(?!=)\s*[A-Za-z_]/,
  /^[A-Za-z_]\w*\s*[+\-*/|&]?=(?!=)\s*.*\b[A-Za-z_]\w*[.([]/,
];

const looksLikeCode = (line: string) => CODE_LINE.some((pattern) => pattern.test(line));

export function codeLines(reply: string): number {
  let count = 0;
  let fenced = false;
  for (const raw of reply.split("\n")) {
    let line = raw.trim();
    if (line.startsWith("```")) {
      fenced = !fenced;
      continue;
    }
    if (!line) continue;
    if (fenced) {
      count++;
      continue;
    }
    line = line.replace(/^([-*•]|\d+[.)])\s+/, "");
    const inline = [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1].trim()).filter(looksLikeCode).length;
    const whole = line.replace(/^`|`$/g, "");
    // The two semicolons of a `for (;;)` header do not make it three statements.
    const statements = (whole.replace(/\bfor\s*\((?:[^;]*;){2}[^{]*?\)/g, "for").match(/;/g) ?? []).length;
    if (statements > 1) count += statements;
    else if (inline) count += inline;
    else if (looksLikeCode(whole)) count++;
  }
  return count;
}

export const MAX_REPLY = 1500;

export const isSafeReply = (reply: string, maxCodeLines: number) =>
  reply.length <= MAX_REPLY && codeLines(reply) <= maxCodeLines;
