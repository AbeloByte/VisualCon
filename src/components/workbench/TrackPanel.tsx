"use client";

import { useSyncExternalStore } from "react";

// A track's header in the sidebar, as a fold switch. Folded, the track shows only the figure you're on,
// so you still see where you are. The choice is remembered per track. The list itself is passed in as
// children and hides its rows through the `data-collapsed` flag (group/track).

const TRACK_EVENT = "visualcon-track";
const storageKey = (id: string) => `track:${id}`;

function readCollapsed(id: string) {
  try {
    return localStorage.getItem(storageKey(id)) === "collapsed";
  } catch {
    return false; // storage blocked: start open
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(TRACK_EVENT, onChange);
  return () => window.removeEventListener(TRACK_EVENT, onChange);
}

function setCollapsed(id: string, collapsed: boolean) {
  try {
    localStorage.setItem(storageKey(id), collapsed ? "collapsed" : "open");
  } catch {
    // Storage blocked: nothing to remember it in.
  }
  window.dispatchEvent(new Event(TRACK_EVENT));
}

export function TrackPanel({ id, title, count, children }: { id: string; title: string; count: number; children: React.ReactNode }) {
  // Open on the server; the saved choice applies once the page is running.
  const collapsed = useSyncExternalStore(subscribe, () => readCollapsed(id), () => false);

  return (
    <div className="group/track min-w-0 max-lg:order-5 max-lg:flex-1 lg:mt-6" data-collapsed={collapsed}>
      <button
        type="button"
        onClick={() => setCollapsed(id, !collapsed)}
        aria-expanded={!collapsed}
        aria-controls={`track-${id}`}
        aria-label={`${collapsed ? "Show" : "Fold"} the ${title} track`}
        className="group/head mb-1 hidden w-full items-center gap-2 rounded-md py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright lg:flex lg:folded:hidden"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">Track</span>
          <span className="block text-lg font-semibold leading-tight">{title}</span>
        </span>
        <span className="font-mono text-[10px] text-ink-muted">{count} figs</span>
        <span
          aria-hidden
          className="grid size-6 place-items-center rounded-full border-[1.5px] border-ink/30 transition-colors group-hover/head:border-ink"
        >
          <svg viewBox="0 0 12 12" width={10} height={10} className={`transition-transform duration-200 ${collapsed ? "-rotate-90" : ""}`}>
            <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div id={`track-${id}`}>{children}</div>
    </div>
  );
}
