"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Lens, StoryStep } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { StepNumber } from "@/components/ui/StepNumber";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { ViewToggles } from "./ActionRail";

// Fired by the lesson's last button: a figure's sandbox listens for it and opens. (Progress through the
// lesson shows in the sidebar, so this panel keeps to the text and the buttons.)
export const TRY_IT_EVENT = "visualcon-try-it";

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

// Every step as a numbered pill, so the whole lesson is visible at a glance and any step is one click away.
// Steps after an unanswered question stay locked: the lesson asks before it tells.
function StepPills({ steps, index, go, lockedFrom }: { steps: StoryStep[]; index: number; go: (i: number) => void; lockedFrom: number }) {
  return (
    <nav aria-label="Lesson steps">
      <ol className="flex flex-wrap gap-2">
        {steps.map((s, i) => {
          const locked = i > lockedFrom;
          const state = locked ? "disabled" : i === index ? "on" : i < index ? "done" : "off";
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-current={i === index ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s.label}${locked ? " (answer the check first)" : ""}`}
                title={s.label}
                disabled={locked}
                onClick={() => go(i)}
                className={pill(state, "inline-flex items-center pl-1.5")}
              >
                <StepNumber n={i + 1} />
                {s.short ?? s.label}
              </button>
            </li>
          );
        })}
      </ol>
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
  const firstOpenAsk = steps.findIndex((s) => s.ask && !answers[s.id]);
  const lockedFrom = firstOpenAsk === -1 ? steps.length : firstOpenAsk;

  // The end of the lesson hands over to the reader: bring their sandbox into view and ask it to open.
  const toSandbox = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("try-it")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    window.dispatchEvent(new Event(TRY_IT_EVENT));
  };

  return (
    <section aria-label="Lesson" className="flex flex-col gap-3">
      <StepPills steps={steps} index={index} go={go} lockedFrom={lockedFrom} />

      <div className="rounded-md border-[1.5px] border-ink bg-paper p-4">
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
            {waiting ? "Pick an answer" : last ? "Your turn ✎" : "Continue ▸"}
          </button>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2">
        <ViewToggles showOnScreenToggle={false} />
      </ul>
    </section>
  );
}
