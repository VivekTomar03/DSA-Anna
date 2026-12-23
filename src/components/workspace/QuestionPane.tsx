"use client";

import Link from "next/link";
import { useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import { message, post } from "../api";
import { Rich, showInput, showValue } from "./format";
import { SpeakButton } from "./voice";

export type FolderChoice = { id: string; name: string; has: boolean };

function SaveToFolder({ slug, folders }: { slug: string; folders: FolderChoice[] }) {
  const [list, setList] = useState(folders);
  const [status, setStatus] = useState("");

  if (!list.length) {
    return (
      <Link href="/folders" className="small">
        Make a folder to save this
      </Link>
    );
  }
  return (
    <div className="row" style={{ gap: 6 }}>
      <select
        className="select select-sm"
        aria-label="Save to folder"
        value=""
        onChange={async (event) => {
          const folder = list.find((item) => item.id === event.target.value);
          if (!folder) return;
          try {
            await post(`/api/folders/${folder.id}/add`, { slug });
            setList((current) => current.map((item) => (item.id === folder.id ? { ...item, has: true } : item)));
            setStatus(`Saved to ${folder.name}`);
          } catch (cause) {
            setStatus(message(cause));
          }
        }}
      >
        <option value="">Save to folder...</option>
        {list.map((folder) => (
          <option key={folder.id} value={folder.id} disabled={folder.has}>
            {folder.name}
            {folder.has ? " (already in)" : ""}
          </option>
        ))}
      </select>
      <span className="muted small" role="status">
        {status}
      </span>
    </div>
  );
}

export function QuestionPane({
  question,
  folders,
  showEdgeCases,
}: {
  question: PublicQuestion;
  folders: FolderChoice[];
  showEdgeCases: boolean;
}) {
  const [tab, setTab] = useState<"question" | "explain">("question");
  const [explanation, setExplanation] = useState<{ text: string; source: string; notice?: string } | null>(null);
  const [error, setError] = useState("");

  async function explain() {
    setTab("explain");
    if (explanation) return;
    setError("");
    try {
      setExplanation(await post(`/api/attempts/${question.slug}/explain`, {}));
    } catch (cause) {
      setError(message(cause));
    }
  }

  return (
    <article className="question stack">
      <header className="stack" style={{ gap: 8 }}>
        <h1>{question.title}</h1>
        <div className="row" style={{ gap: 6 }}>
          <span className={`chip diff diff-${question.difficulty}`}>{question.difficulty}</span>
          <span className="chip">{question.topic}</span>
          {question.custom && <span className="chip">yours</span>}
        </div>
        <SaveToFolder slug={question.slug} folders={folders} />
      </header>

      <div className="segmented" role="tablist" aria-label="Question or explanation">
        <button type="button" role="tab" aria-selected={tab === "question"} onClick={() => setTab("question")}>
          Question
        </button>
        <button type="button" role="tab" aria-selected={tab === "explain"} onClick={explain}>
          Explain it to me
        </button>
      </div>

      {tab === "explain" ? (
        <div className="stack">
          {error && <p className="notice notice-bad">{error}</p>}
          {!explanation && !error && <p className="muted">Writing an explanation...</p>}
          {explanation && (
            <>
              <Rich text={explanation.text} />
              <div className="row spread">
                <SpeakButton text={explanation.text} />
                <span className="label">{explanation.source === "ai" ? "AI" : "Built-in"}</span>
              </div>
              {explanation.notice && <p className="notice notice-warn">{explanation.notice}</p>}
            </>
          )}
        </div>
      ) : (
        <>
          <Rich text={question.statement} />
          {question.custom && question.aiWritten && question.testCount > 0 && (
            <p className="notice">These test cases were written by AI. If one looks wrong, trust your reasoning and check it.</p>
          )}
          {question.examples.map((example, i) => (
            <section key={i} className="stack" style={{ gap: 4 }}>
              <p className="label">Example {i + 1}</p>
              <pre className="io">
                {`Input:  ${showInput(question.params, example.input)}\nOutput: ${showValue(example.output)}`}
              </pre>
              {example.explanation && <p className="muted small">{example.explanation}</p>}
            </section>
          ))}
          {question.constraints.length > 0 && (
            <section className="stack" style={{ gap: 4 }}>
              <p className="label">Constraints</p>
              <ul className="checklist mono">
                {question.constraints.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          )}
          {showEdgeCases && question.edgeCases.length > 0 && (
            <section className="stack" style={{ gap: 4 }}>
              <p className="label">Edge cases to handle</p>
              <ul className="checklist">
                {question.edgeCases.map((edge) => (
                  <li key={edge}>{edge}</li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </article>
  );
}
