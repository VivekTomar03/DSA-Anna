"use client";

import { Check, Lock, Play, RotateCcw, Send } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGE_LABELS, LANGUAGES, type Attempt, type Language, type PublicQuestion, type RunReport } from "@/lib/types";
import { message, post } from "../api";
import { Anna } from "./Anna";
import { DryRun } from "./DryRun";
import { QuestionPane, type FolderChoice } from "./QuestionPane";
import { Results } from "./Results";
import { Understand } from "./Understand";

const CodeEditor = dynamic(() => import("./CodeEditor"), {
  ssr: false,
  loading: () => <p className="muted small" style={{ padding: 16 }}>Loading the editor...</p>,
});

type Step = "understand" | "dryrun" | "code";
type Sizes = { left: number; right: number };

const clamp = (value: number) => Math.min(45, Math.max(18, value));
const canCode = (attempt: Attempt) => attempt.solved || (attempt.understanding.done && attempt.dryRun.done);
const firstStep = (attempt: Attempt): Step =>
  canCode(attempt) ? "code" : attempt.understanding.done ? "dryrun" : "understand";

/** Draggable column widths, remembered on this device. */
function useColumns() {
  const [sizes, setSizes] = useState<Sizes>({ left: 29, right: 24 });
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("td-columns") ?? "") as Sizes;
      if (saved.left && saved.right) setSizes({ left: clamp(saved.left), right: clamp(saved.right) });
    } catch {
      // nothing saved yet
    }
  }, []);

  const set = useCallback((side: keyof Sizes, value: number) => {
    setSizes((current) => {
      const next = { ...current, [side]: clamp(value) };
      localStorage.setItem("td-columns", JSON.stringify(next));
      return next;
    });
  }, []);

  function divider(side: keyof Sizes, label: string) {
    const direction = side === "left" ? 1 : -1;
    return (
      <div
        className="divider"
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={Math.round(sizes[side])}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") set(side, sizes[side] - 2 * direction);
          if (event.key === "ArrowRight") set(side, sizes[side] + 2 * direction);
        }}
        onPointerDown={(event) => {
          event.preventDefault();
          const width = box.current!.getBoundingClientRect().width;
          const startX = event.clientX;
          const start = sizes[side];
          const move = (moved: PointerEvent) => set(side, start + ((moved.clientX - startX) / width) * 100 * direction);
          const stop = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", stop);
            document.body.style.userSelect = "";
          };
          document.body.style.userSelect = "none";
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", stop);
        }}
      />
    );
  }

  return { sizes, box, divider };
}

