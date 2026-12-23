"use client";

import { Check, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { QuestionRow } from "@/lib/types";

export type Status = "solved" | "tried" | undefined;

const BANKS = [
  { id: "top20", label: "Top 20" },
  { id: "top50", label: "Top 50" },
  { id: "top150", label: "All 150" },
] as const;

export function StatusDot({ status }: { status: Status }) {
  const label = status === "solved" ? "Solved" : status === "tried" ? "Started" : "Not started";
  return (
    <span className="status-dot" data-state={status} role="img" aria-label={label} title={label}>
      {status === "solved" && <Check size={12} strokeWidth={3} aria-hidden />}
    </span>
  );
}

export function QuestionTable({ rows, status }: { rows: QuestionRow[]; status: Record<string, Status> }) {
  const [bank, setBank] = useState<(typeof BANKS)[number]["id"]>("top20");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [state, setState] = useState("");
  const [query, setQuery] = useState("");

  const topics = useMemo(() => [...new Set(rows.map((row) => row.topic))], [rows]);
  const shown = rows.filter(
    (row) =>
      row.banks.includes(bank) &&
      (!topic || row.topic === topic) &&
      (!difficulty || row.difficulty === difficulty) &&
      (!state || (status[row.slug] ?? "new") === state) &&
      (!query || `${row.title} ${row.pattern}`.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const solved = shown.filter((row) => status[row.slug] === "solved").length;

  return (
    <div className="stack">
      <div className="row spread">
        <div className="segmented" role="tablist" aria-label="Practice set">
          {BANKS.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={bank === item.id} onClick={() => setBank(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <span className="label">
          {solved} of {shown.length} solved
        </span>
      </div>

      <div className="row">
        <label className="grow" style={{ position: "relative", maxWidth: 320 }}>
          <span className="sr-only">Search questions</span>
          <Search size={15} aria-hidden style={{ position: "absolute", left: 11, top: 12, color: "var(--muted)" }} />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Search title or pattern"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select className="select" style={{ width: 170 }} aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">All topics</option>
          {topics.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select className="select" style={{ width: 140 }} aria-label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">Any level</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select className="select" style={{ width: 140 }} aria-label="Status" value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">Any status</option>
          <option value="new">Not started</option>
          <option value="tried">Started</option>
          <option value="solved">Solved</option>
        </select>
      </div>

      <div className="ledger-wrap">
        <table className="ledger">
          <thead>
            <tr>
              <th>
                <span className="sr-only">Status</span>
              </th>
              <th>No.</th>
              <th>Question</th>
              <th>Topic</th>
              <th>Level</th>
              <th>Pattern</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.slug}>
                <td className="num">
                  <StatusDot status={status[row.slug]} />
                </td>
                <td className="num">{row.number}</td>
                <td className="title-cell">
                  <Link href={`/problems/${row.slug}`} className={row.status === "draft" ? "soon" : undefined}>
                    {row.title}
                  </Link>
                  {row.status === "draft" && (
                    <span className="chip" style={{ marginLeft: 8 }}>
                      soon
                    </span>
                  )}
                </td>
                <td>{row.topic}</td>
                <td>
                  <span className={`diff diff-${row.difficulty}`}>{row.difficulty}</span>
                </td>
                <td className="muted">{row.pattern}</td>
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={6} className="muted">
                  No question matches these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
