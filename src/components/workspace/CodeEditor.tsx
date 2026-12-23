"use client";

import Editor, { loader, type Monaco } from "@monaco-editor/react";
import type { Language } from "@/lib/types";
import { useTheme } from "../theme";

// Monaco is served by this app (see scripts/copy-assets.mjs), not a CDN.
loader.config({ paths: { vs: "/monaco/vs" } });

const EXTENSION: Record<Language, string> = { javascript: "js", python: "py", java: "java" };

function defineThemes(monaco: Monaco) {
  const theme = (base: "vs" | "vs-dark", colors: Record<string, string>) => ({ base, inherit: true, rules: [], colors });
  monaco.editor.defineTheme(
    "td-light",
    theme("vs", {
      "editor.background": "#ffffff",
      "editor.foreground": "#121622",
      "editor.lineHighlightBackground": "#f2f3f7",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#9aa1b1",
      "editorLineNumber.activeForeground": "#2a45d0",
      "editorCursor.foreground": "#2a45d0",
      "editor.selectionBackground": "#dbe1fa",
      "editorIndentGuide.background1": "#e6e9ef",
      "editorWidget.background": "#ffffff",
      "editorWidget.border": "#dfe3ea",
    }),
  );
  monaco.editor.defineTheme(
    "td-dark",
    theme("vs-dark", {
      "editor.background": "#121723",
      "editor.foreground": "#e8ebf3",
      "editor.lineHighlightBackground": "#181e2d",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#56607a",
      "editorLineNumber.activeForeground": "#8a9cff",
      "editorCursor.foreground": "#8a9cff",
      "editor.selectionBackground": "#2c3766",
      "editorIndentGuide.background1": "#232a3b",
      "editorWidget.background": "#1a2030",
      "editorWidget.border": "#343d52",
    }),
  );
}

export default function CodeEditor({
  slug,
  language,
  value,
  onChange,
}: {
  slug: string;
  language: Language;
  value: string;
  onChange: (value: string) => void;
}) {
  const theme = useTheme();
  return (
    <Editor
      path={`${slug}.${EXTENSION[language]}`}
      language={language}
      value={value}
      theme={theme === "dark" ? "td-dark" : "td-light"}
      beforeMount={defineThemes}
      onChange={(next) => onChange(next ?? "")}
      loading={<p className="muted small" style={{ padding: 16 }}>Loading the editor...</p>}
      options={{
        ariaLabel: "Code editor",
        fontFamily: "'JetBrains Mono Variable', Consolas, monospace",
        fontSize: 13.5,
        lineHeight: 21,
        fontLigatures: false,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: language === "javascript" ? 2 : 4,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: "line",
        overviewRulerLanes: 0,
        fixedOverflowWidgets: true,
      }}
    />
  );
}