export function Workspace({
  question,
  initial,
  aiOn,
  preferred,
  folders,
}: {
  question: PublicQuestion;
  initial: Attempt;
  aiOn: boolean;
  preferred: Language;
  folders: FolderChoice[];
}) {
  const [attempt, setAttempt] = useState(initial);
  const [step, setStep] = useState<Step>(() => firstStep(initial));
  const [round, setRound] = useState(0);
  const [language, setLanguage] = useState<Language>(initial.code[initial.language] ? initial.language : preferred);
  const [codes, setCodes] = useState<Record<Language, string>>(() => ({ ...question.starterCode, ...initial.code }));
  const [saveState, setSaveState] = useState("");
  const [running, setRunning] = useState<"run" | "submit" | null>(null);
  const [report, setReport] = useState<{ report: RunReport; mode: "run" | "submit"; id: number } | null>(null);
  const [error, setError] = useState("");
  const saved = useRef<Record<Language, string>>(codes);
  const { sizes, box, divider } = useColumns();
  const unlocked = canCode(attempt);
  const code = codes[language];

  useEffect(() => {
    if (code === saved.current[language]) return;
    setSaveState("Saving...");
    const timer = setTimeout(async () => {
      try {
        await post(`/api/attempts/${question.slug}/code`, { language, code });
        saved.current = { ...saved.current, [language]: code };
        setSaveState("Saved");
      } catch {
        setSaveState("Not saved");
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [code, language, question.slug]);

  const run = useCallback(
    async (mode: "run" | "submit") => {
      if (running) return;
      setRunning(mode);
      setError("");
      try {
        const reply = await post<{ report: RunReport; attempt: Attempt }>("/api/run", {
          slug: question.slug,
          language,
          code,
          mode,
          tzOffset: new Date().getTimezoneOffset(),
        });
        saved.current = { ...saved.current, [language]: code };
        setSaveState("Saved");
        setAttempt(reply.attempt);
        setReport({ report: reply.report, mode, id: Date.now() });
      } catch (cause) {
        setError(message(cause));
      } finally {
        setRunning(null);
      }
    },
    [code, language, question.slug, running],
  );

  // Capture phase, so the shortcut wins over the editor's own Ctrl+Enter.
  const latestRun = useRef(run);
  latestRun.current = run;
  useEffect(() => {
    if (step !== "code" || !unlocked) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      event.stopPropagation();
      latestRun.current(event.shiftKey ? "submit" : "run");
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [step, unlocked]);

  async function startAgain() {
    if (!window.confirm("Clear your explanation, dry run and hints for this question? Your code stays.")) return;
    try {
      const reply = await post<{ attempt: Attempt }>(`/api/attempts/${question.slug}/reset`, {});
      setAttempt(reply.attempt);
      setRound((value) => value + 1);
      setReport(null);
      setStep("understand");
    } catch (cause) {
      setError(message(cause));
    }
  }

  const STEPS: { id: Step; label: string; done: boolean }[] = [
    { id: "understand", label: "Understand", done: attempt.understanding.done },
    { id: "dryrun", label: "Dry run", done: attempt.dryRun.done },
    { id: "code", label: "Code", done: attempt.solved },
  ];

  return (
    <div
      className="ws"
      ref={box}
      style={{ "--left": `${sizes.left}%`, "--right": `${sizes.right}%` } as React.CSSProperties}
    >
      <div className="ws-pane ws-left">
        <QuestionPane question={question} folders={folders} showEdgeCases={attempt.understanding.done || attempt.solved} />
      </div>
      {divider("left", "Resize the question panel")}

      <section className="ws-pane ws-mid" aria-label="Your work">
        <div className="stepper">
          <div role="tablist" aria-label="Steps" className="row" style={{ gap: 0 }}>
            {STEPS.map((item, i) => (
              <button key={item.id} type="button" role="tab" aria-selected={step === item.id} onClick={() => setStep(item.id)}>
                <span className="step-num" data-done={item.done}>
                  {item.done ? <Check size={11} strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                {item.label}
                {item.id === "code" && !unlocked && <Lock size={12} aria-label="locked" />}
              </button>
            ))}
          </div>
          {(attempt.understanding.tries > 0 || attempt.dryRun.done) && (
            <button type="button" className="btn btn-quiet btn-sm" onClick={startAgain}>
              <RotateCcw size={13} aria-hidden /> Start over
            </button>
          )}
        </div>

        {step === "understand" && (
          <div className="step-scroll">
            <Understand key={round} question={question} attempt={attempt} aiOn={aiOn} onChange={setAttempt} onNext={() => setStep("dryrun")} />
          </div>
        )}
        {step === "dryrun" && (
          <div className="step-scroll">
            <DryRun key={round} question={question} attempt={attempt} onChange={setAttempt} onNext={() => setStep("code")} />
          </div>
        )}
        {step === "code" && !unlocked && (
          <div className="step-scroll">
            <div className="locked stack">
              <Lock size={22} aria-hidden />
              <h2>Think first, then code</h2>
              <p className="muted">
                The editor opens once you have explained the question and submitted a dry run. It does not have to be right.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(attempt.understanding.done ? "dryrun" : "understand")}
              >
                {attempt.understanding.done ? "Go to the dry run" : "Explain the question"}
              </button>
            </div>
          </div>
        )}
        {step === "code" && unlocked && (
          <>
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
              <span className="muted small grow" role="status">
                {saveState}
              </span>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={() => {
                  if (window.confirm("Replace your code with the starter code?")) {
                    setCodes((current) => ({ ...current, [language]: question.starterCode[language] }));
                  }
                }}
              >
                Reset code
              </button>
            </div>
            <div className="editor">
              <CodeEditor
                slug={question.slug}
                language={language}
                value={code}
                onChange={(value) => setCodes((current) => ({ ...current, [language]: value }))}
              />
            </div>
            <div className="action-bar">
              {attempt.solved ? <span className="good small">Solved</span> : <span />}
              <div className="row">
                {question.testCount === 0 && <span className="muted small">No test cases for this question</span>}
                <button type="button" className="btn btn-sm" disabled={!!running || !question.testCount} onClick={() => run("run")}>
                  <Play size={13} aria-hidden /> {running === "run" ? "Running..." : "Run"}
                </button>
                <button type="button" className="btn btn-primary btn-sm" disabled={!!running || !question.testCount} onClick={() => run("submit")}>
                  <Send size={13} aria-hidden /> {running === "submit" ? "Checking..." : "Submit"}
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
          </>
        )}
      </section>
      {divider("right", "Resize the AI Anna panel")}

      <aside className="ws-pane" aria-label="AI Anna">
        <Anna slug={question.slug} attempt={attempt} aiOn={aiOn} language={language} code={code} onChange={setAttempt} />
      </aside>
    </div>
  );
}
