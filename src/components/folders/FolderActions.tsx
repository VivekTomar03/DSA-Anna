"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { message, post } from "../api";

export function FolderActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");

  async function act(task: () => Promise<unknown>, after: () => void) {
    setError("");
    try {
      await task();
      after();
      router.refresh();
    } catch (cause) {
      setError(message(cause));
    }
  }

  return (
    <div className="stack" style={{ gap: 6 }}>
      {editing ? (
        <form
          className="row"
          onSubmit={(event) => {
            event.preventDefault();
            act(() => post(`/api/folders/${id}`, { name: value }, "PATCH"), () => setEditing(false));
          }}
        >
          <input className="input" style={{ width: 220 }} aria-label="Folder name" value={value} maxLength={60} autoFocus onChange={(e) => setValue(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!value.trim()}>
            Save
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="row">
          <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
            <Pencil size={13} aria-hidden /> Rename
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => {
              if (window.confirm(`Delete the folder "${name}"? The questions themselves are kept.`)) {
                act(() => post(`/api/folders/${id}`, undefined, "DELETE"), () => router.push("/folders"));
              }
            }}
          >
            <Trash2 size={13} aria-hidden /> Delete folder
          </button>
        </div>
      )}
      {error && <p className="bad small">{error}</p>}
    </div>
  );
}

export function RowActions({ folderId, slug, title, own }: { folderId: string; slug: string; title: string; own: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function act(task: () => Promise<unknown>) {
    try {
      await task();
      router.refresh();
    } catch (cause) {
      setError(message(cause));
    }
  }

  return (
    <div className="row" style={{ justifyContent: "flex-end", flexWrap: "nowrap" }}>
      {error && <span className="bad small">{error}</span>}
      <button
        type="button"
        className="btn btn-quiet btn-sm btn-icon"
        title="Remove from folder"
        aria-label={`Remove ${title} from this folder`}
        onClick={() => act(() => post(`/api/folders/${folderId}/remove`, { slug }))}
      >
        <X size={14} aria-hidden />
      </button>
      {own && (
        <button
          type="button"
          className="btn btn-quiet btn-sm btn-icon btn-danger"
          title="Delete your question"
          aria-label={`Delete ${title}`}
          onClick={() => {
            if (window.confirm(`Delete "${title}" from your account? Your attempts on it are removed too.`)) {
              act(() => post(`/api/questions/${slug}`, undefined, "DELETE"));
            }
          }}
        >
          <Trash2 size={14} aria-hidden />
        </button>
      )}
    </div>
  );
}
