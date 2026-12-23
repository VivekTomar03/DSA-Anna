"use client";

import { Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { message, post } from "../api";

export function StartMock() {
  const router = useRouter();
  const [duration, setDuration] = useState(60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    try {
      const { id } = await post<{ id: string }>("/api/mock", { durationMin: duration });
      router.push(`/mock/${id}`);
      router.refresh();
    } catch (cause) {
      setError(message(cause));
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <div className="segmented" role="group" aria-label="Length">
          {[60, 90].map((value) => (
            <button key={value} type="button" aria-pressed={duration === value} onClick={() => setDuration(value)}>
              {value} minutes
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={start} disabled={busy}>
          <Timer size={15} aria-hidden /> {busy ? "Picking questions..." : "Start the test"}
        </button>
      </div>
      {error && (
        <p className="notice notice-bad" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
