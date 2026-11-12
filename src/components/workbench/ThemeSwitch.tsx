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
