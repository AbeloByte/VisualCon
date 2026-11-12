"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Lens, StoryStep } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { ViewToggles } from "./ActionRail";

// A guided lesson, told one short text at a time beside the stage. The stage shows whatever the current
// text talks about; the learner moves on when they're ready. Questions stop the story until answered.

// **Double asterisks** bold, `backticks` code. Bold is split first, so bold text may hold code.
function code(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") && part.length > 1 ? (
      <code key={i} className="rounded bg-ink/10 px-1 font-mono text-[0.85em]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{code(part.slice(2, -2))}</strong> : <span key={i}>{code(part)}</span>,
  );
}

// Texts are plain strings: blank lines split paragraphs, "- " starts a bullet, **double asterisks** bold,
// `backticks` code.
function StoryText({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((block, i) => {
    const lines = block.split("\n").map((l) => l.trim());
    if (lines.every((l) => l.startsWith("- "))) {
      return (
        <ul key={i} className="list-disc space-y-1.5 pl-4">
          {lines.map((l, j) => (
            <li key={j}>{inline(l.slice(2))}</li>
          ))}
        </ul>
      );
    }
    return <p key={i}>{inline(lines.join(" "))}</p>;
  });
}

// The chapters, in order, each with the index of its first step.
function partsOf(steps: StoryStep[]) {
  return steps.reduce<{ name: string; start: number }[]>(
    (parts, s, i) => (parts.at(-1)?.name === s.part ? parts : [...parts, { name: s.part, start: i }]),
    [],
  );
}

function Chapters({ steps, index, go }: { steps: StoryStep[]; index: number; go: (i: number) => void }) {
  const current = steps[index].part;
  return (
    <nav aria-label="Chapters" className="flex flex-wrap gap-x-3 gap-y-1">
      {partsOf(steps).map(({ name, start }) => (
        <button
          key={name}
          type="button"
          aria-current={name === current ? "step" : undefined}
          onClick={() => go(start)}
          className={`font-mono text-[10px] uppercase tracking-widest transition-colors ${
            name === current ? "text-ink underline decoration-[1.5px] underline-offset-4" : "text-ink-muted hover:text-ink"
          }`}
        >
          {name}
        </button>
      ))}
    </nav>
  );
}

function Question({ step, lens, picked, onPick }: { step: StoryStep; lens: Lens; picked?: string; onPick: (o: string) => void }) {
  const ask = step.ask!;
  const right = picked === ask.answer;
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Your answer">
        {ask.options.map((o) => {
          const chosen = picked === o;
          const tone = !picked ? "off" : chosen ? "on" : "done";
          return (
            <button key={o} type="button" aria-pressed={chosen} onClick={() => onPick(o)} className={pill(tone, "min-w-12 font-bold")}>
              {o}
            </button>
          );
        })}
      </div>
      {picked && (
        <p className={`mt-2 text-sm font-semibold ${right ? "text-terminal" : "text-signal"}`} aria-live="polite">
          {right ? "✓ " : "✕ "}
          {(right ? ask.right : ask.wrong)[lens]}
        </p>
      )}
    </div>
  );
}

export function StoryPanel({ steps }: { steps: StoryStep[] }) {
  const lens = useLens();
  const index = useBench((s) => s.buildStep);
  const go = useBench((s) => s.setBuildStep);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const step = steps[index];
  const last = index === steps.length - 1;
  const waiting = !!step.ask && !answers[step.id];

  const toSandbox = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("try-it")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <section aria-label="Lesson" className="flex flex-col gap-3">
      <Chapters steps={steps} index={index} go={go} />

      <div className="rounded-md border-[1.5px] border-ink bg-paper p-4">
        <div className="mb-3 flex items-center gap-2" aria-hidden>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
            <motion.div
              className="h-full origin-left rounded-full bg-cobalt-bright"
              initial={false}
              animate={{ scaleX: (index + 1) / steps.length }}
              transition={{ type: "spring", bounce: 0, duration: 0.5 }}
            />
          </div>
          <span className="font-mono text-[10px] text-ink-muted">
            {index + 1}/{steps.length}
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${step.id}-${lens}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-live="polite"
          >
            <h2 className="mb-2 text-lg font-semibold leading-snug">{step.label}</h2>
            <div className="space-y-3 text-sm leading-relaxed">
              <StoryText text={step.caption[lens]} />
            </div>
            {step.ask && (
              <Question step={step} lens={lens} picked={answers[step.id]} onPick={(o) => setAnswers((a) => ({ ...a, [step.id]: o }))} />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={pill(index === 0 ? "disabled" : "off")}>
            ◂ Back
          </button>
          <button
            type="button"
            onClick={() => (last ? toSandbox() : go(index + 1))}
            disabled={waiting}
            className={`ml-auto ${pill(waiting ? "disabled" : "on", "hover:border-cobalt hover:bg-cobalt")}`}
          >
            {waiting ? "Pick an answer" : last ? "Your turn ↓" : "Continue ▸"}
          </button>
        </div>
        {!last && (
          <p className="mt-3 border-t-[1.5px] border-ink/10 pt-2 font-mono text-[11px] text-ink-muted">
            Next: {steps[index + 1].label}
          </p>
        )}
      </div>

      <ul className="flex flex-wrap gap-2">
        <ViewToggles showOnScreenToggle={false} />
      </ul>
    </section>
  );
}
