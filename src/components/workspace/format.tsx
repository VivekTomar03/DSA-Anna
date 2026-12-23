import { Fragment } from "react";

/** Plain text with `code` spans and blank-line paragraphs. Never renders HTML from the text. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => (
        <p key={i} style={{ whiteSpace: "pre-wrap" }}>
          {block.split(/`([^`]+)`/g).map((part, j) => (j % 2 ? <code key={j}>{part}</code> : <Fragment key={j}>{part}</Fragment>))}
        </p>
      ))}
    </>
  );
}

export function showValue(value: unknown, max = 600): string {
  const text = value === undefined ? "nothing" : JSON.stringify(value);
  return text.length > max ? `${text.slice(0, max)} …` : text;
}

/** "nums = [1,2], target = 3" */
export const showInput = (names: { name: string }[], input: unknown[]) =>
  names.length === input.length
    ? input.map((value, i) => `${names[i].name} = ${showValue(value)}`).join(", ")
    : input.map((value) => showValue(value)).join(", ");
