"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { message, post } from "./api";

export function AuthForm({ startWithSignup }: { startWithSignup: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(startWithSignup ? "signup" : "login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await post(`/api/auth/${mode}`, Object.fromEntries(new FormData(event.currentTarget)));
      router.push("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(message(cause));
      setBusy(false);
    }
  }

  return (
    <form className="auth-form stack" onSubmit={submit}>
      <h1>{signup ? "Create your account" : "Welcome back"}</h1>
      <div className="segmented" role="tablist" aria-label="Sign in or create account">
        {(["login", "signup"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => {
              setMode(value);
              setError("");
            }}
          >
            {value === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      {signup && (
        <label className="field">
          <span>Name</span>
          <input className="input" name="name" autoComplete="name" required minLength={2} maxLength={60} />
        </label>
      )}
      <label className="field">
        <span>Email</span>
        <input className="input" name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      <label className="field">
        <span>Password</span>
        <input
          className="input"
          name="password"
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          required
          minLength={8}
          maxLength={128}
        />
        {signup && <span className="hint-text">At least 8 characters.</span>}
      </label>

      {error && (
        <p className="notice notice-bad" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary btn-lg" disabled={busy}>
        {busy ? "One moment..." : signup ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
