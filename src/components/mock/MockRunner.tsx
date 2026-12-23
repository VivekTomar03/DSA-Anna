"use client";

import { Check, Play, Send } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGE_LABELS, LANGUAGES, type Language, type Mock, type PublicQuestion, type RunReport } from "@/lib/types";
import { message, post } from "../api";
import { Rich, showInput, showValue } from "../workspace/format";
import { Results } from "../workspace/Results";

const CodeEditor = dynamic(() => import("../workspace/CodeEditor"), {
  ssr: false,
  loading: () => <p className="muted small" style={{ padding: 16 }}>Loading the editor...</p>,
});

type Codes = Record<string, Partial<Record<Language, string>>>;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function MockRunner({ mock, questions, preferred }: { mock: Mock; questions: PublicQuestion[]; preferred: Language }) {
  const router = useRouter();
  const storageKey = `td-mock-${mock.id}`;
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<Language>(preferred);
  const [codes, setCodes] = useState<Codes>(mock.code);
  const [results, setResults] = useState(mock.results);
  const [report, setReport] = useState<{ report: RunReport; mode: "run" | "submit"; id: number } | null>(null);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [error, setError] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const finishing = useRef(false);
  const question = questions[index];
  const code = codes[question.slug]?.[language] ?? question.starterCode[language];

  // Unsubmitted code survives a refresh.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Codes | null;
      if (saved) setCodes(saved);
    } catch {
      // ignore a damaged entry
    }
  }, [storageKey]);

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    try {
      await post(`/api/mock/${mock.id}/finish`, {});
      localStorage.removeItem(storageKey);
      router.refresh();
    } catch (cause) {
      finishing.current = false;
      setError(message(cause));
    }
  }, [mock.id, router, storageKey]);

  useEffect(() => {
    const tick = () => {
      const seconds = Math.max(0, Math.round((Date.parse(mock.endsAt) - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) finish();
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [mock.endsAt, finish]);

  function edit(value: string) {
    setCodes((current) => {
      const next = { ...current, [question.slug]: { ...current[question.slug], [language]: value } };
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }

  async function run(mode: "run" | "submit") {
    setBusy(mode);
    setError("");
    try {
      const body = { slug: question.slug, language, code, tzOffset: new Date().getTimezoneOffset() };
      if (mode === "run") {
        const reply = await post<{ report: RunReport }>("/api/run", { ...body, mode, mock: true });
        setReport({ report: reply.report, mode, id: Date.now() });
      } else {
        const reply = await post<{ report: RunReport; mock: Mock }>(`/api/mock/${mock.id}/submit`, body);
        setResults(reply.mock.results);
        // During the test only the score is shown, not the failing case.
        setReport({ report: { ...reply.report, cases: [] }, mode, id: Date.now() });
      }
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="ws ws-mock">
      <div className="ws-pane ws-left stack">
        <div className="row spread">
          <span className="timer" role="timer" aria-label="Time left" data-low={left !== null && left < 300}>
            {left === null ? "--:--" : clock(left)}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => window.confirm("Finish the test now? You cannot come back to it.") && finish()}
          >
            Finish test
          </button>
        </div>
        <div className="segmented" role="tablist" aria-label="Questions">
          {questions.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={index === i}
              onClick={() => {
                setIndex(i);
                setReport(null);
                setError("");
              }}
            >
              {results[item.slug]?.solved && <Check size={12} aria-label="solved" className="good" />} Q{i + 1}
            </button>
          ))}
        </div>
        <h1 style={{ fontSize: 21 }}>{question.title}</h1>
        <div className="row" style={{ gap: 6 }}>
          <span className={`chip diff diff-${question.difficulty}`}>{question.difficulty}</span>
          {results[question.slug] && (
            <span className="chip">
              best {results[question.slug].passed}/{results[question.slug].total}
            </span>
          )}
        </div>
        <Rich text={question.statement} />
        {question.examples.map((example, i) => (
          <pre className="io" key={i}>{`Input:  ${showInput(question.params, example.input)}\nOutput: ${showValue(example.output)}`}</pre>
        ))}
        <ul className="checklist mono">
          {question.constraints.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <section className="ws-pane ws-mid" aria-label="Your code">
        <div className="code-bar">
          <select
            className="select select-sm"
            aria-label="Language"
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value as Language);
              setReport(null);
            }}
          >
            {LANGUAGES.map((item) => (
              <option key={item} value={item}>
                {LANGUAGE_LABELS[item]}
              </option>
            ))}
          </select>
          <span className="label">No hints during a test</span>
        </div>
        <div className="editor">
          <CodeEditor slug={`mock-${question.slug}`} language={language} value={code} onChange={edit} />
        </div>
        <div className="action-bar">
          <span />
          <div className="row">
            <button type="button" className="btn btn-sm" disabled={!!busy} onClick={() => run("run")}>
              <Play size={13} aria-hidden /> {busy === "run" ? "Running..." : "Run"}
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => run("submit")}>
              <Send size={13} aria-hidden /> {busy === "submit" ? "Checking..." : "Submit"}
            </button>
          </div>
        </div>
        <div className="results">
          {error && (
            <p className="notice notice-bad" role="alert">
              {error}
            </p>
          )}
          <Results key={report?.id ?? 0} report={report?.report ?? null} mode={report?.mode ?? "run"} params={question.params} />
        </div>
      </section>
    </div>
  );
}
