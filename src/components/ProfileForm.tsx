"use client";

import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EXPERIENCE, LANGUAGE_LABELS, LANGUAGES, LEVELS, type Level, type User } from "@/lib/types";
import { message, post } from "./api";

const EXPERIENCE_LABELS = { student: "Student", "0-1": "Under 1 year", "1-3": "1 to 3 years", "3+": "3 years or more" };

export function ProfileForm({ name, profile }: { name: string; profile: User["profile"] }) {
  const router = useRouter();
  const [form, setForm] = useState({ name, ...profile });
  const [status, setStatus] = useState<{ tone: string; text: string } | null>(null);
  const [suggested, setSuggested] = useState<Level | null>(null);
  const [busy, setBusy] = useState<"save" | "resume" | null>(null);
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy("save");
    setStatus(null);
    try {
      await post("/api/profile", form, "PUT");
      setStatus({ tone: "notice-good", text: "Profile saved." });
      router.refresh();
    } catch (cause) {
      setStatus({ tone: "notice-bad", text: message(cause) });
    } finally {
      setBusy(null);
    }
  }

  async function upload(file: File) {
    setBusy("resume");
    setStatus(null);
    try {
      // The resume is summarised using the choices currently on screen.
      await post("/api/profile", form, "PUT");
      const data = new FormData();
      data.append("resume", file);
      const response = await fetch("/api/profile/resume", { method: "POST", body: data });
      const reply = (await response.json()) as { error?: string; summary: string; suggestedLevel: Level; source: "ai" | "form"; notice?: string };
      if (!response.ok) throw new Error(reply.error || "Upload failed.");
      setForm((current) => ({ ...current, summary: reply.summary, summarySource: reply.source }));
      setSuggested(reply.suggestedLevel);
      setStatus({
        tone: reply.notice ? "notice-warn" : "notice-good",
        text: reply.notice ? `${reply.notice} A basic summary was made instead.` : "Summary updated from your resume.",
      });
      router.refresh();
    } catch (cause) {
      setStatus({ tone: "notice-bad", text: message(cause) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <form className="stack-lg" onSubmit={save}>
      <section className="panel panel-body stack">
        <label className="field">
          <span>Name</span>
          <input className="input" value={form.name} maxLength={60} required minLength={2} onChange={(e) => set("name", e.target.value)} />
        </label>
        <div className="row">
          <label className="field grow">
            <span>Experience</span>
            <select className="select" value={form.experience} onChange={(e) => set("experience", e.target.value)}>
              {EXPERIENCE.map((value) => (
                <option key={value} value={value}>
                  {EXPERIENCE_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="field grow">
            <span>Preferred language</span>
            <select className="select" value={form.language} onChange={(e) => set("language", e.target.value)}>
              {LANGUAGES.map((value) => (
                <option key={value} value={value}>
                  {LANGUAGE_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="field grow">
            <span>Level</span>
            <select className="select" value={form.level} onChange={(e) => set("level", e.target.value)}>
              {LEVELS.map((value) => (
                <option key={value} value={value}>
                  {value[0].toUpperCase() + value.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {suggested && suggested !== form.level && (
          <p className="notice">
            <span>
              From your resume, <strong>{suggested}</strong> looks right.{" "}
              <button type="button" className="btn btn-sm" onClick={() => set("level", suggested)}>
                Use it
              </button>
            </span>
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>About you, for AI Anna</h2>
          <span className="label">{form.summarySource === "ai" ? "Written by AI" : form.summarySource === "edited" ? "Edited by you" : ""}</span>
        </div>
        <div className="panel-body stack">
          <label className="drop">
            <Upload size={18} aria-hidden />
            <span>
              <strong>{busy === "resume" ? "Reading your resume..." : "Upload your resume (PDF, up to 2 MB)"}</strong>
              <br />
              <span className="muted small">The file is not stored. Emails and phone numbers are removed before summarising.</span>
            </span>
            <input
              type="file"
              accept="application/pdf"
              disabled={busy !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload(file);
                event.target.value = "";
              }}
            />
          </label>
          <label className="field">
            <span>Summary</span>
            <textarea className="textarea" rows={4} maxLength={1000} value={form.summary} onChange={(e) => set("summary", e.target.value)} />
            <span className="hint-text">Keep it short. You can edit anything here.</span>
          </label>
        </div>
      </section>

      {status && (
        <p className={`notice ${status.tone}`} role="status">
          {status.text}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-primary" disabled={busy !== null}>
          {busy === "save" ? "Saving..." : "Save profile"}
        </button>
      </div>
    </form>
  );
}
