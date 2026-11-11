"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";
const THEME_EVENT = "visualcon-theme";

function readTheme(): Theme {
  const picked = document.documentElement.dataset.theme;
  if (picked === "light" || picked === "dark") return picked;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage blocked: the choice still applies for this visit.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function ThemeSwitch() {
  // null on the server, so neither option renders as selected until we know.
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);
  const options: Theme[] = ["light", "dark"];

  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-full border-[1.5px] border-ink p-0.5">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          role="radio"
          aria-checked={theme === opt}
          onClick={() => setTheme(opt)}
          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase transition-colors ${
            theme === opt ? "bg-ink text-paper" : "text-ink hover:bg-ink/10"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
