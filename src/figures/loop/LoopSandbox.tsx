"use client";

import { useState } from "react";
import { CodeSandbox, type SandboxFeedback } from "@/components/workbench/CodeSandbox";
import { pill } from "@/components/ui/pill";
import { parseProgram, valuesOf } from "./program";
import { useRun } from "./runStore";
import type { Line } from "./sim";

// Fig. 04's Try It Yourself: write a program, guess the order it prints in, then run it on the bench and
// step through to see why. Guessing first is the point: a wrong guess is what makes the rule stick.

const IDLE_HINT = {
  code: "Edit the program: add, remove or reorder lines. Try a longer timer, or queueMicrotask.",
  vibe: "Change the orders: add dishes, swap them round, give an oven a longer timer.",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function initialProgram(code: string): Line[] | null {
  const parsed = parseProgram(code);
  return parsed.ok ? parsed.program : null;
}

// Cards for every value, in the order written. Tap them in the order you think they'll print.
function Guess({ values, picked, onPick, onClear }: { values: string[]; picked: number[]; onPick: (i: number) => void; onClear: () => void }) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 font-mono text-[11px] text-ink-muted">
        Your guess: tap the values in the order you think they&apos;ll print.
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {values.map((v, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            disabled={picked.includes(i)}
            aria-label={`Guess ${v} next`}
            className={pill(picked.includes(i) ? "disabled" : "off", "px-2.5 font-bold")}
          >
            {v}
          </button>
        ))}
        <span aria-hidden className="mx-1 text-ink-muted">→</span>
        <span className="flex min-h-7 flex-wrap items-center gap-1" aria-label={`Guessed so far: ${picked.map((i) => values[i]).join(" ") || "nothing"}`}>
          {values.map((_, slot) => (
            <span
              key={slot}
              className={`flex h-6 min-w-6 items-center justify-center rounded border-[1.5px] px-1 font-mono text-xs font-bold ${
                slot < picked.length ? "border-ink" : "border-dashed border-ink/30"
              }`}
            >
              {slot < picked.length ? values[picked[slot]] : ""}
            </span>
          ))}
        </span>
        {picked.length > 0 && (
          <button type="button" onClick={onClear} className="ml-1 font-mono text-[11px] text-ink-muted underline hover:text-ink">
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

// Lives inside the program panel under the machine: `onDone` closes the editor (after a run, or on Cancel).
export function LoopSandbox({ initialCode, onDone }: { initialCode: string; onDone?: () => void }) {
  const load = useRun((s) => s.load);
  const [program, setProgram] = useState<Line[] | null>(() => initialProgram(initialCode));
  const [picked, setPicked] = useState<number[]>([]);

  const run = (code: string): SandboxFeedback | null => {
    const parsed = parseProgram(code);
    if (!parsed.ok) {
      setProgram(null);
      return { kind: "error", message: parsed.error };
    }
    if (JSON.stringify(parsed.program) === JSON.stringify(program)) return null;
    setProgram(parsed.program);
    setPicked([]); // a different program needs a fresh guess
    return { kind: "ok", message: `${plural(parsed.program.length, "line")} ready. Make your guess, then run it.` };
  };

  const values = program ? valuesOf(program) : [];
  const guessed = picked.length === values.length && values.length > 0;

  const runOnBench = () => {
    if (!program) return;
    load(program, guessed ? picked.map((i) => values[i]) : []);
    onDone?.();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("loop-stage")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div>
      <CodeSandbox initialCode={initialCode} run={run} idleHint={IDLE_HINT} label="Program. Edit, add or remove lines." />
      {program && (
        <>
          <Guess values={values} picked={picked} onPick={(i) => setPicked((p) => [...p, i])} onClear={() => setPicked([])} />
          <button type="button" onClick={runOnBench} className={pill("on", "mt-3 hover:border-cobalt hover:bg-cobalt")}>
            {guessed ? "Run on the bench ▸" : "Run without guessing ▸"}
          </button>
        </>
      )}
      {onDone && (
        <button type="button" onClick={onDone} className="ml-3 mt-3 font-mono text-[11px] text-ink-muted underline hover:text-ink">
          Cancel
        </button>
      )}
    </div>
  );
}
