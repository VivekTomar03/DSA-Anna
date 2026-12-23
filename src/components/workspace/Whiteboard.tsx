"use client";

import { Excalidraw, exportToBlob } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useCallback, useEffect, useRef } from "react";
import { useTheme } from "../theme";

export type Drawing = { elements: readonly unknown[] };

/** The picture of the board as a PNG data URL, or null when nothing is drawn. */
export type Snapshot = () => Promise<string | null>;

export default function Whiteboard({
  drawing,
  snapshot,
}: {
  /** Kept by the parent so the sketch survives switching steps. */
  drawing: React.RefObject<Drawing>;
  snapshot: React.RefObject<Snapshot | null>;
}) {
  const theme = useTheme();
  const api = useRef<ExcalidrawImperativeAPI | null>(null);
  const initial = useRef(drawing.current.elements);

  const ready = useCallback(
    (next: ExcalidrawImperativeAPI) => {
      api.current = next;
      snapshot.current = async () => {
        const elements = next.getSceneElements();
        if (!elements.length) return null;
        const blob = await exportToBlob({
          elements,
          files: next.getFiles(),
          appState: { ...next.getAppState(), exportBackground: true, viewBackgroundColor: "#ffffff" },
          mimeType: "image/png",
          maxWidthOrHeight: 1400,
        });
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
      };
    },
    [snapshot],
  );

  useEffect(() => () => void (snapshot.current = null), [snapshot]);

  return (
    <div className="board">
      <Excalidraw
        excalidrawAPI={ready}
        theme={theme}
        initialData={{ elements: initial.current as never }}
        onChange={(elements) => {
          drawing.current = { elements };
        }}
        UIOptions={{ canvasActions: { loadScene: false, saveToActiveFile: false, export: false, toggleTheme: false } }}
      />
    </div>
  );
}
