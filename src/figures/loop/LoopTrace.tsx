"use client";

import { useEffect, useState } from "react";
import { TRY_IT_EVENT } from "@/components/workbench/StoryPanel";
import { AnimatePresence, motion } from "motion/react";
import { pill } from "@/components/ui/pill";
import { useLens } from "@/store/settings";
import { eventLoop } from "./content";
import { LoopSandbox } from "./LoopSandbox";
import { useActiveRun, useRun } from "./runStore";
import { sourceOf, type Line, type Snapshot } from "./sim";

// The program, running alongside the machine: the line that caused this move is lit, the reason for the
// move is spelled out under it, and what has printed so far sits at the bottom. Reading code and watching
// the stage become the same thing. It plays whichever program is active: the demo, or the reader's own.
// It is also where the reader writes their own: Edit turns it into the sandbox, right under the machine.

// Highlights use a ring (a box-shadow), not padding, so lit code keeps its exact spacing.
// Lane tints, so a lit callback matches the queue it came from.
const CALLBACK_TINT = { microtask: "bg-cobalt/15 text-cobalt", task: "bg-warning/25" } as const;
const TASK_SIDE = new Set(["task", "timer"]); // phases whose lit callback belongs to the task queue

// A line is "done" once its turn has passed; its callback is done once the loop has run it.
function lineState(i: number, step: Snapshot, ran: Set<number>) {
  const { cursor, phase } = step;
  const scriptOver = phase === "end" || phase === "microtask" || phase === "task";
  // A timer going off lights its callback; the line that set the timer has already run.
  const passed = cursor && (cursor.line > i || (phase === "timer" && cursor.line === i));
  const line = cursor?.part === "line" && cursor.line === i ? "now" : scriptOver || passed ? "done" : "todo";
  const callback = cursor?.part === "callback" && cursor.line === i ? "now" : ran.has(i) ? "done" : "todo";
  return { line, callback };
}

function CodeLines({ program, steps, index }: { program: Line[]; steps: Snapshot[]; index: number }) {
  const step = steps[index];
  // Callbacks the loop has already run, before this move.
  const ran = new Set(
    steps.slice(0, index).flatMap((s) => (s.cursor?.part === "callback" && s.phase !== "timer" ? [s.cursor.line] : [])),
  );

  return (
    <ol className="font-mono text-xs leading-6">
      {program.map((line, i) => {
        const { before, callback, after } = sourceOf(line);
        const state = lineState(i, step, ran);
        const lineTone = state.line === "now" ? "bg-ink text-paper ring-2 ring-ink" : state.line === "done" ? "text-ink-muted" : "";
        const tint = TASK_SIDE.has(step.phase) ? CALLBACK_TINT.task : CALLBACK_TINT.microtask;
        const callbackTone =
          state.callback === "now" ? `${tint} font-bold ring-[1.5px] ring-current` : state.callback === "done" ? "text-ink-muted" : "";
        return (
          <li key={i} className="flex gap-2" aria-current={state.line === "now" || state.callback === "now" ? "step" : undefined}>
            <span aria-hidden className="w-3 shrink-0 text-cobalt">
              {state.line === "now" || state.callback === "now" ? "▶" : ""}
            </span>
            <code className="whitespace-pre-wrap break-all">
              <span className={`rounded-sm transition-colors ${lineTone}`}>{before}</span>
              {callback && <span className={`rounded-sm transition-colors ${callbackTone}`}>{callback}</span>}
              {after && <span className={`rounded-sm transition-colors ${lineTone}`}>{after}</span>}
            </code>
          </li>
        );
      })}
    </ol>
  );
}

