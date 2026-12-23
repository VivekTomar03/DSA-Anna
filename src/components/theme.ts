"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The active theme, so the editor and whiteboard can follow it. */
export const useTheme = () => useSyncExternalStore(subscribe, current, (): Theme => "light");

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("td-theme", theme);
  } catch {
    // private mode: the choice lasts for this visit only
  }
}
