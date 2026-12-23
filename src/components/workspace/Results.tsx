"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { CaseReport, PublicQuestion, RunReport } from "@/lib/types";
import { showValue } from "./format";

const TITLES: Record<RunReport["status"], string> = {
  accepted: "Accepted",
  wrong: "Wrong answer",
  compile_error: "Compile error",
  runtime_error: "Runtime error",
  timeout: "Time limit exceeded",
  unavailable: "Code can't run here",
  no_tests: "No tests yet",
};

function Case({ item, params }: { item: CaseReport; params: PublicQuestion["params"] }) {
  return (
    <dl className="case">
      <dt>Input</dt>
      <dd>
        {params.length === item.input.length
          ? item.input.map((value, i) => <div key={i}>{`${params[i].name} = ${showValue(value)}`}</div>)
          : item.input.map((value, i) => <div key={i}>{showValue(value)}</div>)}
      </dd>
      <dt>Expected</dt>
      <dd>{showValue(item.expected)}</dd>
      {item.error ? (
        <>
          <dt>Error</dt>
          <dd className="bad">{item.error}</dd>
        </>
      ) : (
        <>
          <dt>Your output</dt>
          <dd className={item.passed ? undefined : "bad"}>{showValue(item.got)}</dd>
        </>
      )}
      {item.stdout && (
        <>
          <dt>Printed</dt>
          <dd>{item.stdout}</dd>
        </>
      )}
    </dl>
  );
}

export function Results({
  report,
  mode,
  params,
}: {
  report: RunReport | null;
  mode: "run" | "submit";
  params: PublicQuestion["params"];
}) {
  const [selected, setSelected] = useState(0);
  if (!report) {
    return (
      <p className="muted small">
        <kbd>Ctrl</kbd> + <kbd>Enter</kbd> runs the examples. <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd> submits
        against every test.
      </p>
    );
  }
  const ok = report.status === "accepted";
  const current = report.cases[Math.min(selected, report.cases.length - 1)];

  return (
    <div className="stack" role="status" aria-label="Results">
      <div className="row spread">
        <strong className={ok ? "good" : "bad"}>
          {ok && mode === "run" ? "Examples pass" : TITLES[report.status]}
        </strong>
        {report.total > 0 && report.status !== "compile_error" && report.status !== "unavailable" && (
          <span className="label">
            {report.passed} / {report.total} {mode === "run" ? "examples" : "tests"} passed
          </span>
        )}
      </div>

      {report.message && report.status !== "accepted" && <pre className="io bad">{report.message}</pre>}

      {mode === "run" && report.cases.length > 1 && (
        <div className="segmented" role="tablist" aria-label="Example results">
          {report.cases.map((item, i) => (
            <button key={i} type="button" role="tab" aria-selected={selected === i} onClick={() => setSelected(i)}>
              {item.passed ? <Check size={12} aria-label="passed" className="good" /> : <X size={12} aria-label="failed" className="bad" />}{" "}
              Case {i + 1}
            </button>
          ))}
        </div>
      )}
      {mode === "submit" && current && <p className="label">First failing test{current.hidden ? " (hidden case)" : ""}</p>}
      {current && <Case item={current} params={params} />}
      {ok && mode === "run" && <p className="muted small">Now submit to check the hidden edge cases.</p>}
    </div>
  );
}
