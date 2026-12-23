"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page page-narrow stack">
      <h1>Something broke on this page</h1>
      <p className="muted">Your saved work is safe. Try loading it again.</p>
      <div>
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
