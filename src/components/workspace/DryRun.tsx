"use client";

import { ArrowRight, Camera, Info } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { Attempt, PublicQuestion } from "@/lib/types";
import { message, post } from "../api";
import { Rich, showInput, showValue } from "./format";
import { VERDICT, type StepReply } from "./Understand";
import type { Drawing, Snapshot } from "./Whiteboard";

const Whiteboard = dynamic(
  () => {
    // Fonts for the board are served by this app; set before the library loads.
    (window as unknown as { EXCALIDRAW_ASSET_PATH: string }).EXCALIDRAW_ASSET_PATH = "/excalidraw-assets/";
    return import("./Whiteboard");
  },
  { ssr: false, loading: () => <p className="muted small">Loading the whiteboard...</p> },
);

const MODES = [
  { id: "text", label: "Type" },
  { id: "draw", label: "Draw" },
  { id: "photo", label: "Photo of notebook" },
] as const;
type Mode = (typeof MODES)[number]["id"];

/** Shrinks a photo in the browser so uploads stay small. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function DryRun({
  question,
  attempt,
  onChange,
  onNext,
}: {
  question: PublicQuestion;
  attempt: Attempt;
  onChange: (attempt: Attempt) => void;
  onNext: () => void;
}) {
  const state = attempt.dryRun;
  const [mode, setMode] = useState<Mode>(state.mode ?? "text");
  const [index, setIndex] = useState(state.exampleIndex ?? 0);
  const [text, setText] = useState(state.text ?? "");
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const drawing = useRef<Drawing>({ elements: [] });
  const snapshot = useRef<Snapshot | null>(null);
  const example = question.examples[index];
  const shown = state.done || state.verdict === "unclear" ? question.examples[state.exampleIndex ?? 0] : undefined;

  async function submit() {
    setError("");
    setNotice("");
    let image: string | null | undefined;
    if (mode === "draw") {
      image = await snapshot.current?.();
      if (!image) return setError("Draw your dry run on the board first.");
    }
    if (mode === "photo") {
      if (!photo) return setError("Choose a photo of your notebook first.");
      image = photo;
    }
    setBusy(true);
    try {
      const reply = await post<StepReply>(`/api/attempts/${question.slug}/dryrun`, {
        mode,
        exampleIndex: index,
        text: mode === "draw" ? "" : text,
        image,
      });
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
        <h2>Dry run it by hand</h2>
        <p className="muted small">Trace one example step by step, as you would on paper, before any code.</p>
      </div>

      {question.examples.length > 0 ? (
        <div className="stack" style={{ gap: 6 }}>
          <div className="segmented" role="tablist" aria-label="Example to trace">
            {question.examples.map((_, i) => (
              <button key={i} type="button" role="tab" aria-selected={index === i} onClick={() => setIndex(i)}>
                Example {i + 1}
              </button>
            ))}
          </div>
          {example && <pre className="io">{showInput(question.params, example.input)}</pre>}
        </div>
      ) : (
        <p className="notice">Pick a small input of your own and trace it.</p>
      )}

      <div className="segmented" role="tablist" aria-label="How to write the dry run">
        {MODES.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={mode === item.id} onClick={() => setMode(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {mode === "text" && (
        <textarea
          className="textarea mono"
          rows={9}
          aria-label="Your dry run"
          placeholder={"step 1: ...\nstep 2: ...\nanswer: ..."}
          value={text}
          maxLength={4000}
          onChange={(event) => setText(event.target.value)}
        />
      )}
      {mode === "draw" && <Whiteboard drawing={drawing} snapshot={snapshot} />}
      {mode === "photo" && (
        <div className="stack">
          <label className="drop">
            <Camera size={18} aria-hidden />
            <span>{photo ? "Choose a different photo" : "Choose a photo of your notebook"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setError("");
                try {
                  setPhoto(await shrink(file));
                } catch {
                  setError("That file is not a picture this browser can open.");
                }
              }}
            />
          </label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo} alt="Your notebook page" className="photo" />}
          <input
            className="input"
            aria-label="Note about the photo"
            placeholder="Anything to add? (optional)"
            value={text}
            maxLength={500}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
      )}

      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={submit}
          disabled={busy || (mode === "text" && text.trim().length < 10)}
        >
          {busy ? "Checking..." : "Submit dry run"}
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

      {state.feedback && (
        <div className={`notice ${VERDICT[state.verdict ?? "saved"].tone}`} role="status">
          <div className="stack" style={{ gap: 4 }}>
            <strong>{VERDICT[state.verdict ?? "saved"].title}</strong>
            <Rich text={state.feedback} />
          </div>
        </div>
      )}
      {state.done && state.verdict === "saved" && shown && (
        <div className="notice" role="status">
          <div className="stack" style={{ gap: 4 }}>
            <strong>Compare your answer</strong>
            <p>
              Expected output: <code>{showValue(shown.output)}</code>
            </p>
            {shown.explanation && <p className="muted">{shown.explanation}</p>}
          </div>
        </div>
      )}
      {state.done && (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Next: write code <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
