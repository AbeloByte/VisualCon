"use client";

import { useSyncExternalStore } from "react";
import { Segmented } from "@/components/ui/Segmented";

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
  return <Segmented label="Theme" options={options} value={theme} onChange={setTheme} size="sm" />;
}

const options: { value: Theme; label: string }[] = [
  { value: "light", label: "light" },
  { value: "dark", label: "dark" },
];

// The same choice as one icon button, for the slim rail: shows the theme you'd switch to.
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      className="grid size-10 place-items-center rounded-md border-[1.5px] border-transparent text-ink outline-none transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-cobalt-bright"
    >
      <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
        {next === "dark" ? (
          <path d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8Z" strokeLinejoin="round" />
        ) : (
          <>
            <circle cx="10" cy="10" r="3.5" />
            <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" />
          </>
        )}
      </svg>
    </button>
  );
}
