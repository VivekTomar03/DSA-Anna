"use client";

import { Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { QuestionRow } from "@/lib/types";
import { message, post } from "../api";

type AddResult =
  | { duplicate: { slug: string; title: string; inFolder: boolean } }
  | { added: { slug: string; title: string }; note: string };

const TABS = [
  { id: "ai", label: "Paste it, AI prepares it" },
  { id: "manual", label: "Write it yourself" },
  { id: "list", label: "From the 150" },
] as const;

/** What happened after "Add": added, or already there. */
function Outcome({ result, folderId, onDone }: { result: AddResult; folderId: string; onDone: (text: string) => void }) {
  const [error, setError] = useState("");
  if ("added" in result) {
    return (
      <p className="notice notice-good" role="status">
        <span>
          <strong>{result.added.title}</strong>: {result.note} <Link href={`/problems/${result.added.slug}`}>Practise it now</Link>
        </span>
      </p>
    );
  }
  const { slug, title, inFolder } = result.duplicate;
  return (
    <div className="notice notice-warn" role="status">
      <div className="stack" style={{ gap: 8 }}>
        <p>
          You already have this question: <Link href={`/problems/${slug}`}>{title}</Link>. It was not added again.
        </p>
        {inFolder ? (
          <p className="muted small">It is already in this folder.</p>
        ) : (
          <div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={async () => {
                try {
                  await post(`/api/folders/${folderId}/add`, { slug });
                  onDone(`${title} is now in this folder.`);
                } catch (cause) {
                  setError(message(cause));
                }
              }}
            >
              Add that one to this folder
            </button>
          </div>
        )}
        {error && <p className="bad small">{error}</p>}
      </div>
    </div>
  );
}

export function AddQuestion({
  folderId,
  aiOn,
  types,
  builtIn,
  inFolder,
}: {
  folderId: string;
  aiOn: boolean;
  types: string[];
  builtIn: QuestionRow[];
  inFolder: string[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>(aiOn ? "ai" : "manual");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AddResult | null>(null);
  const [done, setDone] = useState("");
  const [query, setQuery] = useState("");

  async function send(action: "import" | "manual", form: HTMLFormElement) {
    setBusy(true);
    setError("");
    setResult(null);
    setDone("");
    try {
      const reply = await post<AddResult>(`/api/folders/${folderId}/${action}`, Object.fromEntries(new FormData(form)));
      setResult(reply);
      if ("added" in reply) {
        form.reset();
        router.refresh();
      }
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(false);
    }
  }

  const matches = query.trim()
    ? builtIn.filter((row) => row.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
    : [];

  return (
    <section className="panel" aria-label="Add a question">
      <div className="panel-head">
        <h2>Add a question</h2>
        <span className="label">One at a time</span>
      </div>
      <div className="panel-body stack">
        <div className="segmented" role="tablist" aria-label="How to add">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id);
                setError("");
                setResult(null);
                setDone("");
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "ai" &&
          (aiOn ? (
            <form
              className="stack"
              onSubmit={(event) => {
                event.preventDefault();
                send("import", event.currentTarget);
              }}
            >
              <label className="field">
                <span>Title (optional)</span>
                <input className="input" name="title" maxLength={120} />
              </label>
              <label className="field">
                <span>Paste one question</span>
                <textarea className="textarea" name="text" rows={7} required minLength={30} maxLength={6000} />
                <span className="hint-text">
                  AI writes the statement, edge-case tests and hints, and solves it to check the tests. The solution is never
                  shown to you.
                </span>
              </label>
              <div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <Sparkles size={15} aria-hidden /> {busy ? "Preparing and checking..." : "Add question"}
                </button>
              </div>
              {busy && <p className="muted small">This can take a minute. Keep this page open.</p>}
            </form>
          ) : (
            <p className="notice">
              <span>
                This needs an AI key. <Link href="/settings">Add one in Settings</Link>, or use &quot;Write it yourself&quot;.
              </span>
            </p>
          ))}

        {tab === "manual" && (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              send("manual", event.currentTarget);
            }}
          >
            <label className="field">
              <span>Title</span>
              <input className="input" name="title" required minLength={3} maxLength={120} />
            </label>
            <label className="field">
              <span>Question</span>
              <textarea className="textarea" name="statement" rows={5} required minLength={20} maxLength={6000} />
            </label>
            <div className="row">
              <label className="field grow">
                <span>Difficulty</span>
                <select className="select" name="difficulty" defaultValue="medium">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>
              <label className="field grow">
                <span>Topic (optional)</span>
                <input className="input" name="topic" maxLength={40} placeholder="Array" />
              </label>
            </div>
            <label className="field">
              <span>Constraints (optional, one per line)</span>
              <textarea className="textarea mono" name="constraints" rows={2} maxLength={1000} style={{ minHeight: 56 }} />
            </label>
            <details>
              <summary>Add automatic test checking (optional)</summary>
              <div className="stack" style={{ marginTop: 12 }}>
                <div className="row">
                  <label className="field grow">
                    <span>Function name</span>
                    <input className="input mono" name="functionName" placeholder="findPair" maxLength={40} />
                  </label>
                  <label className="field grow">
                    <span>Returns</span>
                    <select className="select" name="returnType" defaultValue="">
                      <option value="">Choose a type</option>
                      {types.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Parameters</span>
                  <input className="input mono" name="params" placeholder="nums:int[], target:int" maxLength={300} />
                  <span className="hint-text">Types: {types.join(", ")}</span>
                </label>
                <label className="field">
                  <span>Test cases, one per line</span>
                  <textarea className="textarea mono" name="tests" rows={4} placeholder="[2,7,11], 9 => [0,1]" maxLength={8000} />
                  <span className="hint-text">Arguments in order, then =&gt;, then the expected answer. The first two are shown as examples.</span>
                </label>
              </div>
            </details>
            <div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Adding..." : "Add question"}
              </button>
            </div>
          </form>
        )}

        {tab === "list" && (
          <div className="stack">
            <input
              className="input"
              aria-label="Search the question list"
              placeholder="Search by title, e.g. two sum"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {matches.map((row) => {
              const already = inFolder.includes(row.slug);
              return (
                <div key={row.slug} className="row spread">
                  <span>
                    {row.title} <span className={`diff diff-${row.difficulty} small`}>{row.difficulty}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={already}
                    onClick={async () => {
                      setError("");
                      try {
                        await post(`/api/folders/${folderId}/add`, { slug: row.slug });
                        setDone(`${row.title} added.`);
                        router.refresh();
                      } catch (cause) {
                        setError(message(cause));
                      }
                    }}
                  >
                    {already ? "In folder" : <><Plus size={13} aria-hidden /> Add</>}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <p className="notice notice-bad" role="alert">
            {error}
          </p>
        )}
        {result && (
          <Outcome
            result={result}
            folderId={folderId}
            onDone={(text) => {
              setResult(null);
              setDone(text);
              router.refresh();
            }}
          />
        )}
        {done && (
          <p className="notice notice-good" role="status">
            {done}
          </p>
        )}
      </div>
    </section>
  );
}