function Console({ output }: { output: string[] }) {
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-1.5" aria-label={`Console: ${output.join(" ") || "nothing yet"}`}>
      <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">Console</span>
      {output.length === 0 && <span className="font-mono text-xs text-ink-muted">nothing yet</span>}
      <AnimatePresence initial={false}>
        {output.map((v, i) => (
          <motion.span
            key={`${i}-${v}`}
            className={`rounded border-[1.5px] px-1.5 font-mono text-xs font-bold ${
              i === output.length - 1 ? "border-terminal bg-terminal/15 text-terminal" : "border-ink"
            }`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {v}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

// The reader's guess against what really printed, place by place.
function Verdict({ guess, actual }: { guess: string[]; actual: string[] }) {
  const right = guess.filter((v, i) => v === actual[i]).length;
  const all = right === actual.length;
  return (
    <div
      className={`mt-2 rounded-md border-[1.5px] p-2 font-mono text-xs ${all ? "border-terminal bg-terminal/10" : "border-warning bg-warning/10"}`}
      aria-label={`Your guess: ${guess.join(" ")}. ${all ? "Right" : `${right} of ${actual.length} in the right place`}.`}
    >
      <p className="mb-1.5 font-bold">
        {all ? "✓ You called it." : `${right} of ${actual.length} in the right place. Step back through to see where it turned.`}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="w-14 text-[10px] uppercase tracking-widest text-ink-muted">Guess</span>
        {guess.map((v, i) => (
          <span
            key={i}
            className={`rounded border-[1.5px] px-1.5 font-bold ${v === actual[i] ? "border-terminal text-terminal" : "border-signal text-signal line-through"}`}
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LoopTrace() {
  const lens = useLens();
  const { mode, program, steps, index, step, go, guess } = useActiveRun();
  const backToDemo = useRun((s) => s.backToDemo);
  const [editing, setEditing] = useState(false);
  const atEnd = index === steps.length - 1;

  // The lesson's last button opens the editor here.
  useEffect(() => {
    const open = () => setEditing(true);
    window.addEventListener(TRY_IT_EVENT, open);
    return () => window.removeEventListener(TRY_IT_EVENT, open);
  }, []);

  const editButton = (
    <button type="button" onClick={() => setEditing(true)} className={pill("off", "px-2.5 py-0.5 text-[11px]")}>
      ✎ Edit
    </button>
  );

  if (editing) {
    return (
      <section id="try-it" aria-label="Write your own program" className="scroll-mt-4 rounded-md border-[1.5px] border-cobalt-bright p-3">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-cobalt-bright">Your turn · write a program, guess, run it</p>
        <LoopSandbox initialCode={eventLoop.tryIt.code} onDone={() => setEditing(false)} />
      </section>
    );
  }

  return (
    <section id="try-it" aria-label="The program, step by step" className="scroll-mt-4 rounded-md border-[1.5px] border-ink p-3">
      {mode === "yours" && (
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="mr-auto font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            <span className="mr-1 rounded-full bg-cobalt-bright px-1.5 py-0.5 text-white">Your program</span>
            Step {index + 1} of {steps.length} · <span className="text-ink">{step.label}</span>
          </p>
          <div className="flex gap-2">
            {editButton}
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={pill(index === 0 ? "disabled" : "off")}>
              ◂ Back
            </button>
            <button type="button" onClick={() => go(atEnd ? 0 : index + 1)} className={pill("on", "hover:bg-cobalt hover:border-cobalt")}>
              {atEnd ? "↺ Run again" : "Next step ▸"}
            </button>
          </div>
        </div>
      )}
      {mode === "demo" && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">The program</p>
          {editButton}
        </div>
      )}

      <CodeLines program={program} steps={steps} index={index} />

      {/* The why, for the reader's own run. In the lesson, the story panel tells it instead. */}
      {mode === "yours" && (
        <p className="mt-2 border-t-[1.5px] border-ink/20 pt-2 text-sm leading-snug" aria-live="polite">
          {step.caption[lens]}
        </p>
      )}

      <div className="mt-2 border-t-[1.5px] border-ink/20 pt-2">
        <Console output={step.machine.output} />
        {atEnd && guess.length > 0 && <Verdict guess={guess} actual={step.machine.output} />}
      </div>

      {mode === "yours" && (
        <button type="button" onClick={backToDemo} className="mt-2 font-mono text-[11px] text-ink-muted underline hover:text-ink">
          Back to the demo program
        </button>
      )}
    </section>
  );
}
