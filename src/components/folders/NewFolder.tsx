"use client";

import { FolderPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { message, post } from "../api";

export function NewFolder() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { folder } = await post<{ folder: { id: string } }>("/api/folders", { name });
      router.push(`/folders/${folder.id}`);
      router.refresh();
    } catch (cause) {
      setError(message(cause));
      setBusy(false);
    }
  }

  return (
    <form className="stack" style={{ gap: 6 }} onSubmit={create}>
      <div className="row">
        <input
          className="input"
          style={{ width: 240 }}
          aria-label="New folder name"
          placeholder="e.g. Amazon prep"
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !name.trim()}>
          <FolderPlus size={15} aria-hidden /> New folder
        </button>
      </div>
      {error && (
        <p className="bad small" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
