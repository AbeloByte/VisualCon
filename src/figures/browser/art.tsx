"use client";

import { hasReached } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { usePageSource } from "./pageStore";

// Flat artwork for each layer of Fig. 01. The stage tilts these into isometric view.

// After "Run JS", the script has rewritten the h1.
const useJsRan = () => useBench((s) => hasReached(s, "js"));
// Every layer draws from the same source the sandbox edits, so one edit shows up all the way down.
const usePage = () => usePageSource((s) => s.page);

// The address bar the request leaves from, before any bytes come back.
export function UrlBarArt() {
  return (
    <div className="flex h-full items-center gap-2 px-3 font-mono text-[11px]">
      <span className="text-ink-muted">https://</span>
      <span className="font-bold">visualcon.dev</span>
      <span className="h-3.5 w-[1.5px] bg-ink" />
      <span className="ml-auto rounded-full border-[1.5px] border-ink bg-warning px-1.5 text-[9px] font-bold text-ink">
        GET
      </span>
    </div>
  );
}

export function NetworkArt() {
  const page = usePage();
  const lines = [
    "GET / HTTP/2  →  200 OK",
    "<!doctype html>",
    "<html><head>",
    '<link rel="stylesheet">',
    "</head><body>",
    `<h1>${page.heading}</h1>`,
    `<p style="color: ${page.color}">…`,
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-1 p-4 font-mono text-[10px] text-warning">
      {lines.map((line, i) => (
        <p key={i} className="truncate">
          {line}
        </p>
      ))}
    </div>
  );
}

const DOM_NODES = [
  { id: "html", x: 130, y: 30 },
  { id: "head", x: 70, y: 85 },
  { id: "body", x: 190, y: 85 },
  { id: "h1", x: 150, y: 145 },
  { id: "p", x: 230, y: 145 },
];
const DOM_EDGES = [
  ["html", "head"],
  ["html", "body"],
  ["body", "h1"],
  ["body", "p"],
];
const nodeAt = (id: string) => DOM_NODES.find((n) => n.id === id)!;

export function DomArt() {
  const jsRan = useJsRan();
  return (
    <svg viewBox="0 0 260 190" className="h-full w-full" aria-hidden>
      {DOM_EDGES.map(([a, b]) => (
        <line key={a + b} x1={nodeAt(a).x} y1={nodeAt(a).y} x2={nodeAt(b).x} y2={nodeAt(b).y} stroke="var(--cobalt)" strokeWidth={2} />
      ))}
      {DOM_NODES.map((n) => {
        // The node JS just edited turns terminal green.
        const edited = jsRan && n.id === "h1";
        const ink = edited ? "var(--terminal)" : "var(--cobalt)";
        return (
          <g key={n.id}>
            <rect x={n.x - 24} y={n.y - 12} width={48} height={24} rx={6} fill="var(--paper)" stroke={ink} strokeWidth={edited ? 3 : 2} />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={11} fontFamily="var(--font-jetbrains-mono)" fill={ink}>
              {n.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CssomArt() {
  const page = usePage();
  // The p rule's swatch is the reader's own colour, so it's an inline style rather than a token.
  const rules = [
    { sel: "body", decl: "margin: 0", swatch: "bg-ink", color: undefined },
    { sel: "h1", decl: "font-size: 32px", swatch: "bg-signal", color: undefined },
    { sel: "p", decl: `color: ${page.color}`, swatch: "", color: page.color },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-4">
      {rules.map((r) => (
        <div key={r.sel} className="flex items-center gap-2 rounded-md border-[1.5px] border-ink px-2 py-1 font-mono text-[10px]">
          <span className={`size-3 shrink-0 rounded-sm ${r.swatch}`} style={{ backgroundColor: r.color }} />
          <span className="font-bold">{r.sel}</span>
          <span className="truncate text-ink-muted">{`{ ${r.decl} }`}</span>
        </div>
      ))}
    </div>
  );
}

export function LayoutArt() {
  return (
    <div className="flex h-full flex-col gap-2 p-4 font-mono text-[9px] text-ink-muted">
      <div className="flex h-5 items-center rounded-sm border border-dashed border-ink px-1">chrome 260×24</div>
      <div className="flex h-9 items-center rounded-sm border border-dashed border-ink px-1">h1 · block 228×36</div>
      <div className="flex h-7 items-center rounded-sm border border-dashed border-ink px-1">p · block 228×28</div>
      <div className="flex flex-1 items-center rounded-sm border border-dashed border-ink/50 px-1">body · flow</div>
    </div>
  );
}

export function PixelsArt() {
  const jsRan = useJsRan();
  const page = usePage();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 border-b-[1.5px] border-ink px-2 py-1.5">
        <span className="size-2 rounded-full bg-signal" />
        <span className="size-2 rounded-full bg-warning" />
        <span className="size-2 rounded-full bg-terminal" />
        <span className="ml-2 flex-1 truncate rounded-full border border-ink px-2 font-mono text-[9px]">visualcon.dev</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className={`truncate text-xl font-bold leading-none ${jsRan ? "text-terminal" : ""}`}>
          {jsRan ? "Hello, JS" : page.heading}
        </p>
        <p className="truncate text-xs" style={{ color: page.color }}>
          {page.text}
        </p>
        <div className="mt-1 h-1.5 w-4/5 rounded-full bg-ink/15" />
        <div className="h-1.5 w-3/5 rounded-full bg-ink/15" />
      </div>
    </div>
  );
}
