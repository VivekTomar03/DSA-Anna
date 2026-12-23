"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Attempt, Language } from "@/lib/types";
import { message, post } from "../api";
import { Rich } from "./format";
import { SpeakButton } from "./voice";
import type { StepReply } from "./Understand";

const RUNGS = ["A nudge", "The idea", "A walkthrough", "One line"];

export function Anna({
  slug,
  attempt,
  aiOn,
  language,
  code,
  onChange,
}: {
  slug: string;
  attempt: Attempt;
  aiOn: boolean;
  language: Language;
  code: string;
  onChange: (attempt: Attempt) => void;
}) {
  const [busy, setBusy] = useState<"hint" | "review" | null>(null);
  const [doubt, setDoubt] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const count = attempt.hints.length;
  const seen = useRef(count);

  useEffect(() => {
    if (count > seen.current) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    seen.current = count;
  }, [count]);

  async function request(path: "hint" | "review", data: Record<string, unknown>) {
    setBusy(path);
    setError("");
    setNotice("");
    try {
      const reply = await post<StepReply>(`/api/attempts/${slug}/${path}`, { language, code, ...data });
      setNotice(reply.notice ?? "");
      onChange(reply.attempt);
      if (data.doubt) setDoubt("");
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="anna">
      <div className="anna-head">
        <span className="anna-mark" aria-hidden>
          A
        </span>
        <div>
          <h2>AI Anna</h2>
          <p className="label">{aiOn ? "Reading your code" : "Built-in hints"}</p>
        </div>
      </div>

      <ol className="ladder">
        {RUNGS.map((title, i) => {
          const level = i + 1;
          const hints = attempt.hints.filter((hint) => hint.level === level);
          return (
            <li key={title} data-open={level <= attempt.hintLevel}>
              <div className="rung">
                <b>{level}</b>
                <span>{title}</span>
                {level > attempt.hintLevel && <Lock size={13} aria-label="locked" />}
              </div>
              {hints.map((hint, j) => (
                <div className="hint" key={j}>
                  {hint.doubt && <p className="doubt">{hint.doubt}</p>}
                  <Rich text={hint.text} />
                  <div className="row spread">
                    <SpeakButton text={hint.text} />
                    <span className="label">{hint.source === "ai" ? "AI" : "Built-in"}</span>
                  </div>
                </div>
              ))}
            </li>
          );
        })}
      </ol>
      <div ref={end} />

      {attempt.hintLevel < 4 ? (
        <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => request("hint", { doubt: "" })}>
          {busy === "hint" ? "Thinking..." : attempt.hintLevel === 0 ? "Give me a hint" : `Next hint (${attempt.hintLevel + 1} of 4)`}
        </button>
      ) : (
        <p className="muted small">That is every hint. Trace your code on the failing input, one line at a time.</p>
      )}

      {aiOn ? (
        <form
          className="stack"
          style={{ gap: 6 }}
          onSubmit={(event) => {
            event.preventDefault();
            if (doubt.trim()) request("hint", { doubt });
          }}
        >
          <textarea
            className="textarea"
            style={{ minHeight: 64 }}
            aria-label="Ask AI Anna about your doubt"
            placeholder="Ya apna doubt poocho..."
            maxLength={600}
            value={doubt}
            onChange={(event) => setDoubt(event.target.value)}
          />
          <button type="submit" className="btn btn-sm" disabled={busy !== null || !doubt.trim()}>
            Ask
          </button>
        </form>
      ) : (
        <p className="muted small">
          <Link href="/settings">Add an AI key</Link> to ask your own questions.
        </p>
      )}

      {error && (
        <p className="notice notice-bad" role="alert">
          {error}
        </p>
      )}
      {notice && <p className="notice notice-warn">{notice}</p>}

      {attempt.solved && (
        <section className="review stack" style={{ gap: 8 }} aria-label="Review">
          <p className="label">Review</p>
          {attempt.review ? (
            <>
              {attempt.review.complexity && (
                <p>
                  Aim for <code>{attempt.review.complexity}</code>
                </p>
              )}
              {attempt.review.text ? (
                <Rich text={attempt.review.text} />
              ) : (
                <p className="muted small">Compare that with your own solution. Can you say why yours takes that long?</p>
              )}
            </>
          ) : (
            <button type="button" className="btn btn-sm" disabled={busy !== null} onClick={() => request("review", {})}>
              {busy === "review" ? "Reviewing..." : "Show the review"}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
