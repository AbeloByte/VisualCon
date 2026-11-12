"use client";

import { useEffect, useSyncExternalStore } from "react";

// Folds the sidebar down to a slim rail of figure numbers on desktop; open is the default. The state lives on <html data-sidebar> so the
// layout is pure CSS (the `folded:` variant) and the saved choice applies before first paint.
const FOLD_EVENT = "visualcon-sidebar";

const readFolded = () => document.documentElement.dataset.sidebar === "folded";

function subscribe(onChange: () => void) {
  window.addEventListener(FOLD_EVENT, onChange);
  return () => window.removeEventListener(FOLD_EVENT, onChange);
}

function setFolded(folded: boolean) {
  const root = document.documentElement;
  if (folded) root.dataset.sidebar = "folded";
  else delete root.dataset.sidebar;
  try {
    localStorage.setItem("sidebar", folded ? "folded" : "open");
  } catch {
    // Storage blocked: the fold still applies for this visit.
  }
  window.dispatchEvent(new Event(FOLD_EVENT));
}

export function SidebarFold() {
  const folded = useSyncExternalStore(subscribe, readFolded, () => false);

  // Ctrl/⌘ + B, as in most editors.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setFolded(!readFolded());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setFolded(!folded)}
      aria-expanded={!folded}
      aria-controls="figure-rail"
      aria-label={folded ? "Unfold the sidebar" : "Fold the sidebar"}
      title={`${folded ? "Unfold" : "Fold"} the sidebar (Ctrl+B)`}
      className="hidden items-center gap-2 rounded-md px-2 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted outline-none transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt-bright lg:flex lg:folded:justify-center"
    >
      <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true" className="shrink-0 transition-transform lg:folded:rotate-180">
        <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="lg:folded:hidden">Fold</span>
    </button>
  );
}
