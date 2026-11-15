"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Box } from "@/components/stage/Box";
import { ISO_TILT, stageSpring } from "@/components/stage/iso";
import { pill } from "@/components/ui/pill";
import type { Token } from "./tree";

// Fig. 02, deep view: the parts that sit around the building while the parser builds it token by token.
// The tape of tokens above it, and below it the stack of open elements with what the parser just did.

const STEP_MS = 1300; // how long each token stays under the read head while playing

// Where the parser is: `at` tokens handled so far (0 = nothing read yet). It plays by itself, and the
// reader can pause, step, or jump to any token. `resetKey` changes when the markup or the view does, which
// starts it over. With reduced motion it opens finished and paused, ready to be stepped through.
export function useParseWalk(total: number, active: boolean, resetKey: string) {
  const reduced = useReducedMotion();
  const [key, setKey] = useState(resetKey);
  const [storedAt, setAt] = useState(reduced ? total : 0);
  const [storedPlaying, setPlaying] = useState(!reduced);
  // Starting over is decided during render, so this render already uses the fresh position: the old one
  // may point past the end of a shorter token list.
  const stale = key !== resetKey;
  if (stale) {
    setKey(resetKey);
    setAt(reduced ? total : 0);
    setPlaying(!reduced);
  }
  const at = stale ? (reduced ? total : 0) : Math.min(storedAt, total);
  const playing = stale ? !reduced : storedPlaying;
  useEffect(() => {
    if (!active || !playing || at >= total) return;
    const timer = setTimeout(() => setAt((n) => Math.min(total, n + 1)), at === 0 ? 900 : STEP_MS);
    return () => clearTimeout(timer);
  }, [active, playing, at, total]);

  return {
    at,
    total,
    playing: playing && at < total,
    goTo: (n: number) => {
      setPlaying(false);
      setAt(Math.min(total, Math.max(0, n)));
    },
    // Play, pause, or (at the end) start over.
    toggle: () => {
      if (at >= total) {
        setAt(0);
        setPlaying(true);
      } else setPlaying((p) => !p);
    },
  };
}
export type ParseWalk = ReturnType<typeof useParseWalk>;

const chip = {
  start: "border-cobalt text-cobalt",
  end: "border-ink",
  text: "border-dashed border-ink",
} as const;

// The markup as the parser sees it: a row of tokens. The one under the read head is filled in; the ones
// already handled fade. Click any token to jump there.
export function TokenTape({ tokens, walk }: { tokens: Token[]; walk: ParseWalk }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">Tokens · read left to right</p>
      <ol className="flex flex-wrap gap-1">
        {tokens.map((token, i) => {
          const current = i === walk.at - 1;
          return (
            <li key={i}>
              <button
                type="button"
                aria-label={`Token ${i + 1}: ${token.value}`}
                aria-current={current ? "step" : undefined}
                onClick={() => walk.goTo(i + 1)}
                className={`rounded-[4px] border-[1.5px] px-1.5 py-0.5 font-mono text-[10px] leading-tight transition-[opacity,background-color,color] duration-200 ${
                  current ? "border-cobalt-bright bg-cobalt-bright text-white" : `${chip[token.kind]} ${i < walk.at ? "opacity-40" : ""} hover:bg-tray`
                }`}
              >
                {token.kind === "text" ? `“${token.value}”` : token.value}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const SLAB = { size: 78, depth: 15, rise: 17 };

// The stack of open elements as a real pile: a start tag drops a slab on top, an end tag lifts it off.
function StackPile({ labels }: { labels: string[] }) {
  return (
    <div className="relative h-[150px] w-[150px] shrink-0" role="img" aria-label={labels.length ? `Open elements, bottom to top: ${labels.join(", ")}` : "No open elements"}>
      <div
        className="absolute"
        style={{
          left: (150 - SLAB.size) / 2,
          top: 150 - SLAB.size - 18,
          width: SLAB.size,
          height: SLAB.size,
          transformStyle: "preserve-3d",
          transform: `rotateX(${ISO_TILT.x}deg) rotateZ(${ISO_TILT.z}deg)`,
        }}
      >
        <div className="absolute -inset-2 rounded-md border-[1.5px] border-dashed border-ink/40" />
        <AnimatePresence>
          {labels.map((label, i) => (
            <m.div
              key={`${i}-${label}`}
              className="absolute inset-0"
              style={{ transformStyle: "preserve-3d" }}
              initial={{ z: i * SLAB.rise + 46, opacity: 0 }}
              animate={{ z: i * SLAB.rise, opacity: 1 }}
              exit={{ z: i * SLAB.rise + 46, opacity: 0 }}
              transition={stageSpring}
            >
              <Box
                depth={SLAB.depth}
                active={i === labels.length - 1}
                front={<span className="absolute inset-0 grid place-items-center font-mono text-[9px] font-bold leading-none text-paper">{`<${label}>`}</span>}
              >
                <span className="absolute inset-0 grid place-items-center font-mono text-[11px] font-bold text-cobalt">{label}</span>
              </Box>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Under the building: the stack, what the parser just did, and the controls.
export function DeepPanel({ walk, stack, line, lens }: { walk: ParseWalk; stack: string[]; line: string; lens: "code" | "vibe" }) {
  const done = walk.at >= walk.total;
  return (
    <div className="rounded-md border-[1.5px] border-ink/20 p-3">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">Deep view · how the parser really builds it</span>
        <span className="ml-auto flex items-center gap-1.5">
          <button type="button" aria-label="Previous token" onClick={() => walk.goTo(walk.at - 1)} disabled={walk.at === 0} className={pill(walk.at === 0 ? "disabled" : "off")}>
            ◂
          </button>
          <button type="button" onClick={walk.toggle} className={pill("on", "hover:border-cobalt hover:bg-cobalt")}>
            {done ? "↻ Replay" : walk.playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          <button type="button" aria-label="Next token" onClick={() => walk.goTo(walk.at + 1)} disabled={done} className={pill(done ? "disabled" : "off")}>
            ▸
          </button>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center">
          <StackPile labels={stack} />
          <span className="-mt-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {lens === "vibe" ? "still in the room" : "open elements · the stack"}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] text-ink-muted">
            token {walk.at} / {walk.total}
          </p>
          <p className="mt-1 min-h-[5.5rem] text-sm leading-relaxed" aria-live="polite">
            {line}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {lens === "vibe"
              ? "The steps above split this into “line up” and “find your parent” to keep it simple. Really it's one pass."
              : "The steps above split this into “make nodes” and “link parents” to keep it simple. Really it's one pass."}
          </p>
        </div>
      </div>
    </div>
  );
}
