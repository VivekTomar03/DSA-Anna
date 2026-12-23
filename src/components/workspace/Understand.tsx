"use client";

import { ArrowRight, Info } from "lucide-react";
import { useState } from "react";
import type { Attempt, PublicQuestion, Verdict } from "@/lib/types";
import { message, post } from "../api";
import { Rich } from "./format";
import { MicButton, SpeakButton } from "./voice";

export type StepReply = { attempt: Attempt; notice?: string };

export const VERDICT: Record<Verdict, { tone: string; title: string }> = {
  correct: { tone: "notice-good", title: "You've got it" },
  partial: { tone: "notice-warn", title: "Almost there" },
  wrong: { tone: "notice-bad", title: "Not quite" },
  mistake: { tone: "notice-warn", title: "Check one step" },
  unclear: { tone: "notice-warn", title: "I couldn't read that" },
  saved: { tone: "", title: "Saved" },
};

export function Understand({
  question,
  attempt,
  aiOn,
  onChange,
  onNext,
}: {
  question: PublicQuestion;
  attempt: Attempt;
  aiOn: boolean;
  onChange: (attempt: Attempt) => void;
  onNext: () => void;
}) {
  const [text, setText] = useState(attempt.understanding.text);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const state = attempt.understanding;

  async function submit() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const reply = await post<StepReply>(`/api/attempts/${question.slug}/understanding`, { text });
      setNotice(reply.notice ?? "");
      onChange(reply.attempt);
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="step stack">
      <div>
        <h2>Say it in your words</h2>
        <p className="muted small">What are you given, what must you return, and which rules matter? No solution yet.</p>
      </div>
      <textarea
        className="textarea"
        rows={6}
        aria-label="Your explanation of the question"
        placeholder="Mujhe ... diya hai, aur mujhe ... return karna hai. Dhyan dene wali baat ..."
        value={text}
        maxLength={3000}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="row spread">
        <MicButton onText={(spoken) => setText((current) => `${current} ${spoken}`.trim())} />
        <button type="button" className="btn btn-primary" onClick={submit} disabled={busy || text.trim().length < 15}>
          {busy ? "Checking..." : aiOn ? "Check my understanding" : "Save my explanation"}
        </button>
      </div>

      {error && (
        <p className="notice notice-bad" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notice notice-warn">
          <Info size={15} aria-hidden />
          {notice}
        </p>
      )}

      {state.tries > 0 && state.feedback && (
        <div className={`notice ${VERDICT[state.verdict ?? "saved"].tone}`} role="status">
          <div className="stack" style={{ gap: 4 }}>
            <strong>{VERDICT[state.verdict ?? "saved"].title}</strong>
            <Rich text={state.feedback} />
            <div>
              <SpeakButton text={state.feedback} />
            </div>
          </div>
        </div>
      )}
      {state.explanation && (
        <div className="notice">
          <div className="stack" style={{ gap: 4 }}>
            <strong>Here is the question, explained</strong>
            <Rich text={state.explanation} />
          </div>
        </div>
      )}
      {state.done && state.verdict === "saved" && question.edgeCases.length > 0 && (
        <div className="notice">
          <div className="stack" style={{ gap: 4 }}>
            <strong>Check yourself: did you think about these?</strong>
            <ul className="checklist">
              {question.edgeCases.map((edge) => (
                <li key={edge}>{edge}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {!state.done && state.tries > 0 && (
        <p className="muted small">Fix your explanation and check again. After one more try I will explain it myself.</p>
      )}
      {state.done && (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Next: dry run <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
